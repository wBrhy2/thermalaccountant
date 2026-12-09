# PR-12 body

**Pre-release PR (fork):** base `feat/tou-08-energy-tiers-ui` → head `feat/tou-12-tou-guide`
https://github.com/wBrhy2/roommind/compare/feat/tou-08-energy-tiers-ui...feat/tou-12-tou-guide?expand=1
Title: `docs: time-of-use guide`

Fork pre-release **2.0.12-beta.1**. Docs-only stage: the complete English
guide for the Time-of-Use suite, written fresh against the shipped v2
behavior. The fork's `docs/tou-preconditioning.md` served as a *content
reference*, not a file to restore — every claim was re-verified against
this codebase.

## What

**`docs/tou-preconditioning.md`** (new) — the end-user guide covering:

- **Tariff sources**: cost sensor + thresholds, period sensor (word
  recognition incl. Hydro One `ulo_*` states), period flags; the
  "bind everything, select one" model; unknown-tier behavior (shape
  nothing, never guess).
- **Future view**: calendars (recommended, incl. Local Calendar), manual
  tariff windows (midnight wrap), next-change rate sensor (timestamp +
  price + optional next-period *name* slot), next-change sensor + "Tier
  after the next change", no future view.
- **The live dictionary**: prices by kind (observed / window / threshold /
  cutoff / last-known), unmapped-string assignment, pull-not-recall,
  the one-hour stale-classification grace, persisted per-tier price
  history.
- **Room participation**: "Charge cheap, coast expensive" (store) and the
  per-room schedule enable; consent band, swing, min price gap with the
  shipped defaults (comfort 21, swing 3, band 17–28 → relax 18 / store
  24); priority invariants (override, vacation, mold, windows).
- **Price-weighted planning** (RHC energy-term weighting, toggle in
  Fine-tune).
- **Tariff rules**: full grammar walk-through, in-progress anchor
  semantics ("Peak · starts" fires while peak holds), shared rules
  (propagate / fork-on-rename / merge invariant / adopt / prune on last
  reference), the `Reach target temperature by time` action with its
  decay formula and best-effort top-ups, and the API-only `tou_schedules`
  record format (lead windows, until-a-tier with max-hold, guard, named
  values).
- **Energy tiers** (S6): activation kinds with the direction-honest
  wording, sustained-for debounce, cost semantics (0 / negative / blank),
  priority, grid-underneath, and a common-bindings table (Generac status
  states, EcoFlow/Bluetti watts, signed-grid Victron/Fronius export,
  Shelly clamp, ripple relays) — with an explicit "check your meter's
  sign convention" note.
- **Reading it back**: the three `sensor.roommind_energy_*` entities
  (lazy-created while TOU is enabled), dashboard pill, analytics price
  line, diagnostics timeline.
- **Refresh semantics**: the tariff rides the declarative control cycle
  (~30 s reads, timeline rebuilt each cycle); IR-family devices get the
  last command re-asserted ~every 30 minutes; nothing in the TOU path
  changes overall command frequency.
- **Two worked Hydro One ULO examples**: with Local Calendar bindings, and
  sensors-only via the next-change-rate + next-period-name slots.

**README.md**:
- the stale **"Electricity Price"** bullet (a base feature superseded in
  PR-04b) is replaced by a **Time-of-Use** bullet describing the shipped
  feature;
- How It Works gains a second doc-reference line next to the Control and
  Device Guide;
- the Entities Created table gains the three TOU sensors.

## Deliberate omissions vs the fork doc

- **Base schedules section** — withdrawn feature space (upstream's
  Schedules tab owns it).
- **Coast-rules history** ("removed in 1.9.0-beta.8") — fork-internal
  beta history that means nothing upstream.
- **Per-row preview badges** ("next 07:00 → 09:00") — the `tou/preview`
  command shipped, the badge UI was deliberately deferred; the guide only
  describes what exists.
- Navigation paths use the shipped names (`Settings -> Energy price`,
  "Charge cheap, coast expensive", "Tiers as your source feeds them").

## Commits

- 7de201fb `docs: time-of-use guide`

## Test evidence

- Docs-only; `pytest tests/` re-verified still **3866 passed**, ruff /
  format / mypy clean, const ↔ manifest version consistent
  (2.0.12-beta.1).
- Every label, default, constant and sensor name cited in the guide was
  grep-verified against the codebase during authoring.

## Notes for the reviewer

- The guide is one page in upstream's existing `docs/` style (same tone
  and `->` path notation as `control-and-devices.md`), written for users
  not integrators; websocket payload details live in the code and the
  per-PR descriptions.
- The two Hydro One examples double as the PR-07 live-parity checklist:
  following example 1 on a real instance exercises the tier dictionary,
  store layer and rules end-to-end.
