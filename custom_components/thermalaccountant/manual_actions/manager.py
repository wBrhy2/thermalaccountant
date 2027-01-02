"""Persistent manual-action sessions and their two-stage prompt state machine.

A suggestion is a prompt with two responses: dismiss it, or confirm the manual
action was done.  Confirming a start prompt opens a session.  While the session
is active the rules decide when it should end and a stop prompt is sent.
Confirming the stop prompt closes the session.  Dismissing a stop prompt snoozes
the reminder; a hard maximum active time ends the session anyway so a room
cannot stay held indefinitely.
"""

from __future__ import annotations

import time
import uuid
from typing import Any

PROMPT_TTL_S = 4 * 3600
INVALIDATED_COOLDOWN_S = 15 * 60
MAX_PENDING_PROMPTS = 3
ACTION_PREFIX = "thermalaccountant_action_"


def action_event_id(prompt_id: str, response: str) -> str:
    """Companion app action identifier for a prompt response."""
    return f"{ACTION_PREFIX}{prompt_id}_{response}"


def parse_action_event(action: str) -> tuple[str, str] | None:
    """Return (prompt_id, response) for a ThermalAccountant Companion action event."""
    if not action.startswith(ACTION_PREFIX):
        return None
    rest = action[len(ACTION_PREFIX) :]
    if "_" not in rest:
        return None
    prompt_id, _, response = rest.rpartition("_")
    if not prompt_id.startswith("mp_") or response not in ("done", "dismiss"):
        return None
    return prompt_id, response


def action_room_ids(key: str) -> list[str]:
    """Room ids involved in an action key (one for windows, two for a fan pair)."""
    parts = key.split(":")
    if parts[0] == "window" and len(parts) == 2 and parts[1]:
        return [parts[1]]
    if parts[0] == "fan" and len(parts) == 3 and parts[1] and parts[2] and parts[1] != parts[2]:
        return sorted((parts[1], parts[2]))
    return []


def _empty_summary(area_id: str = "") -> dict[str, Any]:
    return {
        "state": "idle",
        "actions": [],
        "kind": "",
        "title": "",
        "message": "",
        "prompt_id": None,
        "session_id": None,
        "action_label": "",
        "dismiss_label": "",
        "started_at": None,
        "action_key": "",
        "room_ids": [area_id] if area_id else [],
        "hold_climate": False,
    }


def _f(value: Any, default: float = 0.0) -> float:
    if isinstance(value, bool):
        return default
    try:
        number = float(value)
    except (TypeError, ValueError):
        return default
    return number


