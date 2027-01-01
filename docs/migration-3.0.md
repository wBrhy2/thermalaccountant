# Migrating from RoomMind v2 to ThermalAccountant v3.0

ThermalAccountant is the renamed continuation of this RoomMind fork. v3.0 only
changes the name and the integration domain; rooms, the learned thermal models,
tariff history and settings are carried over. This page is what changes for you.

## What you do

There is one manual step and the rest is automatic.

1. **Update in HACS** (or install ThermalAccountant). HACS installs the new
   `custom_components/thermalaccountant` folder.
2. **Remove the old RoomMind folder if HACS left it behind.** If
   `custom_components/roommind/` still exists, delete it. While both folders are
   present Home Assistant loads both integrations and the old one keeps its
   entities, so the rename cannot finish. ThermalAccountant shows an error
   repair, *"Remove the old RoomMind integration first"*, until this is done.
3. **Restart Home Assistant**, then **add the ThermalAccountant integration**
   (Settings → Devices & Services → Add Integration → ThermalAccountant).

Do **not** delete the old RoomMind config entry yourself before adding
ThermalAccountant - deleting it purges the entities it owns. Add
ThermalAccountant first; its setup adopts those entities and then removes the
old entry for you.

## What happens automatically on first setup

- **Rooms and models**: the storage under the old name is copied to the new one.
  The original files are left in place, so a rollback to v2.x still finds an
  intact RoomMind. This covers rooms and settings, the learned thermal models,
  the per-tier tariff price history, the analytics history CSVs and the activity
  log.
- **Entities**: every `roommind_*` entity is re-homed to ThermalAccountant and
  renamed to `thermalaccountant_*`. Names, areas, enabled state and dashboard
  options are preserved. If an entity was disabled, it is re-enabled because the
  new integration owns it now.
- **Old entry**: the leftover RoomMind config entry is deleted once its entities
  have been adopted.
- **A repair lists the renames**: Settings → Devices & Services → Repairs shows
  *"ThermalAccountant renamed entities from RoomMind"* with the exact
  old → new mapping, up to the first 30 entities. You can dismiss it after.

## What you may still need to fix by hand

Automations, scripts and dashboards that hardcode a `roommind_*` entity id.
The rename keeps the ids in sync for everything ThermalAccountant owns, but a
reference written literally in your own YAML or a dashboard card is not touched:

- `sensor.roommind_energy_rate` → `sensor.thermalaccountant_energy_rate`
- `switch.roommind_vacation` → `switch.thermalaccountant_vacation`
- `climate.roommind_<room>` → `climate.thermalaccountant_<room>`
- service and event data that names a ThermalAccountant entity

A project-wide search for `roommind` in your Home Assistant `config` directory
finds them all. Most rooms work with no manual change at all, because the panel,
the dashboard card and the entities were renamed together.

## What keeps working unchanged

- The dashboard card: existing `custom:roommind-room-card` YAML cards keep
  rendering under the old type name. New cards use
  `custom:thermalaccountant-room-card`; both are the same card. The alias is
  scheduled for removal in a later major, so update when convenient.
- The sidebar panel bookmark: the old `/…/roommind` panel URL still opens the
  panel alongside `/…/thermalaccountant`.
- The control context tag: ThermalAccountant still tags its own service calls
  with the internal `roommind` context id, so existing automations that ignore
  ThermalAccountant-originated changes (`trigger.context.parent_id`) keep
  working. This id is intentionally left as-is.

## Rollback

If you need to go back to v2.x, remove ThermalAccountant (the integration entry
and its folder) and restore RoomMind through HACS. The original
`custom_components` storage files under the old name were not modified or
deleted, so v2.x picks up where it left off. The entities ThermalAccountant
adopted will need to be re-added by v2.x on its next start; they keep working
ids if you restore before you rename anything in your own automations.

## What changed under the name

Nothing functional. The domain string, integration id, entity id prefix, panel
url, card type and the internal module name all changed from `roommind` to
`thermalaccountant`. The behavior, philosophy and feature set are the same v2
fork, renamed. See [NOTICE](../NOTICE) for the lineage.
