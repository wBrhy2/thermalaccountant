# PR-05c body

**Pre-release PR (fork):** base `feat/tou-05b-rule-rows` → head `feat/tou-05c-consent-settings`
https://github.com/wBrhy2/roommind/compare/feat/tou-05b-rule-rows...feat/tou-05c-consent-settings?expand=1
Title: `feat: consent band, swing and gap settings (global + per-room)`

Fork pre-release **2.0.5-beta.3**. The last piece of the 05 split: the
store-layer limits `TouManager.make_adjuster` already consumes become
configurable on both levels. No engine changes — participation, windows
and the weakest-first chain behave exactly as shipped in 04b/05a/05b.

## What

**Settings → Energy price — "Fine-tune (optional)" disclosure:**
- Consent band per side: heating never-below / never-above, cooling
  never-below / never-above — edited in the household unit, stored in °C,
  bounded by the ws schema ranges (5–35 / 5–40 °C equivalents).
- Max deviation (swing) as a Δ, and the min price gap as a plain ×-ratio.
- The price-weighted planning toggle (the RHC's energy-cost term).
All seven keys were already accepted by `settings/save` and read by the
engine (since PR-04b) — this section is their first way in from the UI.

**Room card → Energy price dialog — while the store switch is on:**
- One sentence naming the limits actually in force for this room:
  "Swing up to X around the schedule; targets stay inside …; storing
  starts when a period costs at least ×Y…" — the toggle is never a magic
  box, and the numbers are the ones the adjuster will use (overrides
  resolved per key, in display units).
- Six optional per-room overrides. A blank field means inherit the global
  value — clearing a field stores null, mirroring
  `room.get(...) else settings.get(...) else DEFAULT_TOU_*` server-side.
  Overrides ride the ROOM_FIELDS sync + the regular diff-save.

**Payload:** `rooms/list` gains a `tou_limits` view — the six effective
global values resolved with the `const.py` DEFAULT_TOU_* fallbacks — so
cards show what "inherit" currently means without a second round-trip
(same pattern as the `tou_enabled` / `tou_rules` views).

**Shared logic:** `utils/tou-limits.ts` — `effectiveLimits(global, room)`
(each override wins per key; only real numbers count — a `swing: 0` is a
deliberate "never deviate", not a blank) and `DEFAULT_TOU_LIMITS`
mirroring `const.py`, used as the pre-payload fallback in the panel and
the price dialog. Pure module, 4 vitest cases.

## Deviations from the fork source (documented, deliberate)

- `tou.limits_note` takes a `{unit}` parameter instead of the fork's
  hardcoded `°C` — the sentence is honest in °F households (the fork
  would print converted numbers labelled °C). Ported across all four
  locales.
- The fork's fine-tune toggle for price weighting used `rs-toggle-row`;
  upstream convention `rs-list-row switch` + hint is used instead.
- Per-room override fields emit through a single named
  `tou-limit-changed {key, value}` event (upstream's named-event
  convention in this dialog) instead of the fork's generic
  `setting-changed` keys.

## Commits

- ef756170 `feat: consent band, swing and gap settings (global + per-room)`

## Test evidence

- `pytest tests/` — **3855 passed** (3854 baseline + the new ws
  round-trip). `test_list_rooms_empty` guards the new payload key with
  its const.py defaults; `test_list_rooms_tou_limits_view` saves two
  globals via `settings/save` and proves the view reflects them while
  untouched keys keep defaults. The existing room-field round-trip
  (`tou_heat_min: 16.0, tou_swing: 4.0, tou_store_gap: None` →
  persisted with null preserved) already covers the per-room wire shape.
- Frontend: `tsc && vite build` 0 errors; `eslint` 0 errors (2
  pre-existing warnings); `prettier --check src` clean; `vitest` **48
  passed** (44 baseline + 4 new `tou-limits` cases: inherit-all,
  per-key override, zero-is-real, no-input-mutation).
- Strings: 22 `tou.*` keys ported from the fork across en/de/fr/it.

## Notes for the reviewer

- Backend diff is the payload view only — zero behaviour change for
  anyone who never opens the fine-tune section or touches a room field
  (the defaults in the view equal the defaults `make_adjuster` applies).
- The consent band's *safety* priority is unchanged: overrides never
  shaved, mold beats heating relaxation, vacation never stores, off
  stays off (04b tests still pin that).
- This completes the 05 series: 05a engine + library API, 05b card rule
  rows, 05c consent UI. Remaining in the TOU plan are the bigger
  follow-ups (06 comfort/eco named targets polish, 07 extra tiers).
