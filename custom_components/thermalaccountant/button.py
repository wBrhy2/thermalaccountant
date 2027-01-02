"""Button platform for ThermalAccountant manual action controls."""

from __future__ import annotations

from typing import Any

from homeassistant.components.button import ButtonEntity
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddEntitiesCallback
from homeassistant.helpers.update_coordinator import CoordinatorEntity

from .const import DOMAIN
from .coordinator import ThermalAccountantCoordinator
from .manual_actions.entity_utils import fan_pairs
from .utils.area_utils import rooms_with_area


def _create_room_buttons(coordinator: ThermalAccountantCoordinator, area_id: str) -> list[ButtonEntity]:
    """Create the aggregate and window terminate buttons for one room."""
    return [
        ThermalAccountantManualActionEndButton(coordinator, area_id),
        ThermalAccountantManualWindowEndButton(coordinator, area_id),
    ]


def _create_fan_manual_action_entities(
    coordinator: ThermalAccountantCoordinator, first: str, second: str
) -> list[ButtonEntity]:
    """Create the terminate button for one doorway-fan pair."""
    return [ThermalAccountantManualFanEndButton(coordinator, first, second)]


async def async_setup_entry(
    hass: HomeAssistant,
    entry: ConfigEntry,
    async_add_entities: AddEntitiesCallback,
) -> None:
    """Set up ThermalAccountant manual action buttons from a config entry."""
    coordinator: ThermalAccountantCoordinator = hass.data[DOMAIN][entry.entry_id]
    store = hass.data[DOMAIN]["store"]
    coordinator.async_add_button_entities = async_add_entities
    rooms = rooms_with_area(hass, store.get_rooms())
    entities: list[ButtonEntity] = []
    for area_id in rooms:
        entities.extend(_create_room_buttons(coordinator, area_id))
        coordinator._manual_action_button_areas.add(area_id)
    for first, second in sorted(fan_pairs(coordinator)):
        entities.extend(_create_fan_manual_action_entities(coordinator, first, second))
        coordinator._manual_action_fan_button_pairs.add((first, second))
    if entities:
        async_add_entities(entities)


class ThermalAccountantManualActionEndButton(CoordinatorEntity, ButtonEntity):
    """End every pending or active manual action involving this room."""

    _attr_has_entity_name = True
    _attr_icon = "mdi:stop-circle-outline"

    def __init__(self, coordinator: ThermalAccountantCoordinator, area_id: str) -> None:
        super().__init__(coordinator)
        self._area_id = area_id
        self._attr_unique_id = f"{DOMAIN}_{area_id}_manual_action_end"
        self._attr_name = f"{area_id} End Manual Action"
        self.entity_id = f"button.{DOMAIN}_{area_id}_manual_action_end"

    async def async_press(self, **kwargs: Any) -> None:
        await self.coordinator.async_terminate_manual_action_room(self._area_id)


class ThermalAccountantManualWindowEndButton(CoordinatorEntity, ButtonEntity):
    """End the room's manual window action."""

    _attr_has_entity_name = True
    _attr_icon = "mdi:window-closed-variant"

    def __init__(self, coordinator: ThermalAccountantCoordinator, area_id: str) -> None:
        super().__init__(coordinator)
        self._area_id = area_id
        self._attr_unique_id = f"{DOMAIN}_{area_id}_manual_window_end"
        self._attr_name = f"{area_id} End Manual Window"
        self.entity_id = f"button.{DOMAIN}_{area_id}_manual_window_end"

    async def async_press(self, **kwargs: Any) -> None:
        await self.coordinator.async_terminate_manual_action_key(f"window:{self._area_id}")


class ThermalAccountantManualFanEndButton(CoordinatorEntity, ButtonEntity):
    """End the doorway-fan action between two rooms."""

    _attr_has_entity_name = True
    _attr_icon = "mdi:fan-off"

    def __init__(self, coordinator: ThermalAccountantCoordinator, first: str, second: str) -> None:
        super().__init__(coordinator)
        self._first = first
        self._second = second
        self._key = f"fan:{first}:{second}"
        self._attr_unique_id = f"{DOMAIN}_manual_fan_{first}:{second}_end"
        self._attr_name = f"Manual Fan {first} {second} End"
        self.entity_id = f"button.{DOMAIN}_manual_fan_{first}_{second}_end"

    async def async_press(self, **kwargs: Any) -> None:
        await self.coordinator.async_terminate_manual_action_key(self._key)
