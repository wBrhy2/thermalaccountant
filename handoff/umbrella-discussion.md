# Paste-ready umbrella discussion — snazzybean/roommind

- **Where:** https://github.com/snazzybean/roommind/discussions/new?category=feature-requests
- **Category:** Feature Requests
- **Title:** Time-of-Use: tariff-aware pre-conditioning, tariff rules, sensor-driven energy tiers
- Everything below the rule is the body. Redacted for public posting: no local
  workspace paths, no owner-instance/deploy details, no private tooling notes.

---

We run a fork that grew a full time-of-use layer over RoomMind and would like to
upstream it as a stack of small PRs, **on top of 2.0**. The fork branch
(`60afcf2` base) sat under your schedule/analytics rework long enough that a
plain merge is impossible — and we don't want one: your schedule system stays
the base, the TOU suite arrives as opt-in additions ported *onto* it.

What it adds (all default-off, zero behaviour change when disabled):

- a **tariff timeline** built each cycle from whatever the provider gives:
  price sensor + thresholds, period-name sensor (with word recognition and user
  aliases), calendars, manual rate windows, and any combination of next-change
  timestamp / next-price / next-period-name sensors for the future view;
- a **store layer** per room: consent band, max deviation, and a price gap that
  must justify moving at all — pre-charge sized so a coasting room lands on its
  floor as the expensive window ends;
- **price-weighted RHC** (cheap periods pull work in, expensive push it out);
- a shared **tariff-rule library**: rows anchored on `(period · starts/ends)`,
  with `Override / ±delta / Reach N °C by time` (decay-derived from the learned
  model) and comfort/eco as named targets;
- sensor-driven **energy tiers**: a generator, solar production, or export
  credit become first-class tariff periods with their own price — including 0
  and negative — overriding the grid tier while their sensor holds.

The reference implementation (working, fully tested, 33 commits) lives at
`wBrhy2/roommind`, branch `feature/tou-preconditioning`, tagged
`tou-legacy-beta23`. Every PR here is a re-application of known-good logic onto
your 2.0 structure — not exploratory development. The port stack is the
checklist at the bottom of this post; every PR links back here.

## Ground rules

- **Upstream owns the schedule.** Our fork-side schedule editor is withdrawn;
  your Schedules tab wins outright. TOU plugs in as one step *after* your full
  schedule resolution — your priority chain keeps its pillars.
- **Electricity Price becomes Time-of-Use, staged — and main never has two
  tariff brains.** The TOU suite is the full version of what Electricity Price
  attempts (sources, future curve, price-shaped targets); our end-state
  proposal is replacement, kept honest in two steps: first a parity PR ports
  the base feature's remaining input capabilities into the engine (forecast
  attributes, threshold-free relative classification, hysteresis, event
  sources), then a single PR delivers the store layer **and** the purge +
  settings migration + takeover, with the combined section surfacing as
  "**Energy price**" in the same slot. Every consumer (`price_level`,
  per-room follow-price, heat-source price choice, analytics) keeps working,
  fed by the timeline. If the maintainer prefers additive-with-retirement-later
  instead, the same PRs land in the same order minus the final purge.
- **Default-off.** With `tou_enabled` unset, behaviour is byte-identical to
  main — enforced by a golden comparison in every PR's tests.
- **Small, independent PRs**, each rebased on `main`, no drive-by refactors.
- **Field-tested stages.** Each PR runs as a pre-release branch on our fork
  with a PR-numbered version (`2.0.<NN>-beta.x`) against a live Ontario TOU
  utility (Hydro One + four tariff calendar entities) before and during review.

## Behavioural invariants (kept by the ported tests in every PR)

1. TOU disabled ⇒ byte-identical behaviour vs upstream.
2. Declarative re-resolution every 30 s cycle: settings edits, restarts, and
   provider changes self-heal; device tampering is re-asserted.
3. Manual override / boost never shaved; vacation never boosted; "off" stays
   off; a blank rule side never commands the opposite mode.
4. Stale prices: 1-hour grace for rate-classified tiers; dictionary/rate sensor
   fall back to last-known values marked stale.
