"""Peer synchronization of shared tariff and gas source settings.

The transport is the Home Assistant service registry.  This module never
imports EnergyAccountant.  If the peer service is absent, local edits stay in
the durable outbox with a pending status.
"""

from __future__ import annotations

import copy
from typing import Any

from ..physics.sync import SYNC_PROTOCOL_VERSION, SyncStore
from .tariff_provider import SHARED_TARIFF_KEYS

PEER_DOMAIN = "energyaccountant"
PEER_EXCHANGE_SERVICE = "config_sync_exchange"
OWN_EXCHANGE_SERVICE = "config_sync_exchange"
TARIFF_BLOCK = "tariff:shared"
GAS_PREFIX = "gas_source:"
HEAT_PREFIX = "heat_source:"


class ConfigSyncManager:
    def __init__(self, coordinator: Any) -> None:
        self._coordinator = coordinator
        self.store = SyncStore()
        self.enabled = False
        self.pending_acks: set[str] = set()
        self._applying_remote = False

    @property
    def hass(self) -> Any:
        return self._coordinator.hass

    @staticmethod
    def _settings() -> dict[str, Any]:
        return {}

    def load(self, settings: dict[str, Any]) -> None:
        self.store = SyncStore.from_dict(settings.get("config_sync_store"))
        self.enabled = bool(settings.get("config_sync_enabled", False))
        self.pending_acks = {str(item) for item in settings.get("config_sync_acks") or []}

    def _persist(self) -> None:
        self._coordinator._config_sync_dirty = True

    async def async_flush(self) -> None:
        if not getattr(self._coordinator, "_config_sync_dirty", False):
            return
        store = self._coordinator.hass.data["thermalaccountant"]["store"]
        await store.async_save_settings(
            {
                "config_sync_store": self.store.to_dict(),
                "config_sync_enabled": self.enabled,
                "config_sync_acks": sorted(self.pending_acks),
            }
        )
        self._coordinator._config_sync_dirty = False

    @staticmethod
    def capture(settings: dict[str, Any]) -> dict[str, Any]:
        blocks: dict[str, Any] = {
            TARIFF_BLOCK: {key: copy.deepcopy(settings.get(key)) for key in SHARED_TARIFF_KEYS},
        }
        for source in settings.get("gas_sources") or []:
            if isinstance(source, dict) and source.get("id"):
                blocks[f"{GAS_PREFIX}{source['id']}"] = copy.deepcopy(source)
        for source in settings.get("heat_source_devices") or []:
            if isinstance(source, dict) and (source.get("source_id") or source.get("id")):
                source_id = source.get("source_id") or source.get("id")
                description = copy.deepcopy(source)
                description.pop("readings", None)
                blocks[f"{HEAT_PREFIX}{source_id}"] = description
        return blocks

    @staticmethod
    def apply_blocks(settings: dict[str, Any], blocks: dict[str, Any]) -> dict[str, Any]:
        changes: dict[str, Any] = {}
        tariff = blocks.get(TARIFF_BLOCK)
        if isinstance(tariff, dict):
            for key in SHARED_TARIFF_KEYS:
                if key in tariff:
                    changes[key] = copy.deepcopy(tariff[key])
        gas_sources = [copy.deepcopy(item) for item in settings.get("gas_sources") or [] if isinstance(item, dict)]
        changed_gas = False
        for block_id, value in blocks.items():
            if not block_id.startswith(GAS_PREFIX):
                continue
            source_id = block_id[len(GAS_PREFIX) :]
            if value is None:
                updated = [item for item in gas_sources if str(item.get("id") or "") != source_id]
            else:
                updated = [item for item in gas_sources if str(item.get("id") or "") != source_id]
                updated.append(copy.deepcopy(value))
            changed_gas = changed_gas or updated != gas_sources
            gas_sources = updated
        if changed_gas:
            changes["gas_sources"] = gas_sources
        heat_sources = [
            copy.deepcopy(item) for item in settings.get("heat_source_devices") or [] if isinstance(item, dict)
        ]
        changed_heat = False
        for block_id, value in blocks.items():
            if not block_id.startswith(HEAT_PREFIX):
                continue
            source_id = block_id[len(HEAT_PREFIX) :]
            updated = [
                item
                for item in heat_sources
                if str(item.get("source_id") or item.get("id") or "") != source_id
            ]
            if value is not None:
                updated.append(copy.deepcopy(value))
            changed_heat = changed_heat or updated != heat_sources
            heat_sources = updated
        if changed_heat:
            changes["heat_source_devices"] = heat_sources
        return changes

    def _local_blocks(self) -> dict[str, Any]:
        settings = self.hass.data["thermalaccountant"]["store"].get_settings()
        return self.capture(settings)

    def sync_local_changes(self, settings: dict[str, Any]) -> bool:
        """Turn edits made through the normal settings UI into sync operations."""
        if self._applying_remote or not self.enabled:
            return False
        changed = False
        local = self.capture(settings)
        for block_id, value in local.items():
            block = self.store.blocks.get(block_id)
            if block is None or block.deleted or block.value != value:
                if block is None or block.value != value:
                    try:
                        self.store.set(block_id, value)
                        changed = True
                    except ValueError:
                        pass
        for block_id, block in self.store.blocks.items():
            if (
                (block_id.startswith(GAS_PREFIX) or block_id.startswith(HEAT_PREFIX))
                and not block.deleted
                and block_id not in local
            ):
                try:
                    self.store.set(block_id, None, deleted=True)
                    changed = True
                except ValueError:
                    pass
        if changed:
            self._persist()
        return changed

    async def async_exchange(self, *, push: bool = True) -> dict[str, Any]:
        """Push our operations and receive the peer's. Missing peer is pending, not failure."""
        if not self.enabled:
            return {"status": "disabled"}
        services = self.hass.services
        if not services.has_service(PEER_DOMAIN, PEER_EXCHANGE_SERVICE):
            return {"status": "peer_unavailable", "pending": len(self.store.unacked)}
        payload = {
            "protocol_version": SYNC_PROTOCOL_VERSION,
            "operations": self.store.outbox() if push else [],
            "acks": sorted(self.pending_acks),
        }
        try:
            response = await services.async_call(
                PEER_DOMAIN,
                PEER_EXCHANGE_SERVICE,
                payload,
                blocking=True,
                return_response=True,
            )
        except Exception:  # noqa: BLE001 - peer failure must leave local data intact
            return {"status": "peer_unavailable", "pending": len(self.store.unacked)}
        if not isinstance(response, dict) or response.get("protocol_version") != SYNC_PROTOCOL_VERSION:
            return {"status": "protocol_mismatch", "pending": len(self.store.unacked)}
        self.store.acknowledge([str(item) for item in response.get("acks") or []])
        incoming = response.get("operations") or []
        accepted: list[str] = []
        for raw in incoming:
            from ..physics.sync import SyncOperation

            op = SyncOperation.from_dict(raw)
            if op is None:
                continue
            self.store.apply(op, from_peer=True)
            accepted.append(op.id)
            self.pending_acks.add(op.id)
        self._persist()
        return {"status": "ok", "received": len(accepted), "pending": len(self.store.unacked)}

    async def async_receive(self, operations: list[Any], acks: list[str]) -> dict[str, Any]:
        """Service endpoint called by the peer."""
        if not self.enabled:
            return {"protocol_version": SYNC_PROTOCOL_VERSION, "operations": [], "acks": []}
        response = self.store.exchange(operations, acks)
        self.pending_acks.update(response.get("acks") or [])
        self._persist()
        await self.async_apply_remote_to_settings()
        await self.async_flush()
        return response

    def shared_values(self) -> dict[str, Any]:
        return {
            block_id: block.value
            for block_id, block in self.store.blocks.items()
            if not block.deleted and block.conflict is None
        }

    async def async_apply_remote_to_settings(self) -> bool:
        """Apply conflict-free peer values that differ from the local settings."""
        store = self.hass.data["thermalaccountant"]["store"]
        settings = store.get_settings()
        local = self.capture(settings)
        updates: dict[str, Any] = {}
        for block_id, block in self.store.blocks.items():
            if block.deleted or block.conflict is not None:
                continue
            if local.get(block_id) != block.value:
                updates[block_id] = block.value
        if not updates:
            return False
        changes = self.apply_blocks(settings, updates)
        if not changes:
            return False
        self._applying_remote = True
        try:
            await store.async_save_settings(changes)
        finally:
            self._applying_remote = False
        self._persist()
        return True

    def conflicts_touching(self, changes: dict[str, Any]) -> list[str]:
        """Return conflicted blocks a proposed settings save would modify."""
        conflicts = [block_id for block_id, block in self.store.blocks.items() if block.conflict is not None]
        touched: list[str] = []
        if TARIFF_BLOCK in conflicts and any(key in changes for key in SHARED_TARIFF_KEYS):
            touched.append(TARIFF_BLOCK)
        if "gas_sources" in changes:
            touched.extend(item for item in conflicts if item.startswith(GAS_PREFIX))
        if "heat_source_devices" in changes:
            touched.extend(item for item in conflicts if item.startswith(HEAT_PREFIX))
        return touched

    def snapshot(self) -> dict[str, Any]:
        return {
            "enabled": self.enabled,
            "peer": PEER_DOMAIN,
            "protocol_version": SYNC_PROTOCOL_VERSION,
            "pending": len(self.store.unacked),
            "blocks": self.store.snapshot(),
        }

    async def async_set_enabled(self, enabled: bool) -> dict[str, Any]:
        self.enabled = enabled
        if enabled:
            settings = self.hass.data["thermalaccountant"]["store"].get_settings()
            self.sync_local_changes(settings)
        self._persist()
        await self.async_flush()
        if enabled:
            await self.async_exchange()
            await self.async_apply_remote_to_settings()
        return self.snapshot()
