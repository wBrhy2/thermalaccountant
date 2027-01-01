"""Persistent guided surveys, calibration targets and the one-prompt gate."""

from __future__ import annotations

import re
import time
import uuid
from typing import Any

from homeassistant.util import dt as dt_util

from .calibration import build_targets, live_opportunities, prompt_text
from .estimator import estimate_survey, observation_context
from .geometry import survey_plan

_HHMM = re.compile(r"^([01]\d|2[0-3]):([0-5]\d)$")
DEFAULT_START = "09:00"
DEFAULT_END = "21:00"
PROMPT_TTL_S = 4 * 3600
SNOOZE_S = 30 * 60
ABANDON_AFTER_S = 24 * 3600
MAX_SURVEYS = 200


def _valid_hhmm(value: Any) -> str | None:
    if not isinstance(value, str):
        return None
    match = _HHMM.match(value.strip())
    return value.strip() if match else None


def _minutes(hhmm: str) -> int:
    hour, minute = hhmm.split(":")
    return int(hour) * 60 + int(minute)


def _now_minutes(now: float) -> int:
    try:
        local = dt_util.as_local(dt_util.utc_from_timestamp(now))
        return local.hour * 60 + local.minute
    except Exception:  # noqa: BLE001 - a pure-unit caller may run without HA's timezone helper
        local = time.localtime(now)
        return local.tm_hour * 60 + local.tm_min


def _default_subscription() -> dict[str, Any]:
    return {
        "enabled": False,
        "start": DEFAULT_START,
        "end": DEFAULT_END,
        "permission": False,
        "asked": False,
    }