class ManualActionManager:
    """Hold active manual-action sessions, pending prompts and cooldowns."""

    def __init__(self) -> None:
        self._sessions: dict[str, dict[str, Any]] = {}
        self._pending: dict[str, dict[str, Any]] = {}
        self._cooldowns: dict[str, float] = {}
        self.dirty = False

    # ------------------------------------------------------------ persistence

    def load_state(self, state: Any) -> None:
        if not isinstance(state, dict):
            return
        sessions = state.get("sessions")
        if isinstance(sessions, dict):
            for key, session in sessions.items():
                if isinstance(key, str) and isinstance(session, dict):
                    self._sessions[key] = session
        pending = state.get("pending")
        if isinstance(pending, dict):
            for key, prompt in pending.items():
                if isinstance(key, str) and isinstance(prompt, dict):
                    self._pending[key] = prompt
        cooldowns = state.get("cooldowns")
        if isinstance(cooldowns, dict):
            for key, value in cooldowns.items():
                if isinstance(key, str) and isinstance(value, (int, float)):
                    self._cooldowns[key] = float(value)

    def to_dict(self) -> dict[str, Any]:
        return {
            "version": 1,
            "sessions": self._sessions,
            "pending": self._pending,
            "cooldowns": self._cooldowns,
        }

    def reconcile(self, now: float) -> dict[str, Any]:
        """Resolve deadlines after a restart before the first live advice tick."""
        changed = False
        dismiss: list[dict[str, Any]] = []
        notices: list[dict[str, Any]] = []
        ended_sessions: list[dict[str, Any]] = []
        for key, prompt in list(self._pending.items()):
            if now - _f(prompt.get("created_at"), now) <= PROMPT_TTL_S:
                continue
            self._pending.pop(key, None)
            dismiss.append(prompt)
            if prompt.get("stage") == "start":
                self._cooldowns[key] = now + min(_f(prompt.get("start_cooldown_s"), 3600.0), INVALIDATED_COOLDOWN_S)
            changed = True
        for key, session in list(self._sessions.items()):
            started = _f(session.get("started_at"), now)
            max_active_s = _f(session.get("max_active_s"), 0.0)
            if max_active_s <= 0.0 or now - started < max_active_s:
                continue
            self._sessions.pop(key, None)
            pending_prompt = self._pending.pop(key) if key in self._pending else None
            if pending_prompt is not None:
                dismiss.append(pending_prompt)
            notices.append(self._make_notice(session, "it reached its maximum time", now, ""))
            ended_sessions.append(session)
            changed = True
        if changed:
            self.dirty = True
        return {
            "send": [],
            "dismiss": dismiss,
            "notices": notices,
            "ended_sessions": ended_sessions,
            "changed": changed,
        }

    # --------------------------------------------------------------- helpers

    @staticmethod
    def _new_id(prefix: str) -> str:
        return f"{prefix}_{uuid.uuid4().hex[:12]}"

    def sessions(self) -> dict[str, dict[str, Any]]:
        """Snapshot of active sessions keyed by action key."""
        return {key: dict(session) for key, session in self._sessions.items()}

    def keys(self) -> set[str]:
        """All action keys that currently have a prompt or an active session."""
        return set(self._pending) | set(self._sessions)

    @staticmethod
    def _summarize(items: list[tuple[str, dict[str, Any] | None, dict[str, Any] | None]]) -> dict[str, Any]:
        actions: list[dict[str, Any]] = []
        for key, prompt, session in items:
            if prompt is None and session is None:
                continue
            kind = str((prompt or session or {}).get("kind") or "manual")
            if session is not None:
                prompt_stage = prompt.get("stage") if prompt is not None else None
                state = "stop_requested" if prompt_stage == "stop" else "active"
                stage = "stop" if prompt_stage == "stop" else "active"
            else:
                assert prompt is not None
                stage = str(prompt.get("stage") or "start")
                state = "start_requested" if stage == "start" else "stop_requested"
            source = prompt or session or {}
            actions.append(
                {
                    "action_key": key,
                    "kind": kind,
                    "state": state,
                    "stage": stage,
                    "title": str(source.get("title") or ""),
                    "message": str(source.get("message") or ""),
                    "prompt_id": str(prompt.get("id")) if prompt is not None and prompt.get("id") else None,
                    "session_id": str(session.get("id")) if session is not None and session.get("id") else None,
                    "action_label": str(prompt.get("action_label") or "") if prompt is not None else "",
                    "dismiss_label": str(prompt.get("dismiss_label") or "") if prompt is not None else "",
                    "started_at": session.get("started_at") if session is not None else None,
                    "hold_climate": bool(
                        (prompt or {}).get("hold_climate", (session or {}).get("hold_climate", False))
                    ),
                    "room_ids": action_room_ids(key),
                    "room_name": str(source.get("room_name") or ""),
                }
            )
        actions.sort(key=lambda row: row["action_key"])
        if not actions:
            return _empty_summary()
        priority = {"stop_requested": 0, "active": 1, "start_requested": 2}
        actions.sort(key=lambda row: (priority.get(row["state"], 9), row["action_key"]))
        primary = actions[0]
        kinds = {row["kind"] for row in actions}
        return {
            "state": primary["state"],
            "actions": actions,
            "kind": primary["kind"] if len(kinds) == 1 else "mixed",
            "title": primary["title"],
            "message": primary["message"],
            "prompt_id": primary["prompt_id"],
            "session_id": primary["session_id"],
            "action_label": primary["action_label"],
            "dismiss_label": primary["dismiss_label"],
            "started_at": primary["started_at"],
            "action_key": primary["action_key"],
            "room_ids": sorted({room for row in actions for room in row["room_ids"]}),
            "hold_climate": any(row["hold_climate"] for row in actions),
        }

    def summary_for_key(self, key: str) -> dict[str, Any]:
        """State summary for one action key, idle when nothing is pending or active."""
        return self._summarize([(key, self._pending.get(key), self._sessions.get(key))])

    def summary_for_room(self, area_id: str) -> dict[str, Any]:
        """Aggregated state summary for every action involving one room."""
        keys = sorted(key for key in self.keys() if area_id in action_room_ids(key))
        summary = self._summarize([(key, self._pending.get(key), self._sessions.get(key)) for key in keys])
        if not summary["actions"]:
            return _empty_summary(area_id)
        return summary

    def holds_climate(self, area_id: str) -> bool:
        """Whether an active manual action in this room pauses its climate control."""
        for session in self._sessions.values():
            if session.get("hold_climate") and session.get("room_id") == area_id:
                return True
        return False

    def overview(self, now: float | None = None) -> dict[str, Any]:
        now = time.time() if now is None else now
        return {
            "pending": [
                dict(prompt) for prompt in sorted(self._pending.values(), key=lambda p: _f(p.get("created_at")))
            ],
            "active": [
                dict(session) for session in sorted(self._sessions.values(), key=lambda s: _f(s.get("started_at")))
            ],
            "now": now,
        }

    def _make_notice(
        self,
        session: dict[str, Any],
        reason: str,
        now: float,
        target_entity: str,
    ) -> dict[str, Any]:
        kind = str(session.get("kind") or "manual")
        label = "window" if kind == "window" else "doorway fan" if kind == "fan" else kind
        room_name = str(session.get("room_name") or session.get("room_id") or "")
        message = f"The {label} action for {room_name} ended automatically: {reason}."
        if session.get("hold_climate"):
            message += " Climate control resumes."
        return {
            "id": self._new_id("mn"),
            "kind": kind,
            "room_id": str(session.get("room_id") or ""),
            "room_name": room_name,
            "title": f"ThermalAccountant: {room_name} action ended",
            "message": message,
            "target_entity": target_entity,
            "created_at": now,
        }

    def _make_prompt(
        self,
        advice: dict[str, Any],
        stage: str,
        normalize_target: str,
        now: float,
    ) -> dict[str, Any]:
        return {
            "id": self._new_id("mp"),
            "key": str(advice["key"]),
            "kind": str(advice.get("kind") or "manual"),
            "room_id": str(advice.get("room_id") or ""),
            "room_name": str(advice.get("room_name") or ""),
            "stage": stage,
            "title": str(advice.get("title") or "ThermalAccountant"),
            "message": str(advice.get("message") or ""),
            "action_label": str(advice.get("action_label") or "Done"),
            "dismiss_label": str(advice.get("dismiss_label") or "Dismiss"),
            "reason": str(advice.get("reason") or ""),
            "hold_climate": bool(advice.get("hold_climate")),
            "start_cooldown_s": _f(advice.get("start_cooldown_s"), 3600.0),
            "close_retry_s": _f(advice.get("close_retry_s"), 1800.0),
            "max_active_s": _f(advice.get("max_active_s"), 0.0),
            "details": dict(advice.get("details") or {}),
            "created_at": now,
            "notify_target": normalize_target,
        }

    # ------------------------------------------------------------------ tick

    def tick(
        self,
        advice: list[dict[str, Any]],
        now: float,
        eligible_targets: list[str],
    ) -> dict[str, Any]:
        """Advance prompts and sessions against the latest advice."""
        advice_by_key = {str(item["key"]): item for item in advice if isinstance(item, dict) and item.get("key")}
        changed = False
        dismiss: list[dict[str, Any]] = []
        send: list[dict[str, Any]] = []
        notices: list[dict[str, Any]] = []
        ended_sessions: list[dict[str, Any]] = []
        target = eligible_targets[0] if eligible_targets else ""

        # Pending prompts that no longer match reality are withdrawn.
        for key, prompt in list(self._pending.items()):
            adv = advice_by_key.get(key)
            stage = prompt.get("stage")
            expired = now - _f(prompt.get("created_at"), now) > PROMPT_TTL_S
            valid = False
            if adv is not None and not expired:
                if stage == "start":
                    valid = adv.get("state") == "start" and key not in self._sessions
                elif stage == "stop":
                    valid = adv.get("state") == "stop" and key in self._sessions
            if not valid:
                dismiss.append(prompt)
                self._pending.pop(key, None)
                if stage == "start":
                    self._cooldowns[key] = now + min(_f(prompt.get("start_cooldown_s"), 3600.0), INVALIDATED_COOLDOWN_S)
                changed = True

        # Active sessions whose advice disappeared are ended safely.
        for key in list(self._sessions):
            if key in advice_by_key:
                continue
            session = self._sessions.pop(key)
            pending_prompt = self._pending.pop(key) if key in self._pending else None
            if pending_prompt is not None:
                dismiss.append(pending_prompt)
            notices.append(self._make_notice(session, "the action is no longer available", now, target))
            ended_sessions.append(session)
            changed = True

        candidates: list[tuple[int, str, dict[str, Any], str]] = []
        for key, session in list(self._sessions.items()):
            adv = advice_by_key.get(key)
            if adv is None:
                continue
            started = _f(session.get("started_at"), now)
            max_active_s = _f(adv.get("max_active_s"), 0.0)
            if max_active_s > 0.0 and now - started >= max_active_s:
                self._sessions.pop(key, None)
                pending_prompt = self._pending.pop(key) if key in self._pending else None
                if pending_prompt is not None:
                    dismiss.append(pending_prompt)
                notices.append(self._make_notice(session, "it reached its maximum time", now, target))
                ended_sessions.append(session)
                changed = True
                continue
            if adv.get("state") != "stop":
                continue
            if key in self._pending:
                continue
            if now < _f(session.get("close_snooze_until"), 0.0):
                continue
            candidates.append((0, key, adv, "stop"))

        for key, adv in advice_by_key.items():
            if adv.get("state") != "start":
                continue
            if key in self._sessions or key in self._pending:
                continue
            if self._cooldowns.get(key, 0.0) > now:
                continue
            candidates.append((1, key, adv, "start"))

        for _priority, key, adv, stage in sorted(candidates, key=lambda row: (row[0], row[1])):
            if stage == "start" and len(self._pending) >= MAX_PENDING_PROMPTS:
                continue
            prompt = self._make_prompt(adv, stage, target, now)
            self._pending[key] = prompt
            if stage == "stop":
                active_session = self._sessions.get(key)
                if active_session is not None:
                    active_session["close_prompted_at"] = now
            send.append(prompt)
            changed = True
            # One new alert per tick keeps a house full of rooms from buzzing at once.
            break

        stale = [key for key, until in self._cooldowns.items() if until < now - 7 * 86400]
        for key in stale:
            self._cooldowns.pop(key, None)

        if changed:
            self.dirty = True
        return {
            "send": send,
            "dismiss": dismiss,
            "notices": notices,
            "ended_sessions": ended_sessions,
            "changed": changed,
        }

    # -------------------------------------------------------------- responses

    def _find_prompt(self, prompt_id: str) -> tuple[str | None, dict[str, Any] | None]:
        for key, prompt in self._pending.items():
            if prompt.get("id") == prompt_id:
                return key, prompt
        return None, None

    def respond_prompt(self, prompt_id: str, action: str, now: float) -> dict[str, Any]:
        """Apply a user response to a pending prompt."""
        if action not in ("done", "dismiss"):
            raise ValueError("bad_action")
        key, prompt = self._find_prompt(prompt_id)
        if key is None or prompt is None:
            raise ValueError("prompt_not_found")
        self._pending.pop(key, None)
        stage = str(prompt.get("stage") or "")
        session: dict[str, Any] | None = None
        if action == "done":
            if stage == "start":
                session = {
                    "id": self._new_id("ms"),
                    "key": key,
                    "kind": str(prompt.get("kind") or "manual"),
                    "room_id": str(prompt.get("room_id") or ""),
                    "room_name": str(prompt.get("room_name") or ""),
                    "title": str(prompt.get("title") or ""),
                    "message": str(prompt.get("message") or ""),
                    "started_at": now,
                    "hold_climate": bool(prompt.get("hold_climate")),
                    "details": dict(prompt.get("details") or {}),
                    "max_active_s": _f(prompt.get("max_active_s"), 0.0),
                    "start_cooldown_s": _f(prompt.get("start_cooldown_s"), 0.0),
                    "close_retry_s": _f(prompt.get("close_retry_s"), 0.0),
                    "close_snooze_until": 0.0,
                    "close_prompted_at": None,
                }
                self._sessions[key] = session
                self._cooldowns.pop(key, None)
                result = "started"
            else:
                session = self._sessions.pop(key, None)
                result = "stopped"
        else:
            if stage == "start":
                self._cooldowns[key] = now + _f(prompt.get("start_cooldown_s"), 3600.0)
                result = "dismissed_start"
            else:
                current = self._sessions.get(key)
                if current is not None:
                    current["close_snooze_until"] = now + _f(prompt.get("close_retry_s"), 1800.0)
                result = "dismissed_stop"
        self.dirty = True
        return {
            "prompt": prompt,
            "result": result,
            "session": session,
            "overview": self.overview(now),
        }

    def finish_session(self, session_id: str, now: float) -> dict[str, Any]:
        """End an active session before its stop prompt (user closed it early)."""
        for key, session in self._sessions.items():
            if session.get("id") != session_id:
                continue
            self._sessions.pop(key, None)
            prompt = self._pending.pop(key, None)
            self.dirty = True
            return {"session": session, "prompt": prompt, "overview": self.overview(now)}
        raise ValueError("session_not_found")

    def terminate_key(self, key: str, now: float) -> dict[str, Any]:
        """End every prompt and session for one action key, resetting it to idle."""
        prompts: list[dict[str, Any]] = []
        sessions: list[dict[str, Any]] = []
        prompt = self._pending.pop(key) if key in self._pending else None
        if prompt is not None:
            prompts.append(prompt)
        session = self._sessions.pop(key) if key in self._sessions else None
        if session is not None:
            sessions.append(session)
        if prompt is not None and session is None and prompt.get("stage") == "start":
            self._cooldowns[key] = now + _f(prompt.get("start_cooldown_s"), 3600.0)
        if prompts or sessions:
            self.dirty = True
        return {
            "key": key,
            "prompts": prompts,
            "sessions": sessions,
            "overview": self.overview(now),
        }

    def terminate_room(self, area_id: str, now: float) -> dict[str, Any]:
        """End every prompt and session involving one room, resetting it to idle."""
        keys = sorted(key for key in self.keys() if area_id in action_room_ids(key))
        prompts: list[dict[str, Any]] = []
        sessions: list[dict[str, Any]] = []
        for key in keys:
            outcome = self.terminate_key(key, now)
            prompts.extend(outcome["prompts"])
            sessions.extend(outcome["sessions"])
        return {
            "room_id": area_id,
            "prompts": prompts,
            "sessions": sessions,
            "overview": self.overview(now),
        }

    def drop_room(self, area_id: str) -> list[dict[str, Any]]:
        """Drop pending prompts and sessions involving a removed room without a notice.

        Returns the removed pending prompts so the caller can dismiss their notifications.
        """
        keys = [key for key in self.keys() if area_id in action_room_ids(key)]
        prompts: list[dict[str, Any]] = []
        for key in keys:
            prompt = self._pending.pop(key, None)
            if prompt is not None:
                prompts.append(prompt)
            self._sessions.pop(key, None)
        if keys:
            self.dirty = True
        return prompts
