"""Pure operation based synchronization for shared configuration blocks.

Two integrations keep independent durable copies. Either may edit. Each edit
is an immutable operation carrying causal clocks. Concurrent edits of the same
atomic block become a conflict instead of a silent last-write-wins merge.
Independent blocks never conflict.
"""

from __future__ import annotations

import time
import uuid
from dataclasses import dataclass, field
from typing import Any

SYNC_PROTOCOL_VERSION = 1


def _merge_clock(first: dict[str, int], second: dict[str, int]) -> dict[str, int]:
    return {key: max(first.get(key, 0), second.get(key, 0)) for key in set(first) | set(second)}


def dominates(first: dict[str, int], second: dict[str, int]) -> bool:
    """True when ``first`` has seen every operation counted by ``second``."""
    return all(first.get(key, 0) >= value for key, value in second.items())


@dataclass(frozen=True)
class SyncOperation:
    id: str
    origin: str
    seq: int
    block_id: str
    base: dict[str, int]
    vector: dict[str, int]
    value: Any
    deleted: bool = False
    created_at: float = 0.0

    @classmethod
    def from_dict(cls, raw: Any) -> SyncOperation | None:
        if not isinstance(raw, dict):
            return None
        try:
            op_id = str(raw["id"])
            origin = str(raw["origin"])
            seq = int(raw["seq"])
            block_id = str(raw["block_id"])
            base = {str(k): int(v) for k, v in dict(raw.get("base") or {}).items()}
            vector = {str(k): int(v) for k, v in dict(raw.get("vector") or {}).items()}
        except (KeyError, TypeError, ValueError):
            return None
        if not op_id or not origin or not block_id or seq <= 0:
            return None
        return cls(
            id=op_id,
            origin=origin,
            seq=seq,
            block_id=block_id,
            base=base,
            vector=vector,
            value=raw.get("value"),
            deleted=bool(raw.get("deleted", False)),
            created_at=float(raw.get("created_at") or 0.0),
        )

    def to_dict(self) -> dict[str, Any]:
        return {
            "id": self.id,
            "origin": self.origin,
            "seq": self.seq,
            "block_id": self.block_id,
            "base": self.base,
            "vector": self.vector,
            "value": self.value,
            "deleted": self.deleted,
            "created_at": self.created_at,
        }


@dataclass
class SyncConflict:
    block_id: str
    operations: list[SyncOperation] = field(default_factory=list)
    local_value: Any = None

    def to_dict(self) -> dict[str, Any]:
        return {
            "block_id": self.block_id,
            "local_value": self.local_value,
            "operations": [op.to_dict() for op in self.operations],
        }


@dataclass
class SyncBlock:
    block_id: str
    value: Any = None
    deleted: bool = True
    clock: dict[str, int] = field(default_factory=dict)
    conflict: SyncConflict | None = None

    def to_dict(self) -> dict[str, Any]:
        return {
            "block_id": self.block_id,
            "value": self.value,
            "deleted": self.deleted,
            "clock": self.clock,
            "conflict": self.conflict.to_dict() if self.conflict else None,
        }


