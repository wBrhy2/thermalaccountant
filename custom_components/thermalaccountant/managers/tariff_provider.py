"""Stable, versioned tariff interface consumed by EnergyAccountant.

ThermalAccountant owns the time-of-use interpretation layer on top of the
utility integration's sensors. EnergyAccountant can reuse the same values
instead of maintaining a second copy. This provider exposes the tariff fields
and the current resolved snapshot; it imports nothing from EnergyAccountant.
"""

from __future__ import annotations

from collections.abc import Mapping
from typing import Any

# Keys shared with EnergyAccountant's tariff settings. Heating-only fields
# (comfort bands, rules, pre-conditioning limits) stay in ThermalAccountant.
SHARED_TARIFF_KEYS: tuple[str, ...] = (
    "tou_enabled",
    "tou_tier_source",
    "tou_lookahead",
    "tou_rate_entity",
    "tou_period_entity",
    "tou_next_change_entity",
    "tou_next_rate_entity",
    "tou_next_period_entity",
    "tou_next_change_tier",
    "tou_peak_threshold",
    "tou_mid_threshold",
    "tou_ultra_threshold",
    "tou_period_aliases",
    "tou_rate_windows",
    "tou_flag_entities",
    "tou_calendar_entities",
    "tou_extra_tiers",
)


class TariffProvider:
    """Versioned tariff view consumed by EnergyAccountant."""

    contract_version = 1

    def __init__(self, coordinator: Any) -> None:
        self._coordinator = coordinator

    def get_config(self) -> dict[str, Any]:
        """Return the shareable tariff interpretation settings."""
        store = self._coordinator.hass.data["thermalaccountant"]["store"]
        settings = store.get_settings()
        result: dict[str, Any] = {
            "contract_version": self.contract_version,
            "currency": getattr(self._coordinator.hass.config, "currency", None),
        }
        for key in SHARED_TARIFF_KEYS:
            result[key] = settings.get(key)
        return result

    def get_snapshot(self) -> dict[str, Any]:
        """Return the current resolved tier, rate and lookahead segments."""
        snapshot = self._coordinator.tou_snapshot()
        result = {key: value for key, value in snapshot.items() if key != "enabled"}
        result["contract_version"] = self.contract_version
        if not isinstance(result.get("rate_unit"), str):
            result["rate_unit"] = ""
        return result
