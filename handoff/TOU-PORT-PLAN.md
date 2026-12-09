# HANDOFF — Porting the RoomMind TOU suite onto upstream 2.0 (granular PR plan)

> **Read this first.** This document is self-contained. You do not need any prior
> conversation, ticket, or tribal knowledge to execute it. It describes two
> codebases, why they diverged, exactly what must be ported, in what order, as
> independent pull requests, and how to verify each step. If you are a new agent
> picking up one PR: go to §12 "Per-PR recipe", find your PR, and follow its
> checklist end-to-end. §1–§8 give the shared context every PR assumes you know.
> §14 is the progress tracker — update it when you finish a PR.

> **Translation policy change (2026-12-01):** the requirement to provide
> translations is retired. de/fr/it locale files are deleted (frontend
> `src/locales/` and integration `translations/`); only English ships. New UI
> strings go into `frontend/src/locales/en.json` (and `strings.json` /
> `translations/en.json` when the backend needs them) — nothing else. Runtime
> fallback is English for every language. Where recipes below mention
> "locales × 4" or "en/de", read "en only".

---

## 1. The situation in one page

**RoomMind** is an MIT-licensed Home Assistant custom integration (HACS) that
controls per-room climate: it learns each room's thermal behaviour with an
Extended Kalman Filter, plans with model-predictive control (RHC), drives
TRVs/ACs/heat pumps, and ships a full custom sidebar panel.

There are two repositories involved:

| Repo | Role |
|---|---|
| `snazzybean/roommind` (**"upstream"**) | The original project, 437 stars, HACS default. `main` is at **2.0.0-beta.1** (a major schedule/analytics rework; last stable release v1.8.2, 2026-11-04). |
| `wBrhy2/roommind` (**"the fork"**) | A fork whose branch `feature/tou-preconditioning` (HEAD `00da6dc1`, version `1.9.0-beta.23`) built a large **Time-of-Use (TOU) energy suite** that upstream does not have. |

The two diverged at upstream commit **`60afcf2`** (2026-11-06; ≈ v1.8.2).
Since then:

* **the fork added 33 commits** — the entire TOU suite (tariff awareness, store
  layer, tariff rule library, in-app base schedules, sensor-driven "energy
  tiers", dictionary UI, price history…).
* **upstream added ~35 commits** — a better schedule system (Schedules tab,
  in-app block editor, cover schedules), air quality/ventilation (#267),
  analytics backtest, dashboard card, room climate entity + entity
  deprecations/repairs, "changes made on the device", and many fixes.

**Goal:** get the fork's TOU suite into upstream, as a sequence of small,
independently reviewable PRs, **on top of upstream's new 2.0 base**. The fork
is *not* merged. Upstream's schedule implementation wins outright (it is better
and is their focus); the fork's TOU engine wins outright (it is far more
advanced than upstream's simpler "Electricity Price" feature). Because the fork
already contains a complete, debugged, fully-tested implementation, every PR
here is a *re-application of known-good logic onto a different structure* — not
exploratory development. The fork branch is preserved as a permanent, browsable
reference tree (§3).

**Non-goals:** porting the fork's schedule *editor* UI (withdrawn; upstream's
Schedules tab owns that), version-number porting, tooling/port scripts, or any
deletion of upstream features.

---

## 2. Provenance facts (verified 2026-11-14)

| Item | Value |
|---|---|
| Upstream HEAD (main) | `bbba3f6` — docs commit; functional tip `40a8bb2` |
| Upstream version | `2.0.0-beta.1` (manifest bump at `dc17aef`, Nov 13) |
| Upstream latest stable release | `v1.8.2` (Nov 4; its fixes are already inside the fork point) |
| Fork working branch | `feature/tou-preconditioning` @ `00da6dc1` = `1.9.0-beta.23` |
| Merge-base (divergence) | `60afcf2` (dependabot bump, Nov 6) |
| Fork unique commits | 33 (`60afcf2..00da6dc1`) |
| Upstream-only commits since base | ~35 (`60afcf2..main`) |
| Remotes in `/mnt/workspace/roommind` | `origin = wBrhy2/roommind`, `upstream = snazzybean/roommind` |
| Reference tag to create | `tou-legacy-beta23` → `00da6dc1` |

Upstream layout landmarks (2.0.0-beta.1 main):

* Backend: `custom_components/roommind/{const,store,coordinator,websocket_api,sensor,binary_sensor,climate,repairs,deprecation,diagnostics}.py`, `managers/` (~14 managers; add `tou_manager.py` here), `control/rhc_controller.py`, `services/analytics_service.py`, `utils/`.
* Frontend: `frontend/src/components/{schedule/, room-detail/, settings/, dashboard/, analytics/, shared/}` plus root-level `rs-room-detail.ts`, `rs-settings.ts`, `rs-schedule-settings.ts`, `rs-analytics.ts`, … locales are **en only** (see the translation-policy note above).
* Upstream has a `repairs.py` + deprecation machinery (their 2.0 entity wave); the fork predates it.

**A live test oracle exists:** the owner's Home Assistant instance runs the fork
build (`1.9.0-beta.23`) with Hydro One (Ontario TOU utility) + four ULTOU
calendar entities and a fully configured TOU stack. This session's agents have
`homeassistant` MCP tools: `ha_call_service(ws_command=…)` with
`roommind/settings/get`, `roommind/rooms/list`, `roommind/tou/preview`,
`repairs/list_issues`, plus `ha_eval_template`. Use them to compare upstream
behaviour against the known-good fork behaviour when in doubt.

---

## 3. Workspace setup (⚠ DONE — executed 2026-11-14, do not re-run; verify with §3.1)

State created:

| Artifact | Location / value |
|---|---|
| Reference tag | `tou-legacy-beta23` → `00da6dc1` — **also on origin** (verified via ls-remote) |
| Legacy branch on origin | `feature/tou-preconditioning` → `00da6dc1` (pushed) |
| Legacy worktree | `/mnt/workspace/roommind-legacy` (detached @ `00da6dc1`, manifest `1.9.0-beta.23`) |
| New base branch | `sync/upstream-2.0` — rebased 2026-11-14 onto `upstream/main` tip `cd594d98` (was `bbba3f66` + the accidental `292b6a04` harness commit, now stripped and force-pushed). `dev/sim/local/*` intentionally stays **untracked** via `.git/info/exclude`. |
| Upstream tag now exists | **`v2.0.0-beta.1`** — cite it in the umbrella discussion as the port baseline |

### 3.1 verification one-liners

```bash
git ls-remote origin refs/tags/tou-legacy-beta23 refs/heads/sync/upstream-2.0   # both → expected SHAs
git worktree list                                                               # two trees
grep version custom_components/roommind/manifest.json                           # 2.0.0-beta.1
grep version ../roommind-legacy/custom_components/roommind/manifest.json        # 1.9.0-beta.23
```

### 3.2 the commands (for the record — already applied)

```bash
cd /mnt/workspace/roommind
git fetch upstream
git tag tou-legacy-beta23 feature/tou-preconditioning
git push origin tou-legacy-beta23 feature/tou-preconditioning
git worktree add ../roommind-legacy tou-legacy-beta23 --detach
git switch -c sync/upstream-2.0 upstream/main
git push -u origin sync/upstream-2.0
```

Rules for every PR:

```bash
git switch -c feat/tou-04-store-layer sync/upstream-2.0
# … implement, bump version (§11 "Fork-branch versioning": manifest.json +
#     const.VERSION together), gate (§10), push, open PR against snazzybean/roommind main
git fetch upstream && git rebase upstream/main        # keep current while open
```

