# PR-04b body

**Pre-release PR (fork):** base `feat/tou-04a-forecast-source` → head `feat/tou-04b-energy-price`
https://github.com/wBrhy2/roommind/compare/feat/tou-04a-forecast-source...feat/tou-04b-energy-price?expand=1
Title: `feat: TOU store layer; electricity price becomes Energy price`

> **Draft early upstream:** this PR carries the D3 priority-chain seam —
> maintainers should steer its placement before it matures out of draft.

## What

Two things that belong together (owner decision D1 — staged supersession):

1. **The store layer**: per-room energy arbitrage. A room that opts in
   (`tou_store_enabled`, with a consent band, a max swing, and a price-gap
   ratio that must justify any move) relaxes its target across future
   expensive tariff stretches and pre-charges cheap hours ahead of them, so
   the room drifts back onto its floor exactly when the expensive stretch
   ends — bounded by the learned thermal model where confident, and by
   nothing fancier where not. The RHC's energy term gains per-block tariff
   multipliers. Manual overrides are never shaved, vacation never spends,
   mold prevention outranks heating relaxation, and "off" stays off.
2. **The electricity price takeover**: the base Electricity Price feature is
   replaced, not duplicated. `PriceManager` is gone; its input capabilities
   landed first in PR-04a (forecast attributes, threshold-free relative
   classification, hysteresis, event-domain sources), and its consumers —
   the per-room price shift, heat-source price choice, the `price_level`
   attribute, the analytics line and the dashboard pill — now read a
   `PriceSignal`-compatible view of the tariff timeline. The settings page
   has one section, **"Energy price"** (the old feature's slot, the TOU
   panel inside it), the room price dialog gained the store opt-in (rendered
   only when the master switch is on), and a one-time repair notice explains
   the migration for installs that had a price source bound.

Part of the Time-of-Use stack; umbrella: <umbrella link TBD>.

## Defaults

With `tou_enabled` unset: byte-identical behaviour to main. The store layer
only runs for rooms that explicitly enable it, and the takeover preserves the
exact behaviour of the old price feature for installs that had `price_entity`
configured (one-shot migration to the tariff settings at load; nothing else
changes for them). No user of the old feature loses a capability — they gain
sources the old feature never had.

## How

- `managers/tou_manager.py`: `make_adjuster` (consent band/swing/gap store),
  `_store_runs` (merge expensive stretches with gap-ratio arbitration),
  `make_price_series_builder` (RHC per-block multipliers from the tier
  ladder), `price_signal()` (the `PriceSignal`-shaped view: tier→level map,
  `direction_at` from the future horizon — the no-forecast case keeps the
  base's "cheap charges" semantics).
- `coordinator.py`: the D3 seam — TOU shaping is composed one step after the
  full schedule resolution, under the mold-prevention delta and the
  climate-mode cap; presence is judged exactly like the resolver's pillar;
  `_tou_decay_params` gates pre-charge on model confidence.
- `control/rhc_optimizer|controller`: optional `price_series` on the energy
  term (flat when absent ⇒ byte-identical cost function).
- `utils/schedule_utils`: the horizon resolver composes `tou_adjust` on the
  schedule/presence result.
- Purge: `PriceManager`, `price_entity` (schema/save/payload; migrated to
  `tou_rate_entity` with a repair notice), `price_status`, the base price
  settings section + its strings/types. Frontend: the archived TOU panel
  (PR-03 prototype) moves into the price slot under "Energy price" (D7);
  room store switch gated by `tou_enabled` (D8); dashboard pill from the
  dictionary.

## Tests

Store-layer cases from the fork (relaxation, never-raise, run merge, quiet
cheap, pre-charge bounds/gates, cooling mirror, override pillar, mold
pillar) + participation gates; coordinator-cycle cases (peak setback through
the real chain, TOU-off untouched, opt-out respected, vacation, override
outranks setback); RHC price-series cases (flat-series byte-identity +
energy moved out of expensive blocks); resolver composition (TOU under mold
on top); ws round-trips (room save, `tou_enabled` gate flag). Full suite
**3821 passed**; ruff/mypy/format clean; frontend tsc/eslint/prettier +
vitest 40 green.

## Invariants kept

- 1 (as amended for this PR): installs that never enabled the old price
  feature and never enable TOU are byte-identical; installs that had
  `price_entity` are migrated, behaviour preserved.
- 2/3/4/5: declarative re-resolution every cycle, override/vacation/mold/
  off pillars, stale-price fallback, no guessed tiers.

## Version

`2.0.4-beta.3` (manifest + const.VERSION lockstep).

## Note for review

The global band/swing/gap sliders ship with this PR because the store layer
consumes them; per-room overrides of those limits remain PR-05c's job.

## Re-release note: beta.2 → beta.3 (2026-11-18)

Owner testing of the fork pre-releases found this stage's first commits
broken on a cold boot — fixed and re-released as 2.0.4-beta.3:

- **Store stash was conditional.** The one-time "energy price replaced"
  repair-issue block was inserted directly above the existing
  `hass.data[DOMAIN]["store"] = store` line; the stash silently slid inside
  its `if` branch, so an ordinary fresh boot (no migration flag) left the
  store unset and the coordinator's first refresh failed the config entry
  with `KeyError: 'store'`. The stash is now unconditionally the last line
  of store creation, as in the pre-takeover stages.
- **`ir.IssueSeverity.INFO` does not exist** in Home Assistant's repair
  registry (valid: CRITICAL/ERROR/WARNING), so even the migration path would
  have raised `AttributeError` on first boot. Now `WARNING`.
- **Regression guard:** new `tests/test_setup_lifecycle.py` boots the
  component's `async_setup_entry` on a cold `hass.data` with a mocked
  coordinator whose first refresh performs the real hard store read — the
  exact production failure mode. 3 cases: no-migration boot, migration-notice
  boot, second-entry store reuse. Previously every test seeded `hass.data`
  by hand; none exercised component setup ordering.
