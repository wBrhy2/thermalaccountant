# Heat-pump electrical estimator

ThermalAccountant calculates electrical input for heat pumps. It supplies that value to an external accounting integration. ThermalAccountant does not create cumulative electrical energy sensors or Energy dashboard totals.

## What the model calculates

The input is delivered thermal power. The output is electrical power in watts.

The model applies the same nameplate curves used for tariff pricing:

- Heating and cooling COP at the current outdoor and indoor temperatures.
- Capacity derating at low outdoor temperature.
- Inverter, two-stage and fixed-speed part-load behaviour.
- Auxiliary heat below the minimum operating temperature.
- Electric resistance at efficiency 1.0.

Fuel-burning heat has no electrical estimate. An unknown auxiliary stage also has no estimate. Missing mode, thermal output, temperatures or a usable conversion make the estimate unavailable. A known idle unit returns zero watts.

Calibration changes two bounded parameters:

| Parameter | Default | Range | Effect |
| --- | --- | --- | --- |
| `cop_scale` | 1.0 | 0.8 to 1.2 | Multiplies the nameplate COP |
| `part_load_scale` | 1.0 | 0.0 to 2.0 | Exponent on the part-load penalty |

## Physical sources

Estimates are per physical source. A compressor group is one source. A standalone exterior unit is one source.

For a shared unit, active room outputs are summed before conversion. The model does not create one energy total per room. A room whose devices belong to two physical sources has no estimate because its delivered heat cannot be split.

A source ID comes from the group ID or a stable device identity. Renaming a room or group changes its label only.

## Energy and calibration ownership

The accounting integration owns interval integration, cumulative energy, cost, meter reconciliation and calibration evidence. ThermalAccountant supplies current power estimates.

Accepted calibration is sent to ThermalAccountant. ThermalAccountant holds it in memory and applies it to future estimates. The accounting integration persists it and sends it again after a reload. Accepted values never change historical energy totals.

When a group is split, merged or replaced, the old source stops. A new source starts a new total. Totals are not transferred between source IDs.

## Provider interface

The live provider is registered under:

```text
hass.data["thermalaccountant"]["electrical_estimator"]
```

Its contract version is 1. The current model version is `heat-pump-electric-1`.

The provider offers:

- `estimate_sources()` for current source estimates.
- `set_calibration(source_id, parameters)` for bounded corrections.
- `get_calibration(source_id)` for the accepted values.
- `calibration_schema` for model and parameter limits and contract versions.

Each estimate includes power, delivered thermal watts, mode, COP, part load, capacity, confidence, missing inputs, calibration use and model version.

The read-only websocket command `thermalaccountant/electrical_estimates` returns the schema and current source estimates. Live accounting uses the provider interface. The websocket command is for inspection and external mapping.

The accounting integration must use an adapter for this contract. It must not import ThermalAccountant modules.