5. Unknown/unparseable sources degrade to "TOU off" shape + explicit hints —
   never guessed tiers.
6. Sign conventions (energy-tier direction) are user-chosen, never inferred.
7. Shared rules propagate to every binder; renames fork; prune on last reference.
8. Named targets resolve at apply time (retune comfort ⇒ rule moves next cycle).
9. An energy-tier override keeps the grid tariff fully tracked underneath.

## Glossary (the TOU domain in one paragraph each)

- **tier** — a price period the room optimizes against: `peak`, `mid`, `off`,
  `ultra_low`, plus user-defined *energy tiers*.
- **tariff source** — how the current tier is sensed: a cost sensor +
  thresholds, a period-name sensor (provider wording mapped by recognition and
  user aliases), calendar entities, boolean flags, or an auto cascade.
- **timeline** — a per-cycle `[start, end, tier]` model of the next 16 h;
  everything (shaping, rules, sensors, dictionary) reads it.
- **future view** — the next boundary: timestamp / price / next-period-name
  sensors, all optional, never guessed past their evidence.
- **store layer** — per-room consent: relax targets across expensive stretches
  (pre-charge), coast through them, bounded by a consent band, a max deviation
  (swing) and a price ratio that must justify the move (gap).
- **tariff rule** — a row anchored on a tier boundary: `(tier · starts/ends) →
  (set/raise/lower/arrive) (heat) (cool) (hold-until)`, authored once in a
  shared library, referenced per room. `arrive` back-casts, from the learned
  heat-loss model, the temperature a coasting room needs *now* to be at target
  *by* the boundary.
- **energy tier** — a user-defined first-class tariff state driven by a sensor
  condition (generator running, solar above threshold, export credit),
  overriding the grid tier while holding.
- **dictionary / price history** — the settings panel's live view of "tiers as
  your source feeds them" (prices, provenance, provider vocabulary, alias
  assignment), backed by a rolling 14-day per-tier history so outages and
  restarts aren't blinding.

## The stack

| PR | Branch | What | Evidence |
|---|---|---|---|
| 01 | `feat/tou-01-timeline-core` | tariff awareness engine: timeline + all source types + snapshot (`coordinator.data["tou"]`, rooms/list). No UI. | ported fork manager cases (period/flags/rate/calendars/windows/lookahead/next-view) |
| 02 | `feat/tou-02-tariff-sensors` | `sensor.roommind_energy_rate/period/next_change`, lazy creation when TOU is on | ported sensor cases |
| 03 | `feat/tou-03-dictionary` | price-history persistence, tier_info dictionary data (provenance, vocabulary, hints), stale grace window — backend only, no UI | ported dictionary/history cases + ws round-trips |
| 04a | `feat/tou-04a-forecast-source` | parity sources: forecast-attribute/event parsing into the timeline + relative (threshold-free) classification with hysteresis — ported from `PriceManager` | price-manager cases re-homed |
| 04b | `feat/tou-04b-energy-price` | store layer (pre-charge/coasting/consent band) + price-weighted RHC + the Electricity-price takeover: purge, one-shot migration, "Energy price" settings section (sources + dictionary), room energy box gated by the global switch | store tests + parity proof before deletion; golden comparison with TOU off |
| 05a | `feat/tou-05a-rule-library` | shared rule library: upsert/propagate/fork/merge/prune, window compilation incl. in-progress anchor | ported rule tests |
| 05b | `feat/tou-05b-rule-rows` | rule rows on the room card (built against your `room-detail/` layout) | payload round-trips vs ws schema |
| 05c | `feat/tou-05c-consent-settings` | fine-tune section: global band/swing/gap + per-room overrides | ws round-trips |
| 06 | `feat/tou-06-named-targets` | tariff-rule sides + raw records: absolute targets, ±delta shift actions, or the room's *existing* Comfort/Eco targets (blank = skip that mode) — no new named temperatures are introduced anywhere; your block value editor stays as-is | named-value tests + ws round-trips |
| 07 | `feat/tou-07-energy-tiers` | sensor-driven energy tiers + price-derived RHC multipliers | ported tier tests; live Hydro One fixtures |
| 08 | `feat/tou-08-energy-tiers-ui` | energy-tier editor in Settings | ws round-trips |
| 12 | `feat/tou-12-tou-guide` | user-facing TOU guide | fresh against your docs style |
| 11 | `feat/tou-11-version-fence` | one test: `const.VERSION` vs `manifest.json` — fences the restart-repair-loop class of bug | test-only |