class SyncStore:
    """Durable state for one integration's copy of linked blocks."""

    def __init__(self, origin: str | None = None) -> None:
        self.origin = origin or str(uuid.uuid4())
        self.local_seq = 0
        self.blocks: dict[str, SyncBlock] = {}
        self.operations: dict[str, SyncOperation] = {}
        self.unacked: set[str] = set()

    # ---------------------------------------------------------------- editing

    def _next(self, block: SyncBlock | None) -> tuple[dict[str, int], dict[str, int]]:
        self.local_seq += 1
        base = dict(block.clock if block else {})
        vector = dict(base)
        vector[self.origin] = self.local_seq
        return base, vector

    def _record(self, op: SyncOperation, *, from_peer: bool) -> None:
        self.operations[op.id] = op
        if not from_peer:
            self.unacked.add(op.id)
        self.blocks[op.block_id] = SyncBlock(
            block_id=op.block_id,
            value=op.value,
            deleted=op.deleted,
            clock=dict(op.vector),
        )

    def set(self, block_id: str, value: Any, *, deleted: bool = False) -> SyncOperation:
        current = self.blocks.get(block_id)
        if current is not None and current.conflict is not None:
            raise ValueError("block has an unresolved conflict")
        base, vector = self._next(current)
        op = SyncOperation(
            id=str(uuid.uuid4()),
            origin=self.origin,
            seq=self.local_seq,
            block_id=block_id,
            base=base,
            vector=vector,
            value=value,
            deleted=deleted,
            created_at=time.time(),
        )
        self._record(op, from_peer=False)
        return op

    def resolve(self, block_id: str, value: Any) -> SyncOperation:
        current = self.blocks.get(block_id)
        if current is None or current.conflict is None:
            raise ValueError("block has no conflict")
        merged = dict(current.clock)
        for op in current.conflict.operations:
            merged = _merge_clock(merged, op.vector)
        self.local_seq += 1
        base = dict(merged)
        vector = dict(base)
        vector[self.origin] = self.local_seq
        op = SyncOperation(
            id=str(uuid.uuid4()),
            origin=self.origin,
            seq=self.local_seq,
            block_id=block_id,
            base=base,
            vector=vector,
            value=value,
            deleted=False,
            created_at=time.time(),
        )
        self.operations[op.id] = op
        self.unacked.add(op.id)
        self.blocks[block_id] = SyncBlock(block_id=block_id, value=value, deleted=False, clock=vector)
        return op

    # ------------------------------------------------------------ replication

    def apply(self, incoming: SyncOperation, *, from_peer: bool = True) -> str:
        """Apply one operation. Returns applied, duplicate, superseded or conflict."""
        if incoming.id in self.operations:
            return "duplicate"
        self.operations[incoming.id] = incoming
        current = self.blocks.get(incoming.block_id)
        if current is None:
            self._record(incoming, from_peer=from_peer)
            return "applied"
        if current.conflict is not None:
            if dominates(incoming.vector, current.clock):
                self._record(incoming, from_peer=from_peer)
                return "applied"
            if dominates(current.clock, incoming.vector):
                return "superseded"
            # A second concurrent operation joins the same resolution. A causal
            # operation cannot arrive while the block is locked unless it was
            # sent before the conflict became known, so keeping it in the
            # conflict list is safe and lossless.
            current.conflict.operations.append(incoming)
            current.clock = _merge_clock(current.clock, incoming.vector)
            if not from_peer:
                self.unacked.add(incoming.id)
            return "conflict"
        if dominates(current.clock, incoming.vector):
            return "superseded"
        if dominates(incoming.vector, current.clock):
            self._record(incoming, from_peer=from_peer)
            return "applied"
        if current.deleted == incoming.deleted and current.value == incoming.value:
            # Same content from two writers is not a user-visible conflict.
            current.clock = _merge_clock(current.clock, incoming.vector)
            return "merged"
        current.conflict = SyncConflict(
            block_id=incoming.block_id,
            operations=[incoming],
            local_value=current.value,
        )
        current.clock = _merge_clock(current.clock, incoming.vector)
        if not from_peer:
            self.unacked.add(incoming.id)
        return "conflict"

    def outbox(self) -> list[dict[str, Any]]:
        return [
            self.operations[op_id].to_dict()
            for op_id in sorted(self.unacked, key=lambda item: (self.operations[item].seq, item))
            if op_id in self.operations
        ]

    def exchange(self, incoming_ops: list[Any], incoming_acks: list[str] | None = None) -> dict[str, Any]:
        """Receive peer operations and return our unacknowledged operations."""
        accepted: list[str] = []
        for raw in incoming_ops:
            op = SyncOperation.from_dict(raw)
            if op is None:
                continue
            self.apply(op, from_peer=True)
            accepted.append(op.id)
        for op_id in incoming_acks or []:
            self.unacked.discard(str(op_id))
        return {
            "protocol_version": SYNC_PROTOCOL_VERSION,
            "origin": self.origin,
            "operations": self.outbox(),
            "acks": accepted,
        }

    def acknowledge(self, op_ids: list[str]) -> None:
        for op_id in op_ids:
            self.unacked.discard(str(op_id))

    # ------------------------------------------------------------ persistence

    def to_dict(self) -> dict[str, Any]:
        return {
            "version": SYNC_PROTOCOL_VERSION,
            "origin": self.origin,
            "local_seq": self.local_seq,
            "blocks": {key: block.to_dict() for key, block in self.blocks.items()},
            "operations": {key: op.to_dict() for key, op in self.operations.items()},
            "unacked": sorted(self.unacked),
        }

    @classmethod
    def from_dict(cls, raw: Any) -> SyncStore:
        store = cls()
        if not isinstance(raw, dict) or raw.get("version") != SYNC_PROTOCOL_VERSION:
            return store
        store.origin = str(raw.get("origin") or store.origin)
        store.local_seq = int(raw.get("local_seq") or 0)
        for op_id, op_raw in dict(raw.get("operations") or {}).items():
            op = SyncOperation.from_dict(op_raw)
            if op is not None:
                store.operations[str(op_id)] = op
        for block_id, block_raw in dict(raw.get("blocks") or {}).items():
            if not isinstance(block_raw, dict):
                continue
            conflict = None
            conflict_raw = block_raw.get("conflict")
            if isinstance(conflict_raw, dict):
                conflict = SyncConflict(
                    block_id=str(block_id),
                    local_value=conflict_raw.get("local_value"),
                    operations=[
                        op
                        for item in conflict_raw.get("operations") or []
                        if (op := SyncOperation.from_dict(item)) is not None
                    ],
                )
            store.blocks[str(block_id)] = SyncBlock(
                block_id=str(block_id),
                value=block_raw.get("value"),
                deleted=bool(block_raw.get("deleted", True)),
                clock={str(k): int(v) for k, v in dict(block_raw.get("clock") or {}).items()},
                conflict=conflict,
            )
        store.unacked = {str(item) for item in raw.get("unacked") or []}
        return store

    def snapshot(self) -> list[dict[str, Any]]:
        return [
            {
                "block_id": block.block_id,
                "value": block.value,
                "deleted": block.deleted,
                "pending": any(self.operations[item].block_id == block.block_id for item in self.unacked),
                "conflict": block.conflict.to_dict() if block.conflict else None,
            }
            for block in sorted(self.blocks.values(), key=lambda item: item.block_id)
        ]