class SurveyManager:
    """Hold surveys and the prompt state machine; calculations stay in sibling modules."""

    def __init__(self) -> None:
        self._surveys: dict[str, dict[str, Any]] = {}
        self._subscription: dict[str, Any] = _default_subscription()
        self._pending: dict[str, Any] | None = None
        self._snooze: dict[str, Any] | None = None
        self._cooldowns: dict[str, float] = {}
        self.dirty = False

    # ------------------------------------------------------------ persistence

    def load_state(self, state: Any) -> None:
        if not isinstance(state, dict):
            return
        surveys = state.get("surveys")
        if isinstance(surveys, dict):
            for survey_id, survey in surveys.items():
                if isinstance(survey_id, str) and isinstance(survey, dict):
                    self._surveys[survey_id] = survey
        subscription = state.get("subscription")
        if isinstance(subscription, dict):
            merged = _default_subscription()
            for key in ("enabled", "permission", "asked"):
                if key in subscription:
                    merged[key] = bool(subscription[key])
            for key in ("start", "end"):
                value = _valid_hhmm(subscription.get(key))
                if value is not None:
                    merged[key] = value
            self._subscription = merged
        pending = state.get("pending")
        self._pending = pending if isinstance(pending, dict) else None
        snooze = state.get("snooze")
        self._snooze = snooze if isinstance(snooze, dict) else None
        cooldowns = state.get("cooldowns")
        if isinstance(cooldowns, dict):
            for key, value in cooldowns.items():
                if isinstance(key, str) and isinstance(value, (int, float)):
                    self._cooldowns[key] = float(value)

    def to_dict(self) -> dict[str, Any]:
        return {
            "version": 1,
            "surveys": self._surveys,
            "subscription": self._subscription,
            "pending": self._pending,
            "snooze": self._snooze,
            "cooldowns": self._cooldowns,
        }

    # --------------------------------------------------------------- helpers

    @property
    def subscription(self) -> dict[str, Any]:
        return dict(self._subscription)

    @property
    def pending(self) -> dict[str, Any] | None:
        return dict(self._pending) if self._pending is not None else None

    @property
    def snooze(self) -> dict[str, Any] | None:
        return dict(self._snooze) if self._snooze is not None else None

    def survey(self, survey_id: str) -> dict[str, Any] | None:
        survey = self._surveys.get(survey_id)
        return survey

    def surveys(self) -> list[dict[str, Any]]:
        return sorted(self._surveys.values(), key=lambda s: float(s.get("updated_at") or 0.0), reverse=True)

    @staticmethod
    def _active_pass(survey: dict[str, Any]) -> dict[str, Any] | None:
        for ps in reversed(survey.get("passes") or []):
            if isinstance(ps, dict) and ps.get("completed_at") is None:
                return ps
        return None

    def _active_survey_for_element(self, element_id: str, now: float) -> dict[str, Any] | None:
        for survey in sorted(self._surveys.values(), key=lambda s: float(s.get("updated_at") or 0.0), reverse=True):
            if survey.get("element_id") != element_id:
                continue
            if now - float(survey.get("updated_at") or 0.0) > ABANDON_AFTER_S:
                continue
            if survey.get("status") == "in_progress" or self._active_pass(survey) is not None:
                return survey
        return None

    def _active_calibration_survey(self, now: float) -> dict[str, Any] | None:
        for survey in self._surveys.values():
            if survey.get("origin") != "calibration":
                continue
            if now - float(survey.get("updated_at") or 0.0) > ABANDON_AFTER_S:
                continue
            if survey.get("status") == "in_progress" or self._active_pass(survey) is not None:
                return survey
        return None

    @staticmethod
    def _new_id(prefix: str) -> str:
        return f"{prefix}_{uuid.uuid4().hex[:12]}"

    def within_hours(self, now: float) -> bool:
        start = _minutes(self._subscription["start"])
        end = _minutes(self._subscription["end"])
        current = _now_minutes(now)
        if start == end:
            return True
        if start < end:
            return start <= current < end
        return current >= start or current < end

    # --------------------------------------------------------------- surveys

    def start_survey(
        self,
        element: dict[str, Any],
        now: float,
        *,
        taped: bool = False,
        origin: str = "manual",
        prompt_id: str | None = None,
    ) -> dict[str, Any]:
        existing = self._active_survey_for_element(str(element["id"]), now)
        if existing is not None:
            if taped:
                existing["taped"] = True
            if origin == "calibration" and existing.get("status") == "in_progress":
                existing["origin"] = "calibration"
                existing["prompt_id"] = prompt_id
            existing["updated_at"] = now
            self.dirty = True
            return existing
        plan = survey_plan(element)
        survey_id = self._new_id("sv")
        pass_id = self._new_id("pass")
        survey = {
            "id": survey_id,
            "element_id": element["id"],
            "room_id": element["room_id"],
            "room_name": element.get("room_name", element["room_id"]),
            "status": "in_progress",
            "origin": origin,
            "prompt_id": prompt_id,
            "taped": bool(taped),
            "element": dict(element),
            "plan": plan,
            "passes": [
                {
                    "id": pass_id,
                    "kind": "baseline",
                    "started_at": now,
                    "completed_at": None,
                    "entries": {},
                }
            ],
            "created_at": now,
            "updated_at": now,
            "completed_at": None,
            "result": None,
            "applied_at": None,
            "applied_r": None,
        }
        self._surveys[survey_id] = survey
        self._prune_surveys()
        self.dirty = True
        return survey

    def _prune_surveys(self) -> None:
        if len(self._surveys) <= MAX_SURVEYS:
            return
        ordered = sorted(self._surveys.values(), key=lambda s: float(s.get("updated_at") or 0.0))
        for survey in ordered[: len(self._surveys) - MAX_SURVEYS]:
            self._surveys.pop(survey["id"], None)

    def measure(
        self,
        survey_id: str,
        point_id: str,
        side: str,
        *,
        surface_c: Any,
        air_c: Any,
        other_air_c: Any,
        element: dict[str, Any],
        context: dict[str, Any],
        now: float,
    ) -> dict[str, Any]:
        survey = self._surveys.get(survey_id)
        if survey is None:
            raise ValueError("survey_not_found")
        active = self._active_pass(survey)
        if active is None:
            raise ValueError("no_active_pass")
        if active.get("kind") == "followup" and side != "inside":
            raise ValueError("followup_inside_only")
        if side not in ("inside", "outside"):
            raise ValueError("bad_side")
        point_ids = {p["id"] for p in (survey.get("plan") or {}).get("points", [])}
        if point_id not in point_ids:
            raise ValueError("point_not_found")
        try:
            surface = float(surface_c)
            air = float(air_c)
            other = float(other_air_c)
        except (TypeError, ValueError) as err:
            raise ValueError("bad_temperature") from err
        if not all(-60.0 <= value <= 120.0 for value in (surface, air, other)):
            raise ValueError("temperature_out_of_range")
        entries = active.setdefault("entries", {})
        existing = entries.setdefault(point_id, {})
        existing[side] = {
            "surface_c": round(surface, 2),
            "air_c": round(air, 2),
            "other_air_c": round(other, 2),
            "at": now,
            **observation_context(element, context),
        }
        survey["updated_at"] = now
        self.dirty = True
        return survey

    def complete(self, survey_id: str, now: float) -> dict[str, Any]:
        survey = self._surveys.get(survey_id)
        if survey is None:
            raise ValueError("survey_not_found")
        active = self._active_pass(survey)
        if active is None:
            if survey.get("status") == "complete" and isinstance(survey.get("result"), dict):
                return survey
            raise ValueError("no_active_pass")
        if not active.get("entries"):
            raise ValueError("no_measurements")
        active["completed_at"] = now
        survey["updated_at"] = now
        if survey.get("status") != "complete" or survey.get("completed_at") is None:
            survey["status"] = "complete"
            survey["completed_at"] = now
        survey["result"] = estimate_survey(survey)
        self.dirty = True
        return survey

    def start_followup(self, survey_id: str, now: float) -> dict[str, Any]:
        survey = self._surveys.get(survey_id)
        if survey is None:
            raise ValueError("survey_not_found")
        if survey.get("status") != "complete":
            raise ValueError("survey_not_complete")
        if self._active_pass(survey) is not None:
            raise ValueError("pass_already_open")
        pass_id = self._new_id("pass")
        survey.setdefault("passes", []).append(
            {
                "id": pass_id,
                "kind": "followup",
                "started_at": now,
                "completed_at": None,
                "entries": {},
            }
        )
        survey["updated_at"] = now
        self.dirty = True
        return survey

    def set_taped(self, survey_id: str, taped: bool, now: float) -> dict[str, Any]:
        survey = self._surveys.get(survey_id)
        if survey is None:
            raise ValueError("survey_not_found")
        if survey.get("element", {}).get("kind") != "window":
            raise ValueError("not_a_window")
        survey["taped"] = bool(taped)
        survey["updated_at"] = now
        self.dirty = True
        return survey

    def mark_applied(self, survey_id: str, r_value: float, now: float) -> dict[str, Any]:
        survey = self._surveys.get(survey_id)
        if survey is None:
            raise ValueError("survey_not_found")
        survey["applied_at"] = now
        survey["applied_r"] = round(float(r_value), 4)
        survey["updated_at"] = now
        self.dirty = True
        return survey

    # ---------------------------------------------------------- subscription

    def enable_subscription(self, start: Any, end: Any, now: float) -> dict[str, Any]:
        start_s = _valid_hhmm(start) if start is not None else self._subscription["start"]
        end_s = _valid_hhmm(end) if end is not None else self._subscription["end"]
        if start_s is None or end_s is None:
            raise ValueError("bad_hours")
        self._subscription.update(
            {
                "enabled": True,
                "start": start_s,
                "end": end_s,
                "permission": True,
                "asked": True,
            }
        )
        self._pending = None
        self._snooze = None
        self.dirty = True
        return self.subscription

    def confirm_subscription(self, start: Any, end: Any, now: float) -> dict[str, Any]:
        return self.enable_subscription(start, end, now)

    def disable_subscription(self, *, declined: bool = True) -> dict[str, Any]:
        self._subscription.update({"enabled": False, "permission": False})
        if declined:
            self._subscription["asked"] = True
        self._pending = None
        self._snooze = None
        self.dirty = True
        return self.subscription

    def set_hours(self, start: Any, end: Any) -> dict[str, Any]:
        start_s, end_s = _valid_hhmm(start), _valid_hhmm(end)
        if start_s is None or end_s is None:
            raise ValueError("bad_hours")
        self._subscription["start"] = start_s
        self._subscription["end"] = end_s
        self.dirty = True
        return self.subscription

    # ----------------------------------------------------- completion offers

    def completion_info(
        self,
        survey: dict[str, Any],
        elements: list[dict[str, Any]],
        now: float,
    ) -> dict[str, Any]:
        targets = build_targets(elements, list(self._surveys.values()), now)
        worthwhile = any(target["room_id"] == survey["room_id"] for target in targets)
        ask_continuation = bool(
            (self._subscription["enabled"] and not self._subscription["permission"])
            or (survey.get("origin") == "calibration" and not self._subscription["permission"])
        )
        offer = bool(
            not self._subscription["enabled"]
            and not self._subscription["asked"]
            and worthwhile
            and survey.get("origin") != "calibration"
        )
        return {
            "ask_continuation": ask_continuation,
            "prompt_offer": offer,
            "prompt_offer_worthwhile": worthwhile,
            "hours": {
                "start": self._subscription["start"],
                "end": self._subscription["end"],
            },
        }

    # --------------------------------------------------- prompts and targets

    def live_opportunities(
        self,
        elements: list[dict[str, Any]],
        context: dict[str, Any],
        now: float,
    ) -> list[dict[str, Any]]:
        targets = build_targets(elements, list(self._surveys.values()), now)
        return live_opportunities(
            targets,
            {element["id"]: element for element in elements},
            context,
            now=now,
            cooldowns=self._cooldowns,
        )

    def _make_prompt(
        self,
        opportunity: dict[str, Any],
        notify_target: str,
        now: float,
        *,
        reminder: bool,
    ) -> dict[str, Any]:
        title, message = prompt_text(opportunity)
        return {
            "id": self._new_id("pr"),
            "target_id": opportunity["id"],
            "kind": opportunity["kind"],
            "element_id": opportunity["element_id"],
            "room_id": opportunity["room_id"],
            "element_name": opportunity.get("element_name", ""),
            "reason": opportunity.get("reason", ""),
            "condition": opportunity.get("condition", {}),
            "delta_t": opportunity.get("delta_t"),
            "wind_ms": opportunity.get("wind_ms"),
            "tape_hint": bool(opportunity.get("tape_hint")),
            "priority": opportunity.get("priority", 1.0),
            "score": opportunity.get("score"),
            "reminder": reminder,
            "created_at": now,
            "notify_target": notify_target,
            "title": title,
            "message": message,
        }

    def tick(
        self,
        elements: list[dict[str, Any]],
        context: dict[str, Any],
        now: float,
        eligible_targets: list[str],
    ) -> dict[str, Any]:
        """Advance the prompt gate.  Returns one prompt to send at most, plus stale ids to dismiss."""
        changed = False
        dismiss: list[str] = []
        send: dict[str, Any] | None = None
        live = self.live_opportunities(elements, context, now)
        live_by_id = {row["id"]: row for row in live}
        active_calibration = self._active_calibration_survey(now)

        if self._pending is not None:
            pending = self._pending
            expired = now - float(pending.get("created_at") or 0.0) > PROMPT_TTL_S
            if expired or pending.get("target_id") not in live_by_id:
                dismiss.append(str(pending.get("id") or ""))
                cooldown_id = str(pending.get("target_id") or "")
                if cooldown_id:
                    self._cooldowns[cooldown_id] = now + SNOOZE_S
                self._pending = None
                changed = True

        if self._snooze is not None and now >= float(self._snooze.get("until") or 0.0):
            snooze = self._snooze
            target_id = str(snooze.get("target_id") or "")
            opportunity = live_by_id.get(target_id)
            if (
                self._subscription["enabled"]
                and not self._pending
                and active_calibration is None
                and self.within_hours(now)
                and opportunity is not None
            ):
                pending = self._make_prompt(
                    opportunity,
                    eligible_targets[0] if eligible_targets else "",
                    now,
                    reminder=True,
                )
                pending["snoozed_from"] = snooze.get("id")
                self._pending = pending
                self._snooze = None
                self._subscription["permission"] = False
                send = pending
                changed = True
            else:
                self._snooze = None
                changed = True

        if (
            self._subscription["enabled"]
            and not self._subscription["permission"]
            and self._pending is None
            and self._snooze is None
            and active_calibration is None
        ):
            # A used permission with nothing pending is not an active subscription.
            self._subscription["enabled"] = False
            changed = True

        if (
            self._subscription["enabled"]
            and self._subscription["permission"]
            and self._pending is None
            and self._snooze is None
            and active_calibration is None
            and self.within_hours(now)
            and live
        ):
            pending = self._make_prompt(
                live[0],
                eligible_targets[0] if eligible_targets else "",
                now,
                reminder=False,
            )
            self._pending = pending
            self._subscription["permission"] = False
            send = pending
            changed = True

        if changed:
            self.dirty = True
        # Drop cooldowns that can no longer matter.
        stale = [key for key, until in self._cooldowns.items() if until < now - 7 * 86400]
        for key in stale:
            self._cooldowns.pop(key, None)
        return {"send": send, "dismiss": [item for item in dismiss if item], "changed": changed}

    def respond_prompt(
        self,
        prompt_id: str,
        action: str,
        elements: list[dict[str, Any]],
        now: float,
        *,
        taped: bool = False,
    ) -> dict[str, Any]:
        pending = self._pending
        if pending is None or pending.get("id") != prompt_id:
            raise ValueError("prompt_not_found")
        if action not in ("start", "later", "no"):
            raise ValueError("bad_action")
        if action == "no":
            self.disable_subscription(declined=True)
            return {"survey": None, "prompt": None, "subscription": self.subscription}
        if action == "later":
            if pending.get("reminder"):
                # The one authorized reminder was already used.
                self.disable_subscription(declined=True)
                return {"survey": None, "prompt": None, "subscription": self.subscription}
            self._snooze = {
                **pending,
                "reminder": True,
                "until": now + SNOOZE_S,
            }
            self._pending = None
            self.dirty = True
            return {"survey": None, "prompt": None, "subscription": self.subscription}
        element = next((row for row in elements if row["id"] == pending.get("element_id")), None)
        if element is None:
            raise ValueError("element_not_found")
        survey = self.start_survey(
            element,
            now,
            taped=bool(taped),
            origin="calibration",
            prompt_id=prompt_id,
        )
        self._pending = None
        self._snooze = None
        self.dirty = True
        return {"survey": survey, "prompt": None, "subscription": self.subscription}