Ordering: 01 → 02 → 03 → 04a → 04b → 05a/b/c → 06 → 07 → 08 → 12 → 11.
(Planned fr/it locale stage dissolved: the base already ships complete
French/Italian and every stage carried all four locales.) Room-card TOU UI
(04b onward) renders only when the feature is globally enabled. We'll open
each PR with CI green (`dev/check`) and keep branches rebased.

## Decisions we'd like your steer on (defaults if silent)

- **D1 — Electricity Price vs TOU:** staged **replacement** (see Ground
  rules): parity PR first, then purge + migration + takeover as "Energy
  price"; consumers re-aimed at the TOU-fed signal. Default if silent: same
  plan — nothing before the parity PR deletes anything.
- **D2 — Schedule ownership:** yours; our fork-side editor is withdrawn.
- **D3 — Priority-chain seam:** TOU applies as one step after your schedule
  resolution; air-quality/mold deltas keep applying last; override/vacation
  pillars preserved.
- **D4 — Entity conventions:** follow your 2.0 entity wave; PR-02 prefers
  minimal entity additions — we'll take your guidance on attributes vs sensors.
- **D6 — In-progress anchor** (rules fire while their period is already
  running): small independent fix; we can split it into its own PR.

## Data model (all keys additive; old and new coexist safely)

- Global settings: `tou_enabled, tou_tier_source, tou_lookahead, tou_rate_entity,
  tou_period_entity, tou_next_change_entity, tou_next_rate_entity,
  tou_next_period_entity, tou_next_change_tier, tou_calendar_entities,
  tou_rate_windows, tou_flag_entities, tou_price_weighting, tou_peak_threshold,
  tou_mid_threshold, tou_ultra_threshold, tou_heat_min/max, tou_cool_min/max,
  tou_swing, tou_store_gap, tou_period_aliases, tou_coast_max_minutes,
  tou_schedules (advanced), tou_rules, tou_price_history, tou_extra_tiers`.
- Per-room: `tou_store_enabled, tou_schedule_enabled, tou_overrides,
  tou_heat_min/max, tou_cool_min/max, tou_swing, tou_store_gap` (blank = inherit).
- Payloads: `tou` snapshot + `tou_tier_info` dictionary in rooms/list; settings
  save schema per key with handler-side validation where user-created ids are
  involved.

## Not in scope

House/floor scoping of schedules and a TOU overlay on your analytics backtest —
possible follow-ups, but they must be designed on your models, not ported. And
the fork's schedule-editor experiment is withdrawn outright.

## Checklist

- [ ] PR-01 timeline core — `feat/tou-01-timeline-core`
- [ ] PR-02 tariff sensors — `feat/tou-02-tariff-sensors`
- [ ] PR-03 dictionary + history — `feat/tou-03-dictionary`
- [ ] PR-04a parity sources — `feat/tou-04a-forecast-source`
- [ ] PR-04b store layer + Energy-price takeover — `feat/tou-04b-energy-price`
- [ ] PR-05a rule library — `feat/tou-05a-rule-library`
- [ ] PR-05b card rows UI — `feat/tou-05b-rule-rows`
- [ ] PR-05c fine-tune settings — `feat/tou-05c-consent-settings`
- [ ] PR-06 named targets — `feat/tou-06-named-targets`
- [ ] PR-07 energy tiers — `feat/tou-07-energy-tiers`
- [ ] PR-08 tier editor UI — `feat/tou-08-energy-tiers-ui`
- [ ] PR-12 docs — `feat/tou-12-tou-guide`
- [ ] PR-11 version fence — `feat/tou-11-version-fence`
