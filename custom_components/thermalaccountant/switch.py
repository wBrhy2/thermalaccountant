"""Switch platform for ThermalAccountant."""

from __future__ import annotations

import time
from typing import Any

from homeassistant.components.switch import SwitchEntity
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddEntitiesCallback
from homeassistant.helpers.update_coordinator import CoordinatorEntity

from .const import DOMAIN, VACATION_SENTINEL_UNTIL
from .coordinator import ThermalAccountantCoordinator
from .utils.area_utils import rooms_with_area
from .virtual_openings import door_key, mapped_virtual_door_pairs, window_key


def _create_room_switches(
    coordinator: ThermalAccountantCoordinator,
    area_id: str,
) -> list[SwitchEntity]:
    """Create switch entities for a room."""
    return [ThermalAccountantCoverAutoSwitch(coordinator, area_id)]


def _create_virtual_window_switch(coordinator: ThermalAccountantCoordinator, area_id: str) -> SwitchEntity:
    return ThermalAccountantVirtualOpeningSwitch(coordinator, "window", room_id=area_id)


def _create_virtual_door_switch(coordinator: ThermalAccountantCoordinator, first: str, second: str) -> SwitchEntity:
    return ThermalAccountantVirtualOpeningSwitch(coordinator, "door", first=first, second=second)


async def async_setup_entry(
    hass: HomeAssistant,
    entry: ConfigEntry,
    async_add_entities: AddEntitiesCallback,
) -> None:
    """Set up ThermalAccountant switch entities from a config entry."""
    coordinator: ThermalAccountantCoordinator = hass.data[DOMAIN][entry.entry_id]
    store = hass.data[DOMAIN]["store"]
    coordinator.async_add_switch_entities = async_add_entities

    entities: list[SwitchEntity] = [
        ThermalAccountantVacationSwitch(coordinator),
        ThermalAccountantGlobalClimateControlSwitch(coordinator),
    ]

    rooms = rooms_with_area(hass, store.get_rooms())
    for area_id, room in rooms.items():
        entities.append(ThermalAccountantClimateControlSwitch(coordinator, area_id))
        coordinator._climate_control_switch_areas.add(area_id)
        if not room.get("window_sensors") and not room.get("is_outdoor"):
            entities.append(_create_virtual_window_switch(coordinator, area_id))
            coordinator._virtual_opening_window_areas.add(area_id)
        if room.get("covers"):
            entities.extend(_create_room_switches(coordinator, area_id))
            coordinator._switch_entity_areas.add(area_id)
    try:
        door_pairs = mapped_virtual_door_pairs(store.get_map())
    except Exception:  # noqa: BLE001
        door_pairs = []
    for first, second in door_pairs:
        if first not in rooms or second not in rooms:
            continue
        entities.append(_create_virtual_door_switch(coordinator, first, second))
        coordinator._virtual_opening_door_pairs.add((first, second))

    async_add_entities(entities)


class ThermalAccountantVirtualOpeningSwitch(CoordinatorEntity, SwitchEntity):
    """Controllable persisted virtual window or door state for openings without a sensor."""

    _attr_has_entity_name = True
    _attr_icon = "mdi:window-open-variant"

    def __init__(
        self,
        coordinator: ThermalAccountantCoordinator,
        kind: str,
        *,
        room_id: str = "",
        first: str = "",
        second: str = "",
    ) -> None:
        super().__init__(coordinator)
        self._kind = kind
        self._room_id = room_id
        self._first = first
        self._second = second
        if kind == "window":
            self._key = window_key(room_id)
            self._attr_unique_id = f"{DOMAIN}_{room_id}_virtual_window"
            self._attr_name = f"{room_id} Virtual Window"
            self._attr_icon = "mdi:window-open-variant"
            self.entity_id = f"switch.{DOMAIN}_{room_id}_virtual_window"
        else:
            a, b = sorted((first, second))
            self._first, self._second = a, b
            self._key = door_key(a, b)
            self._attr_unique_id = f"{DOMAIN}_door_{a}:{b}_virtual"
            self._attr_name = f"Virtual Door {a} {b}"
            self._attr_icon = "mdi:door-open"
            self.entity_id = f"switch.{DOMAIN}_door_{a}_{b}_virtual"

    @property
    def is_on(self) -> bool:
        return self.coordinator.virtual_opening_is_open(self._key)

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        opening = self.coordinator._virtual_openings.opening(self._key) or {}
        return {
            "kind": self._kind,
            "key": self._key,
            "source": opening.get("source", ""),
            "updated_at": opening.get("updated_at"),
        }

    async def async_turn_on(self, **kwargs: Any) -> None:
        await self.coordinator.async_set_virtual_opening(
            self._kind,
            True,
            area_id=self._room_id,
            first=self._first,
            second=self._second,
            source="user",
        )

    async def async_turn_off(self, **kwargs: Any) -> None:
        await self.coordinator.async_set_virtual_opening(
            self._kind,
            False,
            area_id=self._room_id,
            first=self._first,
            second=self._second,
            source="user",
        )


