"""Notification utilities for ThermalAccountant.

Provides throttled notification sending to HA notify entities with
per-device home/away filtering and persistent-notification fallback.
"""

from __future__ import annotations

import asyncio
import logging
import time

from homeassistant.components.persistent_notification import (
    async_create,
    async_dismiss,
)
from homeassistant.core import HomeAssistant

_LOGGER = logging.getLogger(__name__)

NOTIF_PREFIX = "thermalaccountant_mold_"
# Per target; a phone push that hangs must not hold back the others or the fallback
NOTIFY_TIMEOUT_S = 15


class NotificationThrottler:
    """Per-key in-memory throttling to prevent notification spam."""

    def __init__(self) -> None:
        self._last_sent: dict[str, float] = {}

    def should_send(self, key: str, cooldown_seconds: float) -> bool:
        """Return True if enough time has passed since the last send for *key*."""
        now = time.time()
        last = self._last_sent.get(key, 0.0)
        return (now - last) >= cooldown_seconds

    def record_sent(self, key: str) -> None:
        """Record that a notification was just sent for *key*."""
        self._last_sent[key] = time.time()

    def clear(self, key: str) -> None:
        """Clear throttle state for *key* (allows immediate re-send)."""
        self._last_sent.pop(key, None)


def _is_person_home(hass: HomeAssistant, person_entity: str) -> bool:
    """Check if a person entity is home (fail-safe: unknown/unavailable → home)."""
    state = hass.states.get(person_entity)
    if state is None or state.state in ("unavailable", "unknown"):
        return True  # fail-safe: treat as home
    return bool(state.state == "home")


async def async_send_mold_notification(
    hass: HomeAssistant,
    area_id: str,
    area_name: str,
    targets: list[dict],
    message: str,
    title: str,
    tag_suffix: str = "risk",
) -> asyncio.Task[None] | None:
    """Send mold notification to configured targets.

    For each target dict ``{entity_id, person_entity, notify_when}``:
    - If ``notify_when == "home_only"`` and *person_entity* is set and the
      person is not home, the target is skipped.
    - Otherwise the notification goes to the notify entity via ``notify.send_message``,
      or to the legacy notify service of that name.

    If *targets* is empty, a persistent HA notification is created as fallback.
    The sends run in a background task (returned), each waits for the delivery,
    so the coordinator cycle does not; the fallback follows when all of them failed.

    Args:
        hass: Home Assistant instance.
        area_id: Room/area identifier (used for deduplication tags).
        area_name: Human-readable area name (for display in notifications).
        targets: List of notification target dicts.
        message: Notification body text.
        title: Notification title.
        tag_suffix: Suffix for deduplication tag (e.g. "risk", "prevention").
    """
    tag = f"{NOTIF_PREFIX}{area_id}_{tag_suffix}"
    notification_id = tag

    if not targets:
        # Fallback: persistent notification in HA sidebar
        async_create(hass, message, title=title, notification_id=notification_id)
        return None

    recipients: list[str] = []
    for target in targets:
        entity_id = target.get("entity_id", "")
        if not entity_id:
            continue

        # Home/away filtering
        person_entity = target.get("person_entity", "")
        notify_when = target.get("notify_when", "always")
        if notify_when == "home_only" and person_entity:
            if not _is_person_home(hass, person_entity):
                _LOGGER.debug(
                    "Skipping mold notification to %s — person %s is away",
                    entity_id,
                    person_entity,
                )
                continue
        recipients.append(entity_id)

    if not recipients:
        # All targets were skipped → persistent fallback
        async_create(hass, message, title=title, notification_id=notification_id)
        return None
    task: asyncio.Task[None] = hass.async_create_background_task(
        _async_deliver(hass, recipients, message, title, tag), name=f"thermalaccountant_notify_{tag}"
    )
    return task


async def _async_deliver(hass: HomeAssistant, recipients: list[str], message: str, title: str, tag: str) -> None:
    """Send to every recipient; the sidebar gets the message only when none of them took it."""
    sent_any = False
    for entity_id in recipients:
        try:
            async with asyncio.timeout(NOTIFY_TIMEOUT_S):
                await _async_notify(hass, entity_id, message, title, tag)
            sent_any = True
        except Exception as err:  # noqa: BLE001
            _LOGGER.warning("Failed to send mold notification to %s: %s", entity_id, repr(err))
    if not sent_any:
        async_create(hass, message, title=title, notification_id=tag)


