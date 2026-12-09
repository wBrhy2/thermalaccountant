# PR-07 body

**Pre-release PR (fork):** base `feat/tou-06-named-targets` → head `feat/tou-07-energy-tiers`
https://github.com/wBrhy2/roommind/compare/feat/tou-06-named-targets...feat/tou-07-energy-tiers?expand=1
Title: `feat: sensor-driven energy tiers (generator, solar, export credit)`

Fork pre-release **2.0.7-beta.1**. Backend only (PR-08 owns the settings
panel + dictionary UI). With the registry empty — every install that does
not define extra tiers — behavior is byte-identical to PR-06.

## What

On-site energy sources the grid tariff cannot describe become first-class
tariff states: a generator burning gas, solar production, an export credit
window. They are **sensor-driven** — no calendar, no schedule; a tier simply
*is* active while its sensor evidence holds, and while active it overrides
the grid tier for the cycle: state, price, and rule anchoring.

**Registry** (`settings["tou_extra_tiers"]`, list order = priority):

```
{id, name, entity_id, kind: binary_on|numeric_above|numeric_below|state,
 threshold, states[], for_seconds, cost, unit, enabled}
```

- **Activation**: binary reads `on|true|1`; numeric compares against the
  entry's threshold **in an explicit direction** (`numeric_above` /
  `numeric_below` — provider meter sign conventions differ, never
  auto-flip); `state` matches a set of lower-cased states. `for_seconds`
  debounces ON transitions (a relay chattering at a price boundary or an
  inverter hovering at standby must not strobe the tariff — and must not
  anchor phantom rule windows); OFF is instant: stop generating means stop.
- **Grid underneath**: while an extra tier holds, the grid tier and rate
  keep being tracked and reported (`snapshot.grid_tier`/`grid_rate`, and
  the grid price history keeps recording). A dropped generator flag
  resumes exactly where the grid tariff left off. An extra tier without a
  cost is state without economics: the grid rate stays the effective price.
- **Economics**: `tou_price_multiplier(tier, settings)` becomes reference-
  based — every tier, grid or extra, is weighted by cost ÷ reference,
  `clamp(_, 0.05, 8.0)`, reference = cheapest known grid price (persisted
  history first, bound cutoffs second). Gas at three times the cheap rate
  behaves like a very expensive period; free solar and feed-in credit land
  on the floor (never inverted, never a reward the optimizer can chase);
  an unpriced extra is neutral 1.0. The store-layer series builders and
  the RHC energy term already passed `settings` through (PR-04b), so they
  pick this up with zero further changes.
- **Rules**: a tariff rule may anchor on an extra tier id
  (`"Generator · starts"`). Validation threads the live registry into
  `_tou_rule_def_error` at both call sites; a single save that writes the
  registry *and* rules anchoring on it validates against the incoming
  list.
- **Dictionary**: `tier_info` gains a priced, labelled row per extra tier
  (its sensor is its vocabulary; "current" means it holds right now), and
  rooms/list ships the registry alongside the limits view.

## Deviations from the fork source (documented)

- The fork's `_renderExtraTiers` settings UI and `rs-tou-section` energy
  tier dropdown are **not** in this PR — the plan assigns UI to PR-08;
  07 is the backend stage exactly as scoped.
- Fork tests for `schedules_lib` / base schedules / merged user blocks
  (withdrawn features) were not ported; only the four named tests.
- `_observed_grid_price` / `grid_reference_price` / `tier_entry` are
  private-by-convention in the fork's const; names kept for parity.

## Commits

- 333146a2 `feat: sensor-driven energy tiers (generator, solar, export credit)`
- 548c72aa `refactor: named sides read the v2 split fields only` (owner decision: the TOU
  suite never shipped on the v1 single-temp fields, so named-target resolution
  carries no `comfort_temp`/`eco_temp` compatibility — `make_adjuster`'s
  comfort/eco capture and the card's `_roomTarget` read the split fields only.
  Upstream's own v1 API surface (store-synced aliases, the rooms/save
  `*_temp` fields) is untouched. Version 2.0.7-beta.2; gates re-run green:
  3866 / 48 vitest / tsc / eslint / prettier / ruff / mypy.)

## Test evidence

- Manager suite (fork ports verbatim): override-the-grid + grid-underneath
  + dictionary row + flag-drop resume; activation shapes (state lists =
  "Generac wording", numeric watts) + `for_seconds` debounce ON-smoothed/
  OFF-instant + list-order priority; rules anchoring on a holding extra
  tier (eco heat inside the generator window); multipliers against the
  reference (gas ≈ 3×, solar/credit on the floor, unpriced neutral).
- ws registry round-trip: valid save persists ids + anchor rules;
  reserved grid ids rejected; state-kind incoherence rejected; rule
  anchored on an unregistered tier rejected.
- `pytest tests/` — **3866 passed** (3861 baseline + 4 manager + 1 ws;
  empty-payload guard extended with the new registry view).
- ruff check / ruff format / mypy (53 files) clean. Frontend untouched.

## Acceptance / live parity (owner step)

Invariant 5 (grid underneath resumes), 6 (debounce ON / instant OFF) and 9
(floor for free/credit, neutral when unpriced) are pinned by the ported
tests. The plan's remaining acceptance criterion is the **live-instance
parity check against the Hydro One fixtures** — a template sensor can
emulate a generator flag: define one extra tier on a running HA and verify
the pill/sensors flip while the grid reading persists underneath. That runs
on your instance with `./deploy.sh` (branch tip `548c72aa`), not here.