class ThermalAccountantCoverAutoSwitch(CoordinatorEntity, SwitchEntity):
    """Switch to toggle automatic cover control per room."""

    _attr_has_entity_name = True

    def __init__(self, coordinator: ThermalAccountantCoordinator, area_id: str) -> None:
        super().__init__(coordinator)
        self._area_id = area_id
        self._attr_unique_id = f"{DOMAIN}_{area_id}_cover_auto"
        self._attr_name = f"{area_id} Cover Auto"
        self._attr_icon = "mdi:blinds-horizontal"
        self.entity_id = f"switch.{DOMAIN}_{area_id}_cover_auto"

    @property
    def is_on(self) -> bool:
        """Return True if automatic cover control is enabled."""
        store = self.coordinator.hass.data[DOMAIN]["store"]
        room = store.get_room(self._area_id)
        return bool(room.get("covers_auto_enabled", False)) if room else False

    async def async_turn_on(self, **kwargs: Any) -> None:
        """Enable automatic cover control."""
        store = self.coordinator.hass.data[DOMAIN]["store"]
        await store.async_update_room(self._area_id, {"covers_auto_enabled": True})
        await self.coordinator.async_request_refresh()

    async def async_turn_off(self, **kwargs: Any) -> None:
        """Disable automatic cover control."""
        store = self.coordinator.hass.data[DOMAIN]["store"]
        await store.async_update_room(self._area_id, {"covers_auto_enabled": False})
        await self.coordinator.async_request_refresh()


class ThermalAccountantClimateControlSwitch(CoordinatorEntity, SwitchEntity):
    _attr_has_entity_name = True

    def __init__(self, coordinator: ThermalAccountantCoordinator, area_id: str) -> None:
        super().__init__(coordinator)
        self._area_id = area_id
        self._attr_unique_id = f"{DOMAIN}_{area_id}_climate_control"
        self._attr_name = f"{area_id} Climate Control"
        self._attr_icon = "mdi:thermostat"
        self.entity_id = f"switch.{DOMAIN}_{area_id}_climate_control"

    @property
    def is_on(self) -> bool:
        store = self.coordinator.hass.data[DOMAIN]["store"]
        room = store.get_room(self._area_id)
        return bool(room.get("climate_control_enabled", True)) if room else True

    async def async_turn_on(self, **kwargs: Any) -> None:
        store = self.coordinator.hass.data[DOMAIN]["store"]
        await store.async_update_room(self._area_id, {"climate_control_enabled": True})
        await self.coordinator.async_request_refresh()

    async def async_turn_off(self, **kwargs: Any) -> None:
        store = self.coordinator.hass.data[DOMAIN]["store"]
        await store.async_update_room(self._area_id, {"climate_control_enabled": False})
        await self.coordinator.async_request_refresh()


class ThermalAccountantVacationSwitch(CoordinatorEntity, SwitchEntity):
    """Switch to toggle vacation mode globally."""

    _attr_has_entity_name = True

    def __init__(self, coordinator: ThermalAccountantCoordinator) -> None:
        super().__init__(coordinator)
        self._attr_unique_id = f"{DOMAIN}_vacation"
        self._attr_name = "Vacation Mode"
        self._attr_icon = "mdi:beach"
        self.entity_id = f"switch.{DOMAIN}_vacation"

    @property
    def is_on(self) -> bool:
        """Return True if vacation mode is active."""
        store = self.coordinator.hass.data[DOMAIN]["store"]
        settings = store.get_settings()
        vacation_until = settings.get("vacation_until")
        return bool(vacation_until is not None and time.time() < vacation_until)

    async def async_turn_on(self, **kwargs: Any) -> None:
        """Activate vacation mode with stored temp, no end date."""
        store = self.coordinator.hass.data[DOMAIN]["store"]
        settings = store.get_settings()
        temp = settings.get("vacation_temp", 15.0)
        await store.async_save_settings(
            {
                "vacation_temp": temp,
                "vacation_until": VACATION_SENTINEL_UNTIL,
            }
        )
        await self.coordinator.async_request_refresh()

    async def async_turn_off(self, **kwargs: Any) -> None:
        """Deactivate vacation mode."""
        store = self.coordinator.hass.data[DOMAIN]["store"]
        await store.async_save_settings({"vacation_until": None})
        await self.coordinator.async_request_refresh()


class ThermalAccountantGlobalClimateControlSwitch(CoordinatorEntity, SwitchEntity):
    """Switch mirroring the global climate control setting of the settings page (#291)."""

    _attr_has_entity_name = True

    def __init__(self, coordinator: ThermalAccountantCoordinator) -> None:
        super().__init__(coordinator)
        self._attr_unique_id = f"{DOMAIN}_climate_control"
        self._attr_name = "ThermalAccountant Climate Control"
        self._attr_icon = "mdi:thermostat"
        self.entity_id = f"switch.{DOMAIN}_climate_control"

    @property
    def is_on(self) -> bool:
        store = self.coordinator.hass.data[DOMAIN]["store"]
        return bool(store.get_settings().get("climate_control_active", True))

    async def async_turn_on(self, **kwargs: Any) -> None:
        store = self.coordinator.hass.data[DOMAIN]["store"]
        await store.async_save_settings({"climate_control_active": True})
        await self.coordinator.async_request_refresh()

    async def async_turn_off(self, **kwargs: Any) -> None:
        store = self.coordinator.hass.data[DOMAIN]["store"]
        await store.async_save_settings({"climate_control_active": False})
        await self.coordinator.async_request_refresh()