async def _async_notify(
    hass: HomeAssistant,
    target: str,
    message: str,
    title: str,
    tag: str,
    extra_data: dict | None = None,
) -> None:
    """Send to a notify entity, or to a legacy notify service typed in by hand.

    ``notify.send_message`` accepts only message and title and rejects ``data``
    (#502); a legacy service such as ``notify.mobile_app_<phone>`` has no state,
    and an entity service would only log it as missing. An unavailable entity is
    skipped by HA without an error, so it counts as failed here. Only the Companion
    app's services get ``data`` (tag and group, the app replaces the room's older
    alert); other legacy services may reject keys they do not know.
    """
    state = hass.states.get(target)
    if state is not None:
        if state.state == "unavailable":
            raise ValueError("notify entity is unavailable")
        await hass.services.async_call(
            "notify", "send_message", {"entity_id": target, "message": message, "title": title}, blocking=True
        )
        return
    domain, _, service = target.partition(".")
    if domain != "notify" or not hass.services.has_service("notify", service):
        raise ValueError("no notify entity or service with this name")
    data: dict = {"message": message, "title": title}
    if service.startswith("mobile_app_"):
        extra = {"tag": tag, "group": "thermalaccountant"}
        if extra_data:
            extra.update(extra_data)
        data["data"] = extra
    await hass.services.async_call("notify", service, data, blocking=True)


SURVEY_NOTIF_PREFIX = "thermalaccountant_survey_"


def survey_prompt_notification_id(prompt_id: str) -> str:
    return f"{SURVEY_NOTIF_PREFIX}{prompt_id}"


def filter_eligible_targets(hass: HomeAssistant, targets: list[dict]) -> list[dict]:
    """Notification targets allowed right now by their home/away rule."""
    eligible: list[dict] = []
    for target in targets or []:
        if not isinstance(target, dict) or not target.get("entity_id"):
            continue
        person = target.get("person_entity", "")
        if target.get("notify_when", "always") == "home_only" and person and not _is_person_home(hass, person):
            continue
        eligible.append(target)
    return eligible


async def async_send_survey_prompt(
    hass: HomeAssistant,
    prompt: dict,
    *,
    target_entity: str = "",
) -> None:
    """Try one push to the assigned phone; the sidebar is the fallback when none took it."""
    notification_id = survey_prompt_notification_id(str(prompt.get("id") or ""))
    sent = False
    if target_entity:
        try:
            async with asyncio.timeout(NOTIFY_TIMEOUT_S):
                await _async_notify(
                    hass,
                    target_entity,
                    str(prompt.get("message") or ""),
                    str(prompt.get("title") or "ThermalAccountant"),
                    notification_id,
                    extra_data={
                        "url": "/thermalaccountant/surveys",
                        "clickAction": "/thermalaccountant/surveys",
                    },
                )
            sent = True
        except Exception as err:  # noqa: BLE001
            _LOGGER.warning("Failed to send calibration prompt to %s: %s", target_entity, repr(err))
    if not sent:
        async_create(
            hass,
            str(prompt.get("message") or ""),
            title=str(prompt.get("title") or "ThermalAccountant"),
            notification_id=notification_id,
        )


def dismiss_survey_prompt(hass: HomeAssistant, prompt_id: str) -> None:
    async_dismiss(hass, survey_prompt_notification_id(prompt_id))


def dismiss_mold_notification(
    hass: HomeAssistant,
    area_id: str,
    tag_suffix: str = "risk",
) -> None:
    """Dismiss the persistent mold notification for a room."""
    notification_id = f"{NOTIF_PREFIX}{area_id}_{tag_suffix}"
    async_dismiss(hass, notification_id)


STALL_NOTIF_PREFIX = "thermalaccountant_stall_"


def sensor_stall_notification_id(entity_id: str) -> str:
    """Stable id so one suspended source is exactly one notification, across cycles."""
    return f"{STALL_NOTIF_PREFIX}{entity_id}"


def dismiss_sensor_stall_notification(hass: HomeAssistant, entity_id: str) -> None:
    """Clear the persistent notice when a suspended source starts moving again."""
    async_dismiss(hass, sensor_stall_notification_id(entity_id))


async def async_send_sensor_stall_notification(
    hass: HomeAssistant,
    area_id: str,
    entity_id: str,
    entity_name: str,
    reason: str,
    targets: list[dict],
) -> asyncio.Task[None] | None:
    """Announce a suspended source: a persistent notification always, push to targets too.

    The persistent notice is the system-level record the dashboard bell shows,
    keyed per source so repeated cycles do not pile up; pushes are best-effort
    on top of it, never a replacement.
    """
    title = "ThermalAccountant: sensor suspended"
    message = (
        f"{entity_name} was suspended as a temperature source in this room: {reason}. "
        "It returns automatically once it reports a change."
    )
    async_create(
        hass,
        message,
        title=title,
        notification_id=sensor_stall_notification_id(entity_id),
    )
    recipients: list[str] = []
    for target in targets:
        entity = target.get("entity_id", "")
        if not entity:
            continue
        if target.get("notify_when", "always") == "home_only" and target.get("person_entity"):
            if not _is_person_home(hass, target["person_entity"]):
                continue
        recipients.append(entity)
    if not recipients:
        return None

    async def _deliver() -> None:
        for entity in recipients:
            try:
                async with asyncio.timeout(NOTIFY_TIMEOUT_S):
                    await _async_notify(hass, entity, message, title, f"stall_{entity_id}")
            except Exception as err:  # noqa: BLE001
                _LOGGER.warning("Failed to send sensor-stall notification to %s: %r", entity, err)

    return hass.async_create_background_task(
        _deliver(), name=f"thermalaccountant_stall_{area_id}"
    )