Dev environment (recreate if absent):

```bash
uv venv .venv --python 3.13 && uv pip install -r requirements-dev.txt
# frontend deps: (cd frontend && npm ci)   [node_modules already present in the workspace]
```

**Known environment quirks (already hit during this project — save yourself an hour):**

* `mypy` 2.4.x crashes with `INTERNAL ERROR … metastore.py` when the repo's
  stale `.mypy_cache` is present. Run with a fresh cache dir instead:
  `mypy custom_components/roommind/ --cache-dir /tmp/opencode/rmmypy`.
* Do **not** interleave `git stash` with parallel commands on this repo; a stash
  mid-batch previously corrupted the index ("could not write index"). Use the
  `../roommind-legacy` worktree for reference reads instead of stash.
* `deploy.sh` (repo root) rsyncs `custom_components/roommind` to the owner's HA
  over SSH (`.env` has host). Never run it during porting unless asked; the
  owner deploys deliberately.
* `dev/check` runs the full gate suite (pytest + timezone sweep, ruff, mypy,
  tsc, eslint, prettier) — use `dev/check --quick` normally.
* **SMB mount can truncate `.git/config`.** On 2026-11-14/15 the file lost
  everything (remotes, `core.filemode`, branch tracking) — symptoms: mass
  "mode change" diffs (561 files, content 0) and
  `'origin' does not appear to be a git repository` on push. Commits/refs/
  objects are untouched; repair = re-set `core.filemode false`,
  `core.symlinks false`, `core.ignorecase true`, `git remote add` both URLs,
  re-add branch tracking. Suspected trigger: git config writes racing the
  aborted-rebase/checkout churn on the CIFS mount.

---

## 4. Glossary (TOU domain, for readers who have never seen it)

| Term | Meaning |
|---|---|
| **tier** | An energy-price period the room optimizes against: `peak`, `mid`, `off`, `ultra_low` (the "grid four"), plus user-defined **energy tiers**. |
| **tariff source** | How the current tier is sensed: a cost/price sensor (`tou_rate_entity`) + thresholds, a *period name* sensor (`tou_period_entity`, e.g. states like `ulo_overnight` mapped by word recognition), calendar entities (`tou_calendar_entities`), boolean flags (`tou_flag_entities`), or auto cascade period→flags→rate. |
| **timeline** | A per-cycle model of `[start, end, tier]` segments covering the next 16 h (`TOU_TIMELINE_HORIZON_MINUTES = 960`); everything (shaping, rules, sensors, dictionary) reads it. |
| **manual tariff windows** (`tou_rate_windows`) | User rows `{rate, start, end, days}` that paint tier segments when the provider gives no calendar; end < start wraps midnight. |
| **future view** | The next boundary: timestamp sensor (`tou_next_change_entity`), price sensor (`tou_next_rate_entity`), and/or a next-period **name** sensor (`tou_next_period_entity`). All three are optional; resolution is permissive and hints explain what's missing. |
| **store layer** | Per-room (`tou_store_enabled`) economics: relax targets across expensive stretches (pre-charge), coast through them; bounded by a **consent band** (`tou_heat_min/max`, `tou_cool_min/max`), a **swing** cap (`tou_swing`), and a **gap** ratio (`tou_store_gap` — expensive ÷ cheapest reference must clear it). |
| **tariff rule** | A user-authored row anchored on a tier boundary: `(tier · starts/ends) → (set/raise/lower/arrive) (heat value) (cool value) (hold-until)`. Stored once in a shared library (`settings.tou_rules`), referenced per room by thin rows (`room.tou_overrides`). |
| **arrive** | Decay-derived action: "reach N °C *by* the boundary/end with heating stopped from now" — the engine back-casts the needed current target from the room's learned heat-loss rate. Without a learned model it holds the flat target. |
| **comfort/eco named targets** | A rule side may say `comfort` or `eco` instead of a number: resolve at apply time to the room's own configured values, so retuning the room moves every named rule. |
| **energy tier** | A user-defined first-class tariff state driven by a *sensor condition* instead of the utility: e.g. Generator (state `Running`), Solar (production W above threshold, cost 0), Solar excess (export; negative cost = credit). Active energy tiers **override the grid tier** while holding; the grid tier keeps being tracked underneath. |
| **dictionary** | The settings panel's "Tiers as your source feeds them": per tier, live-pulled price, provenance kind (`live`/`next`/`last`/`window`/`cutoff`/`source`), period-name vocabulary chips, alias assignment for unrecognised provider words. |
| **price history** | `settings.tou_price_history`: per tier, last valid cost + rolling 14-day min/max/count, throttled writes; makes outages/restarts non-blinding. |
| **in-progress anchor** | A rule anchored on a tier that is *already running* fires immediately (the horizon's opening segment seeds a "starts" event) — essential for sensor-driven energy tiers. |

---

## 5. Complete feature catalogue (what "the TOU suite" is)

This is the functional spec. Exact implementation exists and is tested in the
legacy reference tree — §12 maps every PR to its reference files.

**S1 · Tariff awareness engine (PR-01)**
`managers/tou_manager.py`: builds the timeline every 30 s coordinator cycle from
all sources (rate+thresholds, period word recognition + aliases, flags,
calendars via `calendar.get_events`, manual windows, future view). Tier
vocabulary normalizer recognises provider wording (`ulo_on_peak`, `mid`,
`super off`, …); `tou_period_aliases` lets the user assign unknown words.
Snapshot: `{tier, rate, rate_unit, source, next_change, next_tier, segments}`
plus `grid_tier`/`grid_rate` (S6) and `rate_stale`.

**S2 · Sensors (PR-02)**
Global entities created lazily when TOU is enabled:
`sensor.roommind_energy_rate` (with last-known fallback + `stale` attr),
`sensor.roommind_energy_period`, `sensor.roommind_energy_next_change`
(`next_tier` attr). Names/ids follow upstream's 2.0 entity conventions — check
how upstream registers global entities before creating new ones.

**S3 · Price history + dictionary (PR-03' backend; UI in PR-04b)**
`tou_price_history` per tier: `{rate, unit, ts, count, min, max}`, 14-day
window reset, writes throttled to ≥60 s apart, seeded on first timeline build,
restart-safe. Last-known fallback chain: dictionary rows ("last known"),
rate sensor fallback, and tier classification grace window of 1 h when the
cost sensor dies but thresholds exist. Dictionary panel UI in Settings with
summary line ("Now: … next: …"), hint codes `no_tier`/`no_time`/`no_price`,
vocabulary chips, alias assignment.

**S4 · Store layer + price weighting (PR-04a parity + PR-04b store & replacement)**
Per-room consent toggles/limits; expensive-run merging (gap ratio vs cheapest
reference segment); relaxation (never below eco/band floor, never past swing);
pre-charge sizing that lands the room on its floor as the run ends; cooling
mirror; mold-prevention/vacation/override guards preserved. RHC cost term:
per-block multiplier series (`tou_price_multiplier`: grid static table —
peak 3.0, mid 1.6, off 1.0, ultra_low 0.8 — or price-derived, S6). Participation:
rooms without `tou_store_enabled` and without rules/blocks are inert.

**S5 · Tariff rule library + card rows (PR-05a/b/c)**
`settings.tou_rules` entries: `{id, name, tier(tier-id|"any"), edge(start|end),
action(set|raise|lower|arrive), heat, cool (number | "comfort" | "eco" | null),
until(tier_window|minutes|clock), minutes, clock, days, between{from,to}}`.
Rooms reference via `room.tou_overrides: [{id, rule_id, enabled}]`. Editing a
rule by name **propagates to every room**; renaming to a fresh name **forks**;
renaming onto an existing name **merges**; rules are pruned when the last
reference drops (server-side `_async_upsert_tou_rules` / `_async_prune_tou_rules`).
Rows compile into per-side `[start,end)` windows; list order = priority,
later/room-level wins on overlap; **in-progress anchor** (see §4). Arrive
submodes: "reach by HH:MM" (window = charge-period-end → clock) or
"coast through the period" (window = the period). Room gate:
`tou_schedule_enabled`. Device-card row editor (adapt to upstream `room-detail/`
layout): staged edits, save-on-collapse, unnamed-draft discard prompt,
drag/arrow reorder, copy-picker for existing rules. Settings fine-tune section:
global band/swing/gap defaults + per-room overrides (blank = inherit).

**S6 · Energy tiers (PR-07/08)**
`settings.tou_extra_tiers: [{id, name, entity_id,
kind(binary_on|numeric_above|numeric_below|state), threshold, states[],
for_seconds, cost, unit, enabled}]` — list order = priority. Activation:
binary/`on|true|1`; numeric vs threshold in an explicit direction (provider
meter sign conventions differ — never auto-flip); text/select state-set match;
`for_seconds` debounces ON transitions (OFF is instant). While holding, the
tier's state+cost override the grid (grid still tracked; `grid_tier`
underneath). Cost-derived RHC multiplier: `clamp(cost ÷ reference, 0.05, 8.0)`,
reference = cheapest known grid price (history first, thresholds second); cost
0 or negative → floor (never a division hazard); no cost → neutral 1.0 but the
tier still anchors rules and shows in the dictionary. Rules may use energy-tier
ids as anchors (validate against registry at handler level, not static schema).

**S7 · Comfort/Eco named targets (PR-06)**
Value vocabulary `fixed | comfort | eco | delta | blank` for rule sides *and*
upstream's schedule-block value editors; resolved at apply time per side
(heat ↔ comfort_heat/eco_heat, cool ↔ comfort_cool/eco_cool — **v2 split
fields only; no v1 `comfort_temp/eco_temp` compatibility**, owner decision
2026-11-16: the suite never shipped on the aliases; upstream's own base-feature
alias sync is untouched). Settings changes heal on the next cycle.

**Withdrawn (do NOT port):** the fork's `schedules_lib` library +
`schedule_blocks` editor UI + `base_schedules` bindings + Applies-to unified
list (fork beta.20/23) — upstream's Schedules tab owns this space. The
*concepts* that survive are only S7 (named targets) and optionally
house/floor scoping as a fresh upstream-native discussion (PR-09, not
code-ported).

**Also not ported:** the fork's version-string dance (`1.9.0-beta.x`) — the
upstream maintainer owns *release* versioning; the only artifact we contribute
is the lockstep fence *test* (PR-11). For our **fork pre-release branches** we
instead use our own scheme (§11 "Fork-branch versioning"): the patch digit
tracks the PR number — `2.0.<NN>-beta.1`.

---

## 6. Design decisions to hold or get blessed (with sensible defaults)

| # | Decision | Default if maintainer is silent |
|---|---|---|
| D1 | Upstream's "Electricity Price" vs the TOU suite | **Supersession, staged (owner decision 2026-11-15/16):** no upstream state ever carries two tariff brains. PR-04a first ports the base price feature's remaining input capabilities (forecast-array parsing, threshold-free relative classification, hysteresis, event-domain sources) into the TOU engine — parity demonstrated, nothing deleted. PR-04b then = store layer + purge of `PriceManager`/`price_entity`/`price_status` + one-shot migration + the settings takeover, feeding `price_level`/`price_shift`/`heat_source_price_aware`/analytics from the TOU signal. Additive-everywhere is retired. |
| D7 | User-facing naming | **"Energy price" replaces "TOU"/"Time-of-Use" in all user-visible strings from PR-04b onward** (settings category title, room-card box, docs). Internal storage keys, module names, entity ids (`tou_*`, `TouManager`, `sensor.roommind_energy_*`) stay as-is — names are stable across codebases per §7. |
| D8 | Room-card visibility | The room's energy box (store toggle, limits, rule rows — PR-04b/05b/05c surfaces) renders **only when `tou_enabled` is on in settings**. A room can never appear to have energy features the global switch says are off. |
| D2 | Schedule ownership | Upstream's schedules win; fork editor withdrawn (§5). |
| D3 | Priority-chain seam | Insert TOU as one step **after** upstream's full schedule resolution (their blocks included), preserving "manual override is never shaved", vacation and presence pillars. Their air-quality/mold deltas must keep applying last, as today. |
| D4 | Entity conventions | Follow upstream 2.0 (room climate entity, deprecation/repair machinery). PR-02 checks whether price/period belong as **attributes of existing entities** vs new sensors — prefer minimal entity additions. |
| D5 | Process | One umbrella **feature-request discussion** on upstream first (title: "Time-of-Use: tariff-aware pre-conditioning, tariff rules, sensor-driven energy tiers"), linking the whole PR stack. Every PR body links it. |
| D6 | In-progress anchor | Small, independently valuable fix — offer as its own PR (could be PR-05a or even PR-00 if their window compiler has the same gap). |

---

## 7. Storage & settings reference (everything the port adds)

All keys are **additive**; unknown-key-tolerant stores mean old and new coexist
safely. Names are stable across both codebases — do not rename during porting.

Global settings: `tou_enabled, tou_tier_source, tou_lookahead, tou_rate_entity,
tou_period_entity, tou_next_change_entity, tou_next_rate_entity,
tou_next_period_entity, tou_next_change_tier, tou_calendar_entities,
tou_rate_windows, tou_flag_entities, tou_price_weighting, tou_peak_threshold,
tou_mid_threshold, tou_ultra_threshold, tou_heat_min/max, tou_cool_min/max,
tou_swing, tou_store_gap, tou_period_aliases, tou_coast_max_minutes,
tou_schedules (advanced), tou_rules, tou_price_history, tou_extra_tiers`.

Per-room config: `tou_store_enabled, tou_schedule_enabled, tou_overrides,
tou_heat_min/max, tou_cool_min/max, tou_swing, tou_store_gap` (blank = inherit).

Rooms/list payload: `tou` (snapshot), `tou_tier_info` (dictionary),
`tou_rules`, `tou_extra_tiers`. Extra WS: settings/save fields+schema per key;
`tou_rules` upsert semantics; registry validation (`invalid_tou_extra_tier`,
`invalid_tou_rule` with registry-aware tier check); PRs that need it reuse the
fork's handler-validation pattern (static schema cannot know user-created ids).

---

## 8. Behaviour invariants (tests must keep these true on the new base)

1. TOU disabled ⇒ byte-identical behaviour vs upstream.
2. Declarative re-resolution every 30 s cycle: settings edits, restarts, and
   provider changes self-heal; device tampering is re-asserted (state-reporting
   devices immediately, IR devices via the 30-min cache re-send).
3. Manual override / boost never shaved; vacation never boosted; "off" stays
   off; blank rule side never commands the opposite mode.
4. Stale prices: 1-hour grace for rate-classified tiers; dictionary/rate sensor
   fall back to last-known values marked stale.
5. Unknown/unparseable sources degrade to *shaped like TOU off* + explicit
   hints — never guessed tiers.
6. Sign conventions are user-chosen (energy tier direction), never inferred.
7. Shared rules propagate to every binder; renames fork; prune on last
   reference.
8. Named targets resolve at apply time (retune comfort ⇒ rule moves next cycle).
9. Energy-tier override keeps the grid tariff fully tracked underneath.

---

## 9. Sequencing

```
PR-11 (fence test, anytime, tiny)
PR-01 ─→ PR-02 ─→ PR-03' (backend: history + dictionary data, NO UI)
                    └→ PR-04a (parity sources) ─→ PR-04b (store layer +
                       Electricity-price replacement + settings takeover)
                       ─→ PR-05a ─→ PR-05b ─→ PR-05c ─→ PR-06 ─→ PR-07 ─→
                       PR-08 ─→ PR-12 ─→ PR-10 (DISSOLVED) ─→ PR-11 (fence)
(No upstream state carries two tariff brains: PR-03's settings UI moved into
PR-04b; PR-14 supersession dissolved into PR-04b; D6 anchor fix may ride ahead
of PR-05a; PR-09/PR-13/PR-15 dropped by the owner 2026-11-17)
```

## 10. Gates (run before pushing any PR)

```bash
# backend
.venv/bin/python -m pytest tests -q
.venv/bin/ruff check custom_components/ tests/
.venv/bin/ruff format --check custom_components/ tests/
.venv/bin/python -m mypy custom_components/roommind/ --cache-dir /tmp/opencode/rmmypy
# frontend
cd frontend && npm run build           # tsc && vite; rebuilds shipped bundle
./node_modules/.bin/eslint src/ && ./node_modules/.bin/prettier --check src/
```

If the bundle artifact is tracked upstream, include the rebuilt bundle; if it is
gitignored (it is in the fork), do not commit it.

## 11. Upstream PR etiquette

* Conventional commits matching their style: `feat: …`, `fix: …`, `(#NNN)`.
* One feature per PR; PR bodies state: purpose, the invariants (§8) it keeps,
  tests added, "defaults off ⇒ zero behaviour change", umbrella-discussion link.
* Expect review churn; keep branches rebased on `upstream/main`.
* Never bundle drive-by refactors of upstream code.

**PR body template (copy into every PR):**

```markdown
## What
<one-paragraph user-visible summary; link the umbrella discussion>

## Defaults
<name> is default-off. With it disabled, behaviour is byte-identical to main.
No upstream features are removed or modified in their defaults.

## How
<short implementation sketch; which integration seams touched — see umbrella>

## Tests
<unit tests added; parity evidence: the suite from the reference fork
 (wBrhy2/roommind tou-legacy-beta23) ported; manual: with TOU enabled against
 a mocked Hydro One fixture, the <observable> matches the fork's live panel>

## Invariants kept
<bullet the §8 invariants this PR must not break>
```

### Fork-branch versioning (owner scheme, 2026-11-14)

Every PR branch bumps the build version so a live HA instance can tell which
ported pre-release is running: the **patch digit equals the stack PR number**,
beta suffix reset to `.1` per PR. `manifest.json` and `const.VERSION` are
bumped **together** (they are in lockstep at the port baseline `2.0.0-beta.1`;
PR-11 fences exactly this).

| Branch | Version |
|---|---|
| PR-01 | `2.0.0-beta.1` — grandfathered (pushed without a bump; do not retrofit) |
| PR-02 | `2.0.2-beta.1` |
| PR-03 | `2.0.3-beta.1` |
| PR-04a | `2.0.4-beta.1` |
| PR-04b | `2.0.4-beta.3` |
| PR-05a / 05b / 05c | `2.0.5-beta.1` / `2.0.5-beta.2` / `2.0.5-beta.3` (split PRs share the digit, beta suffix distinguishes) |
| PR-06 | `2.0.6-beta.1` |
| PR-07 | `2.0.7-beta.1` |
| PR-08 | `2.0.8-beta.1` |
| PR-10 | — DISSOLVED: base already ships fr/it; each stage carried all four locales |
| PR-11 | `2.0.13-beta.6` (10/11 digits unused; beta.1 rebuilt out 2026-11-18) |
| PR-12 | `2.0.12-beta.1` |

The bump rides on the feature branch (and survives rebases onto `upstream/main`).
It stays in the upstream-facing PR — it is a two-line, obviously-mechanical diff —
but drop it from that PR if the maintainer asks; the fork pre-release keeps its own.

## 12. Per-PR recipe

> Each recipe lists: **what** (user-visible), **upstream touchpoints**, **legacy
> reference** (paths in the `tou-legacy-beta23` worktree — read with
> `git show tou-legacy-beta23:<path>`), **tests to port** (same worktree),
> **acceptance**. Exploration of upstream's *current* structure is your job:
> locate upstream's equivalents by searching for the concepts named in
> §4/§5 (e.g. grep for `schedule`, `priority`, `_resolve_target`, `w_energy`).

### PR-01 · `feat: time-of-use tariff awareness engine`
**What:** backend timeline + all source types + snapshot in rooms/list. No UI.
**Upstream:** `const.py` (TOU_* constants; horizon; thresholds bounds),
new `managers/tou_manager.py`, `coordinator.py` (one instantiation, one
`async_build_timeline(settings)` call per cycle, snapshot key in rooms/list
payload), `websocket_api.py` (settings fields + schema for every §7 global key;
inert without UI), `store.py` defaults if needed.
**Legacy ref:** `managers/tou_manager.py` (`async_build_timeline`,
`_resolve_current_tier`, `_normalize_period`, calendar windows, rate windows,
`_resolve_next_view`, `snapshot`, `tOu` timeline classes `TouTimeline`/
`TouSegment`), the `tou_*` blocks in `websocket_api.py` schemas + the
`_SETTINGS_SAVE_FIELDS` list, `const.py` TOU section.
**Tests:** fork `tests/managers/test_tou_manager.py` timeline/source/
next-view/hint cases (period, flags, rate, calendars, windows, lookahead modes,
in-progress nothing yet).
**Acceptance:** gates §10; rooms/list on the live legacy instance returns the
same snapshot the ported engine computes for identical mocked states (unit
parity).

### PR-02 · `feat: tariff sensors`
**What:** `sensor.roommind_energy_rate/period/next_change` (+ `stale`,
`next_tier` attrs), lazy creation when TOU enabled.
**Upstream:** `sensor.py` (+ possibly `binary_sensor`/climate-attribute pattern
— obey D4; look at upstream's entity registry/device conventions).
**Legacy ref:** `sensor.py` (`_create_global_entities`, `RoomMindEnergyRateSensor`,
`RoomMindEnergyPeriodSensor`, `RoomMindEnergyNextChangeSensor`, last-known
fallback + `rate_stale`), coordinator `_maybe_add_tou_entities`.
**Tests:** fork `tests/test_sensor.py` TOU cases.
**Acceptance:** disabling TOU ⇒ entities behave exactly as legacy does (unknown
with attributes); enabling ⇒ live rate/period/next reflect snapshot.

### PR-03 · `feat: tariff dictionary + price history`
**What:** Settings TOU panel (sources + dictionary pulling live values,
`tou_price_history` persistence with 14-day windows and throttled writes,
alias chips, hint codes).
**Upstream:** `settings/` panel structure (mirror their existing panels),
`tou_*` payload already from PR-01; new `tier_info` builder; locales en/de.
**Legacy ref:** `managers/tou_manager.py` (`tier_info`, `_load_price_history`,
`_observe_rate`, `_async_persist_history`, `_last_rate_for_tier`,
`_last_known_rate`, grace-window in rate tier classification), fork
`settings/rs-settings-tou.ts` (dictionary section + summary/hint line + alias
picker + source pickers — rebuild for upstream's panel shell).
**Tests:** fork manager dictionary/history tests + ws alias/round-trips.
**Acceptance:** restart-seed test passes; live-vs-fork dictionary payloads
match on identical fixtures.

### PR-04a · `feat: rate-forecast + relative tariff classification (parity sources)` — NEW (owner decision D1, 2026-11-16)
**What:** the TOU engine gains the base price feature's remaining *input*
capabilities, ported rather than deleted: (1) **forecast-curve source** — when
the bound `tou_rate_entity` carries a recognized forecast attribute
(`raw_today`, `raw_tomorrow`, `data`, `prices`, … — the exact attribute set
`PriceManager` parses) or is an `event` entity with rates, its array becomes
real timeline segments (today + tomorrow); (2) **relative classification** —
when a rate is bound but no thresholds/period/flags answer, classify against
observed recent prices (rolling from `tou_price_history` + session
observations) with `_steady_level` hysteresis ported; maps onto the tier
ladder (top→peak, bottom→off, deep trough→ultra_low, middle→mid). Pure
addition: the base price feature still runs untouched in this PR — parity
demonstrated is the precondition for PR-04b's purge.
**Upstream:** `managers/tou_manager.py` (forecast events in
`async_build_timeline`, relative classifier, steady-state fields), `const.py`
(attribute names, hysteresis constants).
**Legacy ref:** `managers/price_manager.py` (~136 lines — parsing,
`_observe`/`_seed`, `_steady_level`, direction lookahead),
`utils/price_utils.py` (PriceSignal attribute formats).
**Tests:** `test_price_manager.py` cases re-homed as engine tests (forecast
shapes incl. event domain, relative bands, hysteresis non-flicker) + timeline
cases for forecast segments.
**Acceptance:** rate-only + forecast-bearing sensor ⇒ timeline shows future
segments and `next_change`/`next_tier` with zero threshold configuration.

### PR-04b · `feat: TOU store layer; electricity price becomes energy price` (absorbs old PR-04 + PR-14)
**What:** per-room shaping (relax across expensive runs, pre-charge sized to
land at the floor), price-weighted RHC series, **and the replacement**: purge
`PriceManager`/`price_entity`/`price_status`/`rs-settings-price.ts`; one-shot
migration `price_entity`→`tou_rate_entity` (+ repair note; rooms with
`price_shift`>0 gain store enabled with `tou_swing`≈old shift); `price_level`
attribute, hero chip, `price_shift` consumers, heat-source `price_aware` and
analytics lines re-aimed at the TOU-fed signal (tier→level map; energy tiers
count, so solar-surplus-at-peak reads "cheap"); **the settings takeover**: the
PR-03 dictionary/source panel (archived UI, commit `3da4bf49` on
`feat/archive-03-ui-settings`) lands in the price category slot, displayed
name **"Energy price"** (D7); room energy box renders only when `tou_enabled`
(D8).
**Upstream:** `coordinator.py` (chain seam D3; decay/confidence gate),
`control/rhc_controller.py` (series builder consumption),
`managers/tou_manager.py` (adjuster + `price_signal()` adapter),
`websocket_api.py` (schema/payload purge), `store.py`+`__init__.py`+
`repairs.py` (migration), `settings/` + panel wiring + room `room-detail/`
card section, locales.
**Legacy ref:** old PR-04 list (`make_adjuster`, `_store_runs`,
`_compile_schedules` windows application, `_apply_tariff_windows`,
`make_price_series_builder`, guard helpers `_heat_guarded`, `_num` consent
bands), fork tests for the store layer + `make_price_builder` gating; base
`price_manager.py` as the deletion target.
**Acceptance:** invariant list §8 items 2,3,4,5,9 green on ported tests; every
superseded capability proven TOU-fed before its old code is removed; migrated
price users keep working with zero config; **no upstream state ever carries
two tariff sections/brains at once** (the archived UI must not ship earlier
than this PR).

### PR-05a · `feat: shared tariff rule library`  (+ separate small PR for D6 if blessed)
**What:** `tou_rules` library semantics (upsert/propagate/fork/merge/prune),
`row_records`/`_rule_records` expansion, windows compilation incl. in-progress
anchor.
**Legacy ref:** ws `_async_upsert_tou_rules`/`_async_prune_tou_rules` +
`_TOU_RULE_DEF_FIELDS` + `_tou_rule_def_error` + ROOM_SAVE_SCHEMA tou_overrides
block; manager `_rule_records`, `row_records`, `_compile_schedules` (boundaries
incl. seeded first-segment anchor + the `edge=="end"` guard).
**Tests:** fork propagate/fork/merge tests, row→record expansion tests,
in-progress anchor test, arrive submodes.
**Acceptance:** fork rule definitions JSON re-ingested unchanged; every fork
manager test passes against ported code.

### PR-05b · `feat: tariff rule rows on the room card`
**What:** row editor UI in upstream's room-detail layout: `(action)(anchor)
(heat)(cool)(end)`, reorder, staged edits/save-on-collapse, unnamed-draft
discard prompt, copy-picker, `tou_schedule_enabled` gate.
**Legacy ref:** fork `rs-tou-section.ts` (row grammar, `_leaveRow` staging,
usage counts, tier options incl. energy tiers) — rebuild against upstream
`room-detail/` component conventions.
**Acceptance:** round-trip payload tests against production ws schema (the
fork has precedent tests).

### PR-05c · `feat: TOU consent band / swing / gap settings`
Fine-tune section (global defaults + per-room overrides, blank=inherit) +
card notes. Legacy refs: same files' `limits`/`roomLimits` parts.

### PR-06 · `feat: comfort and eco as named targets in schedule blocks and tariff rules`
**What:** named targets `comfort | eco` (plus `fixed`/delta-action/blank-absence) for tariff-rule sides + raw records. Owner decision 2026-11-17: upstream's block value editor stays base-native — S7 never introduces named temperatures the base doesn't have.
**Upstream:** their block value editor in `schedule/` + rule sides (PR-05b);
one shared resolver at apply time (legacy `_value_candidate` with
comfort/eco modes + `_arrive_candidate` named `to` + resolution pair threaded
through the adjuster).
**Tests:** fork `test_named_values_track_the_room_targets`,
`test_named_arrive_aims_at_the_room_target`, named-block tests, ws round-trips
(`heat: "comfort"`), delta-with-name rejection.
**Acceptance:** invariant 8.

### PR-07 · `feat: sensor-driven energy tiers (generator, solar, export credit)`
**What:** the full §5 S6 backend: registry storage/validation (`id` charset,
reserved ids, state-kind coherence, unique ids), activation kinds
(`binary_on|numeric_above|numeric_below|state`) with `for_seconds` debounce and
instant-off, effective override with `grid_tier`/`grid_rate` underneath,
price-derived multipliers (`floor 0.05`, `cap 8.0`, reference = cheapest known
grid price ⇒ thresholds fallback; 0/negative floored; unpriced neutral),
rule anchors on tier ids (handler-side validation vs registry),
`schedules_lib`-free.
**Legacy ref:** `const.py` (`TOU_EXTRA_TIER_*`, `tier_entry`,
`grid_reference_price`, `tou_price_multiplier` w/ settings), `tou_manager.py`
(`_extra_tier_active`, `_debounce`, `_apply_extra_tiers` in
`async_build_timeline`, `snapshot` grid fields, `tier_info` extra rows),
ws schema + `_tou_extra_tiers_error` + `_extra_tier_ids` threaded into
`_tou_rule_def_error`.
**Tests:** fork `test_extra_tiers_override_the_grid_tariff`,
`test_extra_tier_activation_shapes_and_debounce`,
`test_rules_anchor_on_extra_tier_boundaries`,
`test_price_multipliers_follow_costs_against_the_reference` (+ registry
round-trip/rejection ws tests).
**Acceptance:** invariants 5, 6, 9; live-instance parity check with the owner's
Hydro One fixtures (template sensor can emulate a generator flag).

### PR-08 · `feat: energy tier editor in settings`
Registry editor rows (name, entity picker incl. sensor/binary_sensor/select/
input_*, kind select with direction-honest threshold + state list + sustained-
for, cost field allowing 0/negative, enable, delete, reorder = priority),
dictionary rows for tiers, "why is this active" transparency line, cost hint.
Legacy ref: `settings/rs-settings-tou.ts` sources section + `tier_info`
`label/kind: source` + hint line; locales en/de.

### PR-12 · `docs: time-of-use guide`
`docs/tou-preconditioning.md` equivalent (write fresh against upstream docs
style): sources incl. next-period name, store layer, rules incl. arrive,
energy tiers incl. the sensor-family activation table (Generac status states,
EcoFlow/Bluetti watts, Victron/Fronius signed grid, Shelly clamp), refresh
semantics (30 s declarative, 30 min IR re-assert), README feature bullets.
The fork's doc is a *content* reference, not a file to restore.

### PR-10 · `feat: french and italian translations` — DISSOLVED 2026-11-17
Pure locale files, en/de baseline + everything added by PRs 01–12. Legacy ref:
fork `locales/fr.json`, `it.json` — but regenerate strings against upstream's
final key set (do not blind-copy; keys drift).

### PR-11 · `test: fence const.VERSION against manifest.json` (anytime)
One test; see fork `tests/test_const.py::TestVersionLockstep` (reads manifest
from package path; failure message tells you which file to bump). Trivial,
prevents a restart-repair-loop class of bug upstream also has machinery for.

### PR-09 / PR-13 / PR-15 — DROPPED 2026-11-17 (owner)
PR-09 (house/floor scoping of *upstream's* schedules) and PR-13 (TOU analytics
overlay on their new backtest) would have required a maintainer discussion
first; they were deliberately never fully specified here because they must be
designed on upstream's models, not ported. Both dropped by the owner
2026-11-17 — per-room schedule bindings (04b model) and the shipped analytics
price line remain the behavior. PR-15 (per-room tariff sources) dropped the
same day: one global tariff brain + per-room consent overrides (05c) is the
agreed D1 shape.

## 13. Owner-instance data continuity

* The owner's instance stores all §7 keys under identical names; after upstream
  + merged PRs are deployed, data continues (store tolerates unknown keys both
  ways). The fork-only keys `schedules_lib`, `schedule_blocks`,
  `base_schedules` will simply sit dormant/ignored — note it in PR-12 docs and
  mention to the owner before switching the deploy source.
* **Deploy source — state as of 2026-11-17.** The main working tree
  (`/mnt/workspace/roommind`) is checked out on the stack tip
  `feat/tou-11-version-fence` (2.0.13-beta.4, clean) — full TOU stack. The owner's actual
  test route is **HACS → redownload of a GitHub release** for the tag matrix
  below; direct-SSH deploys should use `handoff/deploy-test.sh` (untracked),
  which purges the remote integration dir before untarring — stock `./deploy.sh`
  overlays and can leave a mixed-version tree (see incident bullet);
  earlier warnings about the bare `sync/upstream-2.0` checkout no longer apply
  to this branch state. Rollback to the working legacy build at any time:
  `../roommind-legacy/deploy.sh` (detached reference tree, beta.23). Standing
  caution: check `git branch --show-current` before deploying — if the tree is
  ever left on `sync/upstream-2.0`, that same `./deploy.sh` would replace the
  install with the bare upstream base.
* **Release-line incident (2026-11-18).** The owner's HACS test pass surfaced:
  (a) fork `main` is stale `1.8.2` — no default branch carries any prerelease, so
  testing must install by GitHub release/tag, never "the fork" at large;
  (b) tag `v2.0.4-beta.1` had been cut on stale `main` instead of the 04a tip —
  retagged; (c) the store-lifecycle cold-boot bug (see PR-04b body) shipped in
  2.0.4-beta.2 and every later build — stack rebuilt with the fix folded into its
  originating commit, downstream branches rebased, tag matrix below now canonical;
  (d) the rebuilt local venv lacked `pytest-freezer`, so every
  `@pytest.mark.freeze_time` marker was a silent no-op — one upstream solar test
  became time-of-day dependent; `pip install -r requirements-dev.txt` matches CI.
  Follow-up (2026-11-19): tags are not releases — no GitHub Release object was ever
  created for v2.0.13-beta.2/.3, so HACS showed nothing and the owner improvised
  v2.0.12-beta.2/.3 releases from the stale-JS 2.0.12 line (no card fix possible
  there: bundles are gitignored, tags carry no built JS). Those two releases/tags
  should be deleted once v2.0.13-beta.3 is released with the asset
  handoff/roommind-2.0.13-beta.4.zip (verified: stash fix, WARNING, view-body,
  4 renamed locales, rate-precision fix in bundle, manifest/const beta.4).
  Current prerelease matrix: `v2.0.2-beta.1` 828bf8e3, `v2.0.3-beta.1` 1ca460b0,
  `v2.0.4-beta.1` 75e904da, `v2.0.4-beta.3` 37cf2ed0, `v2.0.5-beta.1/2/3`
  8d22befd/d105fbdf/ef756170, `v2.0.6-beta.1` 3cc5bf83, `v2.0.7-beta.2` 548c72aa,
  `v2.0.8-beta.1` 35522eef, `v2.0.12-beta.1` 7de201fb, `v2.0.13-beta.2` 19a73e1d,
  `v2.0.13-beta.3` 33afe3a7 (rules-card editability fix +
  "Energy price rules" rename), `v2.0.13-beta.4` ae8a65fc (settings summary
  rate precision), `v2.0.13-beta.5` dba14488 (extra-tier draft
  acceptance), `v2.0.13-beta.6` 02283aed (tip — 'For at least' duration
  input with ms column, float for_seconds). GitHub *Release objects* for moved/removed tags need owner web-UI
  cleanup; HACS lists releases, not tags.
* Upstream released tag `v2.0.0-beta.1` exists; the port targets main, cite
  that tag as the baseline in the umbrella discussion.

## 14. Progress tracker (update as each PR ships)

| PR | Branch | Draft? | Opened | Merged | Notes |
|---|---|---|---|---|---|
| umbrella discussion | — | ☐ | ☐ | — | required before PR-01 review |
| PR-01 timeline core | `feat/tou-01-timeline-core` | ☐ | ☐ | ☐ | rebased onto upstream/main (cd594d98) 2026-11-14, commit `ce991053`; accidental dev/sim/local commit stripped (sync/upstream-2.0 reset to pure upstream, harness now untracked+excluded); gates green; fork PR pending owner click (body: handoff/pr-01-body.md) |
| PR-02 sensors | `feat/tou-02-tariff-sensors` | ☐ | ☐ | ☐ | pushed `828bf8e3` on top of PR-01; version scheme first use (2.0.2-beta.1 lockstep); gates green (3792); body: handoff/pr-02-body.md; check D4 entity conventions |
| PR-03 dictionary + history | `feat/tou-03-dictionary` | ☐ | ☐ | ☐ | RE-CUT 2026-11-16 to backend-only (`1ca460b0`); settings UI moved to PR-04b — archived at `feat/archive-03-ui-settings` (`3da4bf49`); body rewritten |
| PR-04a parity sources | `feat/tou-04a-forecast-source` | ☐ | ☐ | ☐ | landed `75e904da` (forecast/relative/hysteresis/event port — parity before purge, D1); version 2.0.4-beta.1; gates green |
| PR-04b store layer + replacement | `feat/tou-04b-energy-price` | ☐ | ☐ | ☐ | COMPLETE 2026-11-16: `db69c7de` signal swap + `3724f0cf` store layer (adjuster/seam/series builder/room fields) + `ab1bf250` UI takeover ("Energy price" section, room store switch gated by tou_enabled per D8, dashboard pill re-aimed, dead price UI/types/strings purged; archived UI `3da4bf49` was the starting point). Version 2.0.4-beta.2; full gates green (3821 + eslint/tsc/vitest 40). Note: band/swing/gap GLOBAL controls ship here (backend consumes them); per-room override UI stays 05c. Draft upstream PR early for D3 seam input REBUILT 2026-11-18: tip `37cf2ed0`, v2.0.4-beta.3 — cold-boot fixes folded into first commit (now `4f7999f1`): store stash restored unconditional, IssueSeverity.INFO→WARNING, +tests/test_setup_lifecycle.py |
| PR-05a rule library | `feat/tou-05a-rule-library` | ☐ | ☐ | ☐ | COMPLETE 2026-11-16: `8f29bfdb` — const vocab, manager rule engine (row_records/_rule_records fan-out, _compile_schedules incl. in-progress anchor, _apply_tariff_windows over store-shaped targets, preview()), make_adjuster participation = store OR rows, ws upsert/propagate/fork/merge/prune + settings schema/validation + `roommind/tou/preview` + store `_create_room` keys. Version 2.0.5-beta.1. Deviations: strip guarded per message (fork wiped rows on partial saves); comfort/eco direct-record validation left fork-strict (PR-06 territory). Gates 3854 + ruff/format/mypy green. UI = PR-05b. D6 anchor split NOT needed (in-progress anchor included here as planned; extra-tier anchoring deferred with PR-07) REBUILT 2026-11-18: tip `8d22befd` (rebased on fixed 04b) |
| PR-05b card rows UI | `feat/tou-05b-rule-rows` | ☐ | ☐ | ☐ | COMPLETE 2026-11-16: `2445ba84` — rs-tou-rules component (row grammar, arrive submodes, named sides, days/between, staged edits + save-on-collapse + flushPending dialog-close gate, copy picker with adopt-by-name, usage counts, arrow reorder, section gate), room-detail wiring (ROOM_FIELDS tou_overrides/tou_schedule_enabled, "rules" dialog case, touRules pass-through panel→detail), utils/tou-rows wire-shape helpers + 4 vitest round-trip cases, 60 tou.* keys × 4 locales, version 2.0.5-beta.2. Frontend-only; pytest 3854 + tsc/vite/eslint/prettier/vitest44 green. Incident note: parallel git calls raced the mount twice (index corruption → a delete-570-files commit `c63b3074` was pushed to origin before detection; `.git/config` wiped twice incl. its [user] block). Recovery: rebuilt `2445ba84` via cacheinfo from the gated `63db6e42` blobs (content identity proven: diff = 137 files, 0 insertions/deletions; remote force-corrected, tips match). Lesson pinned: ONE git operation per call, verify between steps, never `git add -A` on this mount. Drag-reorder + window badges deferred; per-room limit overrides = PR-05c REBUILT 2026-11-18: tip `d105fbdf` |
| PR-05c fine-tune | `feat/tou-05c-consent-settings` | ☐ | ☐ | ☐ | COMPLETE 2026-11-16: `6a875ce5` — settings Fine-tune disclosure (band ×4, swing, gap, price-weighting; 7 plain() table rows + pass-through; helpers _tempField/_deltaField/_gapField), price-dialog per-room override grid + effective-limits note (tou-limit-changed events, ROOM_FIELDS sync, null=inherit), rooms/list tou_limits view + ws round-trip test, utils/tou-limits effectiveLimits + DEFAULT_TOU_LIMITS + 4 vitest, 22 tou.* keys × 4 locales (limits_note {unit}-parametrized — fork hardcoded °C). Version 2.0.5-beta.3. Gates: pytest 3855, ruff/format/mypy clean, tsc/vite/eslint/prettier green, vitest 48. 05 series complete (engine → rows → consent). Mount note: push raced its commit batch (remote briefly stale at 2445ba84; re-push verified tip 6a875ce5) REBUILT 2026-11-18: tip `ef756170` |
| PR-06 named targets | `feat/tou-06-named-targets` | ☐ | ☐ | ☐ | COMPLETE 2026-11-16: `abb0a382` — TOU side only: settings/save record validation opened for {"mode": comfort/eco} (closes the 05a fork-strict deviation), fork named tests ported verbatim (named_values_track + named_arrive_aims + raw-record path) + 3 ws round-trip/rejection cases, version 2.0.6-beta.1. Gates: pytest 3861, ruff/format/mypy clean, frontend untouched. BLOCK-EDITOR HALF OF S7 NOT PORTED — per "ask first" flag: upstream's rs-block-form offers comfort/own presets only; adding eco/delta vocabulary to their schedule feature is an OWNER DECISION (surfaced 2026-11-16; if yes, small separate stage or upstream-native discussion). Fork test_user_blocks_named_values skipped (withdrawn feature). RESOLVED 2026-11-17 (owner): block editor stays base-native — S7 completes as rule-sides + raw records only; named values are exactly the base's comfort/eco, no new named temperatures anywhere REBUILT 2026-11-18: tip `3cc5bf83` |
| PR-07 energy tiers | `feat/tou-07-energy-tiers` | ☐ | ☐ | ☐ | COMPLETE 2026-11-16: `76730e9c` — registry storage/coherence validation (_tou_extra_tiers_error, _extra_tier_ids threaded into both rule call sites), activation shapes + for_seconds debounce (ON smoothed, OFF instant), _apply_extra_tiers in async_build_timeline with grid kept underneath (snapshot grid_tier/grid_rate), reference-based tou_price_multiplier (floor 0.05/cap 8, unpriced neutral, tier_entry/grid_reference_price/_observed_grid_price in const), tier_info priced+labelled extra rows, rooms/list registry view, version 2.0.7-beta.1. Gates: pytest 3866 (+4 fork manager ports verbatim +1 ws registry round-trip/rejection + empty-payload guard), ruff/format/mypy clean, frontend untouched (UI = PR-08). REMAINING acceptance: live-instance parity vs Hydro One fixtures (owner runs deploy + template-sensor generator flag) — pinned as invariants 5/6/9 by the tests. schedules_lib/base-schedules fork tests NOT ported (withdrawn) REBUILT 2026-11-18: tip `548c72aa` (feat commit `333146a2`) |
| PR-08 tier editor UI | `feat/tou-08-energy-tiers-ui` | ☐ | ☐ | ☐ | COMPLETE 2026-11-16: `845c3568` — settings "Other energy sources / tiers" registry editor (name / entity picker incl. sensor+binary_sensor+select+input_* / kind select with direction-honest threshold+state list / sustained-for / cost allowing 0+negative blank=neutral / enable toggle / reorder arrows = priority / dashed add row), dictionary + summary-line label resolution through tier_info (extras no longer print raw tou.tier.<id> keys), rule editor tier selects now list grid four + registry (anchor, charge/coast, collapsed summaries), registry flow rooms/list→panel→room-detail→rules, TouExtraTier types, 18 tou.source* keys × 4 locales, version 2.0.8-beta.1. Deviations vs fork: enable+reorder added (fork omitted despite backend honoring them — plan scope), fork's summary-line grid-only lookup fixed. Gates: pytest 3866 (backend untouched), ruff/format/mypy clean, tsc 0 errors, eslint 0, vitest 48, prettier clean. S6 now complete end-to-end: 07 semantics + 08 authoring REBUILT 2026-11-18: tip `35522eef` |
| PR-12 docs | `feat/tou-12-tou-guide` | ☐ | ☐ | ☐ | COMPLETE 2026-11-17: `2c5215d7` — docs/tou-preconditioning.md written fresh against shipped v2 (sources, future views, dictionary + aliases, participation/limits/defaults, price-weighted RHC, rules grammar + shared-rule semantics + arrive decay formula, energy tiers incl. Generac/EcoFlow/signed-grid/Shelly binding table, reading-back sensors, refresh semantics 30 s cycle / 30 min re-assert, two Hydro One examples); README: stale Electricity Price bullet replaced by Time-of-Use bullet + guide links + three energy sensor rows. Deliberately absent: base schedules, fork beta-history lines, preview badges (UI deferred). Branch name drifted from planned `feat/tou-12-docs` — content per spec. Version 2.0.12-beta.1. Gates: pytest 3866, ruff/format/mypy clean, version consistent. NOTE: /tmp wiped by the machine crash — rm-frontend testbed must be rebuilt (`npm ci`) for the next frontend-gated stage REBUILT 2026-11-18: tip `7de201fb` |
| PR-10 fr/it | — | ☐ | ☐ | ☐ | DISSOLVED 2026-11-17 (no commits): audit showed the upstream base itself ships complete fr/it (1074 keys each at cd594d98, 0 missing vs en), every TOU stage shipped all four locales as it went (04b takeover, 05b 60 keys, 05c 22, 08 18), and the final 1247-key x 4-locale set has zero missing keys and zero interpolation-param mismatches; 172/173 tou.* values equal the fork's own fr/it (the one diff is the deliberate {unit} fix from 05c). The translation work this stage assumed had already been absorbed by the per-stage discipline |
| PR-11 fence test | `feat/tou-11-version-fence` | ☐ | ☐ | ☐ | COMPLETE 2026-11-17: `ee2d9704` — fork's TestVersionLockstep ported verbatim (manifest read from package path, message names both files/values; fences the beta.18-21 restart-repair-loop bug class). Fence proven live by scratch-bumping const.py only. Version 2.0.13-beta.1 — digit continues the released line; 2.0.10/11 stay unused (reserved for dissolved/unshipped stages). pytest 3867 (+1), ruff/format/mypy clean. Test-only. THIS CLOSES THE ACTIONABLE QUEUE — everything else is owner-side: test pass 2.0.3->2.0.13, umbrella click + upstream PRs, and the gated answers (06 block-editor half, 09, 13, 15) REBUILT 2026-11-18: tip `19a73e1d`, v2.0.13-beta.2 (fence commit `d09e1fcb`) |  ITERATED 2026-11-19: 2.0.13-beta.5 `91111dbd`+`dba14488` — validator now accepts entity-less DRAFT extra-tier rows (the add button's own save was structurally impossible; manager already treated drafts as inert); +2 regression tests (WS draft round-trip, manager inert-but-listed). pytest 3871, ruff/format/mypy clean, frontend untouched. (An earlier release cut this as stage '14'/2.0.14-beta.1; consolidated back into the 13 line the same day — branch and tag deleted.) ITERATED 2026-11-19: 2.0.13-beta.6 `02283aed` — tier hold-off field becomes HA's 'For at least' duration input (new shared/rs-duration-field replicating the trigger-editor hh:mm:ss pattern plus milliseconds column), schema coerces for_seconds float so sub-second holds round-trip, guide wording updated; pytest 3871, frontend gates + bundle build green |
| PR-09 scoping | — | ☐ | ☐ | ☐ | DROPPED 2026-11-17 (owner decision) |
| PR-13 analytics | — | ☐ | ☐ | ☐ | DROPPED 2026-11-17 (owner decision) |

Versions per branch follow §11 "Fork-branch versioning" (PR-01 grandfathered
at `2.0.0-beta.1`; PR-02 = `2.0.2-beta.1`; 05a/b/c share `2.0.5` with beta suffix).

## 15. Umbrella discussion draft (post to upstream Discussions → Feature Requests)

> Publish-ready copy (redacted for public posting): `handoff/umbrella-discussion.md`
> — same content plus the stack table, invariants, data model, and the §14
> checklist rendered as GitHub task lists. Post that one; update §14 here as PRs land.

> **Title:** Time-of-Use: tariff-aware pre-conditioning, tariff rules,
> sensor-driven energy tiers
>
> **Body:**
> We run a fork that grew a full time-of-use layer over RoomMind and would
> like to upstream it as a stack of small PRs, on top of 2.0. The fork kept
> every scheduler/analytics/air-quality change we had to revert in order to
> stay current (the fork base is `60afcf2`); this plan ports the TOU engine
> *onto* 2.0 instead — your schedule system stays the base, the TOU suite
> arrives as opt-in additions.
>
> What it adds (all default-off, zero behaviour change when disabled):
> - a tariff timeline built each cycle from whatever the provider gives:
>   price sensor + thresholds, period-name sensor (with word recognition and
>   user aliases), calendars, manual rate windows, and any combination of
>   next-change timestamp / next-price / next-period-name for the future view;
> - a store layer per room: consent band, max deviation, and a price-gap that
>   must justify moving at all — pre-charge sized so a coasting room lands on
>   its floor as the expensive window ends;
> - price-weighted RHC (cheap periods pull work in, expensive push it out);
> - a shared tariff-rule library: rows anchored on `(period · starts/ends)`,
>   with `Override / ±delta / Reach N °C by time` (decay-derived from the
>   learned model) and comfort/eco as named targets;
> - sensor-driven **energy tiers**: a generator, solar production, or export
>   credit become first-class tariff periods with their own price — including
>   0 and negative — overriding the grid tier while their sensor holds.
>
> The reference implementation (working, fully tested, 33 commits) lives at
> `wBrhy2/roommind` branch `feature/tou-preconditioning` tagged
> `tou-legacy-beta23`. The port stack is tracked in §14 of this thread's
> linked checklist (open each PR with its own issue). We'll follow your
> review direction on: seam placement in the target chain, whether TOU should
> supersede the existing Electricity Price feature (we ship additive;
> retirement is your call), and whether house/floor scoping of schedules and
> an analytics overlay are wanted as follow-ups.
