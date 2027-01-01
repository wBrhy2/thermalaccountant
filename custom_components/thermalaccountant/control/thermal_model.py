"""First-order RC thermal model with EKF parameter learning for ThermalAccountant.

Physics: dT/dt = (Q_active - U * (T_room - T_outdoor)) / C

Reparametrized for identifiability (C=1 normalization):
  alpha = U/C   [1/h]  heat loss rate
  beta_h = Q_heat/C  [degC/h]  heating rate
  beta_c = Q_cool/C  [degC/h]  cooling rate
  beta_s = Q_solar/C [degC/h per kW/m²]  solar gain rate
  beta_o = Q_occupancy/C [degC/h]  occupancy heat gain rate
  beta_f = Q_fast/C [degC/h]  air/mass offset of an AC room (see below)
  beta_a = Q_aux/C [degC/h]  ancillary heat gain rate (ovens, water heaters, …)

Ancillary resistive gains (``q_aux``, 0-1 of the room's declared full load): a room
can gain heat from devices that are neither the HVAC system, the sun, nor people -
an oven venting into the kitchen, a water heater losing a few watts in the utility.
Their combined live duty is one input signal; the filter learns how much a full
load would push the room (beta_a). RoomModelManager trains two estimators per room
when several sources are declared: an aggregate one fed a nominal-watt-weighted
mix, and a per-source one fed each source's own duty (one beta per source). The
better fit (smaller innovation EMA, margin-gated) serves the controls; both keep
training so the choice can flip back.

An AC cools the air node, not the building mass: within minutes the air drops
below the mass and the drop flattens, and after the AC stops the air relaxes
back. A first-order lag ``charge`` (residual_heat.advance_rebound, on/off while
cooling, tau ``AC_REBOUND_TAU_MINUTES``) tracks that offset; the room gets
beta_f * (charge - cooling) on top, so beta_c is the cooling rate of the whole
room and alpha the loss of the whole room.

RCModel solves the ODE analytically (exact for constant inputs over a time step).
ThermalEKF learns alpha, beta_h, beta_c, beta_s, beta_o, beta_f online from
temperature measurements using an Extended Kalman Filter with augmented state
[T, alpha, beta_h, beta_c, beta_s, beta_o, beta_f].
RoomModelManager provides per-room model access for the coordinator.
"""

from __future__ import annotations

import logging
import math
import time
from typing import Any

from ..const import (
    ANCILLARY_INNOV_EMA_ALPHA,
    ANCILLARY_SRC_MODEL_MAX,
    CAPACITY_EXCITATION_MIN_K,
    CAPACITY_FLOOR_FRACTION,
    COOL_CAPACITY_T_REF_C,
    HEAT_CAPACITY_T_REF_C,
    INT_DT_REF_K,
    INT_EXCITATION_EMA_ALPHA,
    INT_EXCITATION_MIN_K,
    LADDER_MIN_UPDATES,
    LADDER_PARSIMONY_K,
    LADDER_SWITCH_HOLD,
    LADDER_TOLERANCE_ABS,
    LADDER_TOLERANCE_REL,
    PRIOR_RHC_LEGACY_HEATER_W,
    RESIDUAL_SCALE_EMA_ALPHA,
    RESIDUAL_SCALE_MAX,
    RESIDUAL_SCALE_MIN,
    RESIDUAL_SCALE_PRIOR_WEIGHT,
    RESIDUAL_TAU_MAX,
    RESIDUAL_TAU_MIN,
    SETTLING_WINDOW_MIN,
    WEATHER_BOUNDS,
    WEATHER_CHANNELS,
    WEATHER_COLLAPSE_RATE,
    WEATHER_COLLAPSE_Z,
    WEATHER_P_INIT_SIGMA,
    WEATHER_Q,
)
from ..utils.weather_features import weather_drive as compute_weather_drive
from ..utils.weather_features import weather_features

_LOGGER = logging.getLogger(__name__)


def interior_regressor(delta_k: float, law: str) -> float:
    """Per-boundary regressor of the interior exchange, multiplied by a g in 1/h.

    ``linear``: the temperature difference itself (opaque walls, closed door
    leaks). ``power_law``: the two-zone exchange through an opening moves air
    ~sqrt(|ΔT|), so heat flow goes like ΔT·√(|ΔT|/ΔT_ref); normalizing by
    INT_DT_REF_K keeps g in the numeric range of the linear coefficients.
    """
    if law == "power_law":
        return delta_k * math.sqrt(abs(delta_k) / INT_DT_REF_K)
    return delta_k


def _boundary_kind(channel_id: str) -> str:
    """Kind key of a boundary channel, from its id suffix."""
    if channel_id.endswith(":o"):
        return "door_open"
    if channel_id.endswith(":c"):
        return "door_closed"
    return "opening"


def interior_drive(
    t_room: float, interior: list[tuple[float, float, str, float | list[float]]], block: int = 0
) -> float:
    """Total interior exchange drive in °C/h over (g0, delta, law, t_other) rows.

    The known nominal g0 plus the learned channel delta, both times the
    regressor of this room's current temperature against the neighbor's.
    ``t_other`` is either a persisted temperature or the zone-graph trajectory
    series (``block`` indexes it, clamped to the last point).
    """
    total = 0.0
    for g, d, law, t_j in interior:
        temp: float | None = t_j if isinstance(t_j, (int, float)) else None
        if isinstance(t_j, list):
            if not t_j:
                continue
            temp = t_j[min(block, len(t_j) - 1)]
        if temp is not None:
            total += (g + d) * interior_regressor(temp - t_room, law)
    return total


# ---------------------------------------------------------------------------
# RCModel -- deterministic first-order RC thermal model
# ---------------------------------------------------------------------------


class RCModel:
    """First-order RC thermal model with analytical solution.

    Models a room as a single thermal mass (capacitance C) losing heat to the
    outdoors through an effective conductance U, with optional active power Q.

    The ODE  dT/dt = (Q - U*(T - T_out)) / C  has the closed-form solution:

        T_eq = T_out + Q / U
        T(t) = T_eq + (T_0 - T_eq) * exp(-U * dt / C)

    where dt is in hours (matching Wh units for C).
    """

    DEFAULT_C: float = 2.0  # Wh/degC  -- thermal capacitance
    DEFAULT_U: float = 50.0  # W/degC   -- heat loss coefficient
    DEFAULT_Q_HEAT: float = 800.0  # W      -- heating power
    DEFAULT_Q_COOL: float = 1200.0  # W      -- cooling power
    DEFAULT_Q_SOLAR: float = 0.0  # degC/h per kW/m² GHI -- solar gain
    DEFAULT_Q_OCCUPANCY: float = 0.0  # degC/h -- occupancy heat gain
    DEFAULT_Q_FAST: float = 0.0  # degC/h -- air/mass offset of an AC room
    DEFAULT_Q_AUX: float = 0.0  # degC/h -- ancillary heat gain at full load

    def __init__(
        self,
        C: float = DEFAULT_C,
        U: float = DEFAULT_U,
        Q_heat: float = DEFAULT_Q_HEAT,
        Q_cool: float = DEFAULT_Q_COOL,
        Q_solar: float = DEFAULT_Q_SOLAR,
        Q_occupancy: float = DEFAULT_Q_OCCUPANCY,
        Q_fast: float = DEFAULT_Q_FAST,
        Q_aux: float = DEFAULT_Q_AUX,
        gamma_h: float = 0.0,
        gamma_c: float = 0.0,
        k_set_h: float = 0.0,
        k_set_c: float = 0.0,
        weather: dict[str, float] | None = None,
    ) -> None:
        self.C = C
        self.U = U
        self.Q_heat = Q_heat
        self.Q_cool = Q_cool
        self.Q_solar = Q_solar
        self.Q_occupancy = Q_occupancy
        self.Q_fast = Q_fast
        self.Q_aux = Q_aux
        # Response layers (complexity level 5), 0 = feature dark:
        # gamma_* K/h capacity lost per K of outdoor excess beyond the reference,
        # k_set_* fraction of a fresh run's drive absorbed into settling.
        self.gamma_h = gamma_h
        self.gamma_c = gamma_c
        self.k_set_h = k_set_h
        self.k_set_c = k_set_c
        # Learned weather channel coefficients (complexity level 7), by channel name.
        self.weather = dict(weather or {})

    def weather_drive(self, T_room: float, T_outdoor: float, weather: dict | None) -> float:
        """Forecast channel drive [degC/h] at the room and outdoor temperature."""
        if not self.weather or not weather:
            return 0.0
        return compute_weather_drive(self.weather, T_room, T_outdoor, weather)

    def delivered_heat_w(self, t_outdoor: float) -> float:
        """Maximal heat delivery at outdoor temp, after the capacity curve."""
        excess = max(0.0, HEAT_CAPACITY_T_REF_C - t_outdoor)
        ceiling = self.Q_heat - self.gamma_h * excess * self.C
        return max(CAPACITY_FLOOR_FRACTION * self.Q_heat, ceiling)

    def delivered_cool_w(self, t_outdoor: float) -> float:
        """Maximal cooling delivery at outdoor temp, after the capacity curve."""
        excess = max(0.0, t_outdoor - COOL_CAPACITY_T_REF_C)
        ceiling = self.Q_cool - self.gamma_c * excess * self.C
        return max(CAPACITY_FLOOR_FRACTION * self.Q_cool, ceiling)

    def settling_factor(self, q_active: float, run_age_min: float | None) -> float:
        """Fraction of a run's drive actually reaching the air at its age.

        (1 - kappa*(1 - s/S)^2): the freshest drive is most absorbed by the
        building mass, and it converges to full delivery at S minutes of age.
        """
        if run_age_min is None or run_age_min < 0.0 or run_age_min >= SETTLING_WINDOW_MIN:
            return 1.0
        d = (1.0 - run_age_min / SETTLING_WINDOW_MIN) ** 2
        kappa = self.k_set_h if q_active > 0.0 else self.k_set_c
        return max(0.0, 1.0 - kappa * d)

    def predict(
        self,
        T_room: float,
        T_outdoor: float,
        Q_active: float,
        dt_minutes: float,
        *,
        q_solar: float = 0.0,
        q_residual: float = 0.0,
        q_occupancy: float = 0.0,
        q_rebound: float | None = None,
        q_aux: float = 0.0,
        q_interior: float = 0.0,
        q_weather: float = 0.0,
        run_age_min: float | None = None,
    ) -> float:
        """Predict room temperature after *dt_minutes* using the analytical solution.

        Args:
            T_room: current room temperature [degC].
            T_outdoor: outdoor temperature [degC].
            Q_active: active power [W] (positive = heating, negative = cooling);
                the response layers cap it by the outdoor temperature's capacity
                curve and shrink a run younger than the settling window (level 5,
                ``run_age_min``).
            dt_minutes: time step in minutes.
            q_solar: normalized solar irradiance (GHI/1000, 0–1).
            q_residual: residual heat fraction from thermal mass (0–1).
            q_occupancy: occupancy signal (0 = unoccupied, 1 = occupied).
            q_rebound: mean AC rebound charge over the step under this step's action
                (residual_heat.mean_rebound). Adds Q_fast * (charge - 1) while cooling
                and Q_fast * charge otherwise. None: no air/mass term (callers that do
                not track the charge).
            q_aux: ancillary heat duty (0–1 of the declared full load).
            q_interior: interior boundary exchange drive [degC/h] (interior_drive of
                the room's bounds; the caller evaluates the regressor at T_room).
            q_weather: forecast channel drive [degC/h] (RCModel.weather_drive at
                T_room and the step's weather).
            run_age_min: how long the current heating/cooling run has been active;
                None = no settling term (callers that do not track the age).

        Returns:
            Predicted room temperature [degC], clamped to [0, 50].
        """
        if dt_minutes <= 0:
            return T_room
        dt_hours = dt_minutes / 60.0
        # Response layers (complexity level 5): the machine's outdoor-limited
        # ceiling, then the settling share of a young run's drive.
        if Q_active > 0.0:
            Q_active = min(Q_active, self.delivered_heat_w(T_outdoor))
            Q_active *= self.settling_factor(Q_active, run_age_min)
        elif Q_active < 0.0:
            Q_active = max(Q_active, -self.delivered_cool_w(T_outdoor))
            Q_active *= self.settling_factor(Q_active, run_age_min)
        # Residual heat: only contributes when HVAC is off (no double-counting)
        Q_residual = self.Q_heat * q_residual if Q_active == 0.0 and q_residual > 0 else 0.0
        Q_rebound = 0.0
        if q_rebound is not None:
            Q_rebound = self.Q_fast * (q_rebound - self.cooling_drive(Q_active))
        Q_total = (
            Q_active
            + self.Q_solar * q_solar
            + self.Q_occupancy * q_occupancy
            + self.Q_aux * q_aux
            + Q_residual
            + Q_rebound
            + q_interior * self.C
            + q_weather * self.C
        )
        # Equilibrium temperature: T_out + Q/U
        T_eq = T_outdoor + Q_total / self.U
        # Decay constant  (U/C has unit 1/h)
        decay = math.exp(-self.U * dt_hours / self.C)
        result = T_eq + (T_room - T_eq) * decay
        # Hard output clamp for safety
        return max(0.0, min(50.0, result))

    @staticmethod
    def cooling_drive(Q_active: float) -> float:
        """Rebound drive of *Q_active*: 1 while cooling, else 0 (on/off, see residual_heat)."""
        return 1.0 if Q_active < 0.0 else 0.0

    def predict_window_open(
        self,
        T_room: float,
        T_outdoor: float,
        k_window: float,
        dt_minutes: float,
    ) -> float:
        """Predict temperature with window open (amplified heat exchange, Q=0).

        Uses U * k_window instead of U.  Works bidirectionally:
        winter (T_outdoor < T_room) gives cooling,
        summer (T_outdoor > T_room) gives warming.
        """
        if dt_minutes <= 0:
            return T_room
        dt_hours = dt_minutes / 60.0
        U_eff = self.U * k_window
        # Q=0 during window-open, so T_eq = T_outdoor
        T_eq = max(0.0, min(50.0, T_outdoor))
        decay = math.exp(-U_eff * dt_hours / self.C)
        result = T_eq + (T_room - T_eq) * decay
        return max(0.0, min(50.0, result))

    def predict_trajectory(
        self,
        T_room: float,
        T_outdoor_series: list[float],
        Q_active_series: list[float],
        dt_minutes: float,
        *,
        q_solar_series: list[float] | None = None,
        q_residual_series: list[float] | None = None,
        q_occupancy_series: list[float] | None = None,
        q_aux_series: list[float] | None = None,
    ) -> list[float]:
        """Predict a temperature trajectory over multiple time steps.

        Each entry in *T_outdoor_series* / *Q_active_series* represents the
        constant value over that step (zero-order hold).

        Args:
            T_room: initial room temperature [degC].
            T_outdoor_series: outdoor temps per step [degC].
            Q_active_series: active power per step [W].
            dt_minutes: duration of each step in minutes.
            q_solar_series: normalized solar irradiance per step (GHI/1000).
            q_residual_series: residual heat fraction per step (0–1).
            q_occupancy_series: occupancy signal per step (0 or 1).
            q_aux_series: ancillary heat duty per step (0–1).

        Returns:
            List of len(series) + 1 temperatures (including the initial value).
        """
        if len(T_outdoor_series) != len(Q_active_series):
            raise ValueError("T_outdoor_series and Q_active_series must have the same length")
        solar = q_solar_series or [0.0] * len(T_outdoor_series)
        residual = q_residual_series or [0.0] * len(T_outdoor_series)
        occupancy = q_occupancy_series or [0.0] * len(T_outdoor_series)
        aux = q_aux_series or [0.0] * len(T_outdoor_series)
        trajectory = [T_room]
        T = T_room
        for i, (T_out, Q) in enumerate(zip(T_outdoor_series, Q_active_series, strict=False)):
            qs = solar[i] if i < len(solar) else 0.0
            qr = residual[i] if i < len(residual) else 0.0
            qo = occupancy[i] if i < len(occupancy) else 0.0
            qa = aux[i] if i < len(aux) else 0.0
            T = self.predict(T, T_out, Q, dt_minutes, q_solar=qs, q_residual=qr, q_occupancy=qo, q_aux=qa)
            trajectory.append(T)
        return trajectory

    def to_dict(self) -> dict:
        """Serialize model parameters."""
        return {
            "C": self.C,
            "U": self.U,
            "Q_heat": self.Q_heat,
            "Q_cool": self.Q_cool,
            "Q_solar": self.Q_solar,
            "Q_occupancy": self.Q_occupancy,
            "Q_fast": self.Q_fast,
            "Q_aux": self.Q_aux,
            "weather": dict(self.weather),
        }

    @classmethod
    def from_dict(cls, data: dict) -> RCModel:
        """Restore model from a dict."""
        return cls(
            C=max(0.1, data.get("C", cls.DEFAULT_C)),
            U=max(0.1, data.get("U", cls.DEFAULT_U)),
            Q_heat=max(0.0, data.get("Q_heat", cls.DEFAULT_Q_HEAT)),
            Q_cool=max(0.0, data.get("Q_cool", cls.DEFAULT_Q_COOL)),
            Q_solar=max(0.0, data.get("Q_solar", cls.DEFAULT_Q_SOLAR)),
            Q_occupancy=max(0.0, data.get("Q_occupancy", cls.DEFAULT_Q_OCCUPANCY)),
            Q_fast=max(0.0, data.get("Q_fast", cls.DEFAULT_Q_FAST)),
            Q_aux=max(0.0, data.get("Q_aux", cls.DEFAULT_Q_AUX)),
            weather={
                str(k): float(v)
                for k, v in (data.get("weather") or {}).items()
                if isinstance(k, str) and isinstance(v, (int, float)) and not isinstance(v, bool)
            },
        )

    def __repr__(self) -> str:
        return (
            f"RCModel(C={self.C:.2f}, U={self.U:.2f}, "
            f"Q_heat={self.Q_heat:.0f}, Q_cool={self.Q_cool:.0f}, "
            f"Q_solar={self.Q_solar:.1f}, Q_occupancy={self.Q_occupancy:.1f}, "
            f"Q_fast={self.Q_fast:.1f}, Q_aux={self.Q_aux:.1f})"
        )


# ---------------------------------------------------------------------------
# ThermalEKF -- Extended Kalman Filter for online RC parameter learning
# ---------------------------------------------------------------------------


CONFIDENCE_HISTORY_DAYS = 60  # daily confidence snapshots kept per room


def _load_history_entry(e: list) -> list:
    """One stored day; entries from before the forecast error carry four fields."""
    error = e[4] if len(e) >= 6 and isinstance(e[4], (int, float)) else None
    steps = int(e[5]) if error is not None and isinstance(e[5], (int, float)) else 0
    return [e[0], float(e[1]), int(e[2]), bool(e[3]), None if error is None else float(error), steps]


class ThermalEKF:
    """Extended Kalman Filter for 1R1C thermal model.

    Augmented state vector x = [T, alpha, beta_h, beta_c, beta_s, beta_o, beta_f, beta_a…] where:
      T       = room temperature [degC]  (directly measured)
      alpha   = U/C  heat loss rate [1/h]
      beta_h  = Q_heat/C  heating rate [degC/h]
      beta_c  = Q_cool/C  cooling rate [degC/h]
      beta_s  = Q_solar/C  solar gain rate [degC/h per kW/m²]
      beta_o  = Q_occupancy/C  occupancy heat gain rate [degC/h]
      beta_f  = Q_fast/C  air/mass offset rate of an AC room [degC/h]
      beta_a… = Q_aux/C  ancillary heat gain rate [degC/h], one channel per aux
                input (n_aux=1: a nominal-weighted mix of the room's sources;
                n_aux=k: one channel per declared source)

    The EKF uses the analytical 1R1C solution for the predict step and
    a standard Kalman measurement update.  Parameters are modeled as
    random walks (constant + process noise), so they adapt slowly to
    changing building conditions.

    Mode-awareness is built into the Jacobian:
      - During idle, F[0][2]=F[0][3]=0 → heating/cooling params NOT updated
      - During heating, F[0][2]>0 → beta_h IS updated from heating data
      - During cooling, F[0][3]<0 → beta_c IS updated from cooling data
      - An aux channel is updated only while its signal is > 0

    References:
      - Bacher & Madsen (2011): RC model selection for buildings
      - Radecki & Hencey (2016): Online model estimation (arXiv:1601.02947)
      - Zamani et al. (2025): UKF for RC model estimation (PMC 11798724)
    """

    # Threshold below which we use the linearized model to avoid 1/alpha
    _ALPHA_SMALL: float = 0.01

    # Innovation outlier threshold (in standard deviations)
    _ANOMALY_SIGMA: float = 4.0
    # Factor to inflate R when an outlier is detected (soft reject)
    _ANOMALY_R_INFLATE: float = 100.0

    # Parameter bounds (C=1 normalization: alpha=U/C, beta=Q/C)
    _ALPHA_MIN: float = 0.005  # time constant up to 200 h (very heavy building)
    _ALPHA_MAX: float = 2.0  # time constant down to 30 min — defensive for residential rooms
    _BETA_H_MIN: float = 0.1  # very weak heater relative to thermal mass
    _BETA_H_MAX: float = 200.0  # powerful heater in lightweight room
    _BETA_C_MIN: float = 0.1
    _BETA_C_MAX: float = 300.0
    _BETA_S_MIN: float = 0.0  # interior rooms / north-facing → 0
    _BETA_S_MAX: float = 50.0  # large south-facing sunroom
    _BETA_O_MIN: float = 0.0  # no occupancy gain
    _BETA_O_MAX: float = 20.0  # large occupancy gain (many people / small room)
    _BETA_F_MIN: float = 0.0  # no air/mass offset (AC blows into a heavy, well-mixed room)
    _BETA_F_MAX: float = 300.0
    _BETA_A_MIN: float = 0.0  # no ancillary gain (the room's declared sources never run, or none)
    _BETA_A_MAX: float = 50.0  # a big oven load in a small utility room (°C/h at full duty)

    # Default initial parameter values (C=1 normalization)
    _DEFAULT_ALPHA: float = 0.15  # ~7 h time constant (moderate residential room)
    _DEFAULT_BETA_H: float = 3.0  # moderate heater: T_eq = T_out + 20°C
    _DEFAULT_BETA_C: float = 4.0  # moderate AC
    _DEFAULT_BETA_S: float = 0.5  # small initial solar gain; learns from data
    _DEFAULT_BETA_O: float = 0.3  # ~100W body heat, C=1 normalized
    _DEFAULT_BETA_F: float = RCModel.DEFAULT_Q_FAST
    _DEFAULT_BETA_A: float = RCModel.DEFAULT_Q_AUX  # until the user declares sources and data arrives

    # Process noise (diagonal of Q_noise matrix)
    # Higher values keep the filter adaptive; lower values freeze parameters.
    # Note: beta_h/beta_c/beta_s noise is mode-gated in _predict_step —
    # only applied when the parameter is observable (Jacobian F[0][i] ≠ 0).
    _Q_T: float = 0.01  # unmodeled disturbances (~0.1 degC/step)
    _Q_ALPHA: float = 0.0005  # building property drift (slow: seasonal, insulation)
    _Q_BETA_H: float = 0.005  # HVAC power drift (5x previous)
    _Q_BETA_C: float = 0.005  # HVAC power drift (5x previous)
    _Q_BETA_S: float = 0.002  # solar gain drift
    _Q_BETA_O: float = 0.002  # occupancy gain drift
    _Q_BETA_F: float = 0.005  # same drift as beta_c
    _Q_BETA_A: float = 0.002  # occupancy-like: an appliance's leak share changes slowly
    _Q_DELTA_G: float = 0.0004  # interior boundary conductance drift (building property, like alpha)
    # Zero-shrinkage leak on interior deltas: an adjustment the data does not
    # actively support relaxes back toward the pooled default (no correction).
    # Interior channels sit on a weakly identified ridge (nearly constant
    # neighbors are collinear with alpha); without shrinkage the deltas wander
    # it and slowly rock the run/coast decisions of knife-edge rooms.
    # Half-life ~1 day at the 30 s cadence.
    _DELTA_DECAY: float = 2e-4
    # Hierarchical (partial pooling) prior: an edge's adjustment shrinks toward
    # the mean of its own kind across the house, not toward zero alone. Rooms
    # with sparse evidence borrow strength from every other room's doorway.
    _POOL_ALPHA: float = 0.05  # EMA weight for the building-wide kind mean
    # Response channel bounds (level 5): capacity slope per K of outdoor excess,
    # and the settling fraction of a fresh run's drive.
    _GAMMA_MIN: float = 0.0
    _GAMMA_H_MAX: float = 0.25
    _GAMMA_C_MAX: float = 0.15
    _KAPPA_MAX: float = 0.8
    # Response channels (level 5): fixed block [gamma_h, gamma_c, kappa_h, kappa_c]
    # after the aux channels. Gammas are K/h lost per K of outdoor excess (the
    # product beta*k, linear-in-parameter); kappas are the fraction of a fresh
    # run's drive absorbed into in-run settling.
    _Q_GAMMA: float = 2e-5  # slow drift, like a building property
    _Q_KAPPA: float = 2e-5
    _P_INIT_GAMMA_H: float = 4e-4  # sigma 0.02 K/h per K (kappa-free start)
    _P_INIT_GAMMA_C: float = 2.3e-4  # sigma 0.015
    _P_INIT_KAPPA: float = 0.01  # sigma 0.1 of the run's drive settling at age 0
    _P_INIT_DELTA_G_REL: float = 0.3  # channel uncertainty at attach: ±30% of the nominal conductance
    _DELTA_G_MIN: float = -0.5  # learned adjustment bounds (1/h); the floor also lifts to -g0
    _DELTA_G_MAX: float = 1.0

    # Measurement noise
    _R: float = 0.04  # sensor noise variance (0.2 degC std)

    # Initial covariance diagonal — sized to prevent first-update overshoot.
    # Rule: K = F*P_init / (F^2*P_init + R) should stay below ~1.0.
    _P_INIT_T: float = 0.5
    _P_INIT_ALPHA: float = 0.5  # σ≈0.7 around default 0.15
    _P_INIT_BETA: float = 50.0  # σ≈7 around default 3.0
    _P_INIT_BETA_S: float = 25.0  # σ≈5 around default 0.5
    _P_INIT_BETA_O: float = 10.0  # moderate initial uncertainty for occupancy
    _P_INIT_BETA_F: float = 100.0  # sigma 10 around the default 0 (sim: 3.5 kW split in 26 m², ~24)
    _P_INIT_BETA_A: float = 25.0  # sigma 5 around the default 0; priors seed it from declared watts

    # Window-open heat exchange multiplier
    _K_WINDOW_DEFAULT: float = 5.0  # initial: 5x faster than closed
    _K_WINDOW_MIN: float = 1.5  # must be at least somewhat faster
    _K_WINDOW_MAX: float = 50.0  # physical upper bound
    _K_WINDOW_EMA_ALPHA: float = 0.05  # EMA smoothing factor
    _K_WINDOW_MIN_DT: float = 0.25  # min dt (minutes) for learning
    _K_WINDOW_MIN_DELTA_T: float = 0.1  # min |T_outdoor - T_room| for learning

    # Base state dimensions: [T, alpha, beta_h, beta_c, beta_s, beta_o, beta_f]
    _N_BASE: int = 7
    # Fixed response block after the aux channels: [gamma_h, gamma_c, kappa_h, kappa_c]
    _N_RESP: int = 4
    # Fixed weather block after response and before the dynamic interior channels.
    _N_WEATHER: int = len(WEATHER_CHANNELS)

    @property
    def resp_start(self) -> int:
        """State index of the first response channel."""
        return self._N_BASE + self._n_aux

    @property
    def weather_start(self) -> int:
        """State index of the first weather channel."""
        return self._N_BASE + self._n_aux + self._N_RESP

    @property
    def int_start(self) -> int:
        """State index of the first interior delta channel (after aux + response + weather)."""
        return self._N_BASE + self._n_aux + self._N_RESP + self._N_WEATHER

    def __init__(self, T_init: float = 20.0, n_aux: int = 1, tier: int = 3) -> None:
        self._n_aux: int = max(1, int(n_aux))
        self._N: int = self._N_BASE + self._n_aux + self._N_RESP + self._N_WEATHER
        # Complexity level: 1 core (loss + hvac rates), 2 standard (+ sun, occupancy,
        # AC air lag), 3 ancillary (+ beta_a channels), 4 structure (+ interior
        # boundary deltas), 5 response (capacity gamma + settling kappa, the fixed
        # block). Inactive channels sit at 0 (so they contribute nothing to u),
        # get no Jacobian column (so no Kalman gain, no process noise), and a
        # derived lower-level model simply truncates.
        self._tier: int = max(1, min(3, int(tier)))
        self._x: list[float] = [
            T_init,
            self._DEFAULT_ALPHA,
            self._DEFAULT_BETA_H,
            self._DEFAULT_BETA_C,
            self._DEFAULT_BETA_S,
            self._DEFAULT_BETA_O,
            self._DEFAULT_BETA_F,
            *([self._DEFAULT_BETA_A] * self._n_aux),
            0.0,
            0.0,
            0.0,
            0.0,
            *([0.0] * self._N_WEATHER),
        ]
        if self._tier < 2:
            for i in (4, 5, 6):
                self._x[i] = 0.0
        diag = self._p_init_diag(self._n_aux)
        self._P: list[list[float]] = [[diag[i] if i == j else 0.0 for j in range(self._N)] for i in range(self._N)]
        self._n_updates: int = 0
        self._last_update_at: float | None = None  # Unix time of the last learning step
        self._n_heating: int = 0
        self._n_cooling: int = 0
        self._n_idle: int = 0
        self._applicable_modes: set[str] = {"heating", "cooling", "idle"}
        self._last_mode: str | None = None
        self._initialized: bool = False
        self._k_window: float = self._K_WINDOW_DEFAULT
        self._k_window_n: int = 0
        # Interior boundary channels (complexity level 4): one learned conductance
        # adjustment per edge, appended after the aux block. (edge_id, g0 1/h, law).
        self._int_sig: list[tuple[str, float, str]] = []
        self._int_ex: list[float] = []  # EMA of |T_neighbor - T_outdoor| per edge (excitation)
        # Transient per-transition boundary diagnostics for the level-6 joint
        # solver (RoomModelManager): regressor sensitivities from the last
        # predict step plus that step's innovation. Never persisted.
        self._last_boundary_diag: list[dict] = []
        self._last_innovation: float | None = None
        self._last_boundary_outlier: bool = False
        self.int_enabled: bool = False  # the manager lights channels at ceiling >= 4
        self.resp_enabled: bool = False  # the manager lights response at ceiling >= 5
        self.weather_enabled: bool = False  # the manager lights weather channels at ceiling >= 7
        self._weather_exc_last: list[bool] = [False] * self._N_WEATHER
        self._pooled: dict[str, float] = {}  # kind -> building-wide mean delta
        # Learned multiplier on the heating system's residual heat profile (ResidualHeatLearner)
        self._residual_scale: float = 1.0
        self._residual_scale_n: int = 0
        # Learned afterglow decay time in minutes, None until the first sample (profile's)
        self._residual_tau: float | None = None
        self._residual_tau_n: int = 0
        # One entry per local day for the analytics chart:
        # [iso_date, confidence, n_updates, rhc_active, mean_abs_error_k | None, error_steps]
        self._confidence_history: list[list] = []
        # |innovation| of the day's regular updates (outliers left out), folded into the entry
        self._err_day: str | None = None
        self._err_sum: float = 0.0
        self._err_n: int = 0
        # EMA of |innovation| over non-outlier updates (ANCILLARY_INNOV_EMA_ALPHA):
        # RoomModelManager picks the active estimator with it (aggregate vs per-source aux).
        self._innov_ema: float | None = None
        # Squared-innovation EMA and the measurement's own variance EMA: together they
        # give the fit share (1 - innov²/var, R² of the one-step prediction) the settings
        # table shows per complexity level.
        self._innov2_ema: float | None = None
        self._meas_ema: float | None = None
        self._meas_var_ema: float = 0.0
        # Which states the last predict step could observe (F[0][i] != 0).
        self._excited: list[bool] = [True] * self._N
        # Set when a shadow model is bootstrapped from a fitter one: ladder
        # eligibility counts this model's own updates since that point.
        self.derived_at: int | None = None

    def _is_active(self, idx: int) -> bool:
        """Whether this state index is trainable at the model's complexity tier."""
        if idx in (1, 2, 3):
            return True
        if idx < self._N_BASE:
            return self._tier >= 2
        return self._tier >= 3

    @property
    def tier(self) -> int:
        """Complexity level this model was trained at (1 core, 2 standard, 3 ancillary)."""
        return self._tier

    @classmethod
    def _p_init_diag(cls, n_aux: int = 1) -> list[float]:
        return [
            cls._P_INIT_T,
            cls._P_INIT_ALPHA,
            cls._P_INIT_BETA,
            cls._P_INIT_BETA,
            cls._P_INIT_BETA_S,
            cls._P_INIT_BETA_O,
            cls._P_INIT_BETA_F,
            *([cls._P_INIT_BETA_A] * max(1, n_aux)),
            cls._P_INIT_GAMMA_H,
            cls._P_INIT_GAMMA_C,
            cls._P_INIT_KAPPA,
            cls._P_INIT_KAPPA,
            *[WEATHER_P_INIT_SIGMA[name] ** 2 for name in WEATHER_CHANNELS],
        ]

    # -- public API ----------------------------------------------------------

    @property
    def confidence(self) -> float:
        """Model reliability, 0.0 to 1.0.

        Multi-factor confidence that reflects actual model readiness:
        1. Data factor: how close to RHC-ready sample counts
        2. Accuracy factor: prediction std mapped relative to RHC threshold

        Combined as: 0.3 * data_factor + 0.7 * data_factor * accuracy_factor
        Data alone gives up to 30% (we have samples, model is learning).
        Accuracy multiplied by data adds the remaining 70%.

        This produces a meaningful 0-100% range:
        - 0%: no data
        - ~10-30%: learning (some data, covariance still wide)
        - ~40-60%: improving (enough idle data, active data growing)
        - ~80-100%: RHC-ready (enough data + accurate predictions)
        """
        if self._n_updates < 3:
            return 0.0

        # --- Data factor (0..1) ---
        # Mirrors RHC data gates: MIN_IDLE_UPDATES=60, MIN_ACTIVE_UPDATES=20.
        # Each update covers ~3 min (EKF_UPDATE_MIN_DT), so thresholds
        # correspond to ~3 h idle + ~1 h active real time.
        idle_frac = min(self._n_idle / 60.0, 1.0)

        # Active data: average across modes that this room can use
        active_fracs: list[float] = []
        if self._n_heating >= 2:
            active_fracs.append(min(self._n_heating / 20.0, 1.0))
        if self._n_cooling >= 2:
            active_fracs.append(min(self._n_cooling / 20.0, 1.0))
        if active_fracs:
            active_frac = sum(active_fracs) / len(active_fracs)
        else:
            # No active mode data yet — cap active contribution at 0
            active_frac = 0.0

        data_factor = 0.5 * idle_frac + 0.5 * active_frac

        # --- Accuracy factor (0..1) ---
        # Map weighted prediction std from [noise_floor, rhc_threshold] to [1.0, 0.0]
        # Realistic noise floor: the minimum achievable prediction std
        # accounts for process noise (Q_T), sensor noise (R → P[0][0]),
        # and parameter cross-coupling.  Simulations show ~0.20-0.21°C
        # as the converged minimum at standard operating points.
        noise_floor = 0.20
        rhc_threshold = 0.5  # RHC activation threshold

        # Frequency-weighted prediction std: each mode's contribution is
        # proportional to its sample count.  This prevents a rarely-used mode
        # (e.g. cooling in a heating-dominant climate) from capping the entire
        # accuracy metric via an unlearned parameter with wide covariance.
        std_weights: list[tuple[int, float]] = [
            (max(self._n_idle, 1), self.prediction_std(0.0, 20.0, 15.0, 5.0)),
        ]
        if self._n_heating >= 2:
            std_weights.append((self._n_heating, self.prediction_std(self._x[2], 20.0, 10.0, 5.0)))
        if self._n_cooling >= 2:
            std_weights.append((self._n_cooling, self.prediction_std(-self._x[3], 20.0, 25.0, 5.0)))
        total_w = sum(w for w, _ in std_weights)
        weighted_std = sum(w / total_w * s for w, s in std_weights)

        if weighted_std <= noise_floor:
            accuracy_factor = 1.0
        elif weighted_std >= rhc_threshold:
            accuracy_factor = 0.0
        else:
            accuracy_factor = 1.0 - (weighted_std - noise_floor) / (rhc_threshold - noise_floor)

        # Data alone contributes up to 30%, accuracy adds remaining 70%
        return data_factor * (0.3 + 0.7 * accuracy_factor)

    def prediction_std(
        self,
        Q_active: float,
        T_room: float,
        T_outdoor: float,
        dt_minutes: float,
        *,
        q_solar: float = 0.0,
        q_residual: float = 0.0,
        q_occupancy: float = 0.0,
        q_aux: float | list[float] = 0.0,
    ) -> float:
        """Prediction uncertainty in degC for a given operating point.

        Propagates the covariance matrix through the Jacobian to compute
        the temperature prediction variance at dt_minutes ahead.
        """
        if dt_minutes <= 0:
            return math.sqrt(max(self._P[0][0], 0.0))

        mode = "idle"
        if Q_active > 0:
            mode = "heating"
        elif Q_active < 0:
            mode = "cooling"

        dt_h = dt_minutes / 60.0
        alpha = self._x[1]
        u = self._mode_to_u(mode)
        F = self._compute_jacobian(
            T_room,
            alpha,
            u,
            T_outdoor,
            dt_h,
            mode,
            q_solar=q_solar,
            q_residual=q_residual,
            q_occupancy=q_occupancy,
            q_aux=self._normalize_aux(q_aux),
        )

        # P_pred = F @ P @ F^T + Q_noise (only need element [0][0])
        # Compute F[0,:] @ P
        FP_row = [sum(F[0][k] * self._P[k][j] for k in range(self._N)) for j in range(self._N)]
        # Compute FP_row @ F[0,:]^T = F[0,:] @ P @ F[0,:]^T
        var = sum(FP_row[j] * F[0][j] for j in range(self._N))
        var += self._Q_T  # add process noise
        return math.sqrt(max(var, 0.0))

    @property
    def k_window(self) -> float:
        """Learned window heat-exchange multiplier."""
        return self._k_window

    @property
    def innovation_ema(self) -> float | None:
        """EMA of |innovation| over non-outlier updates, None before the first one."""
        return self._innov_ema

    @property
    def r2(self) -> float | None:
        """Share of the room's measured movement this model explains, 0-1.

        1 - (innovation variance EMA / measurement variance EMA) over recent
        non-outlier updates: one-step R². None until there is signal to speak
        of (a room that never moves has no fit to grade).
        """
        if self._innov2_ema is None or self._meas_var_ema <= 0.01:
            return None
        return max(0.0, min(1.0, 1.0 - self._innov2_ema / self._meas_var_ema))

    @property
    def n_aux(self) -> int:
        """Number of ancillary heat channels in the state."""
        return self._n_aux

    @property
    def residual_scale_n(self) -> int:
        """Afterglow samples the scale has learned from (0 = the profile's guess)."""
        return self._residual_scale_n

    @property
    def residual_scale(self) -> float:
        """Learned multiplier on the heating system's residual heat profile."""
        return self._residual_scale

    def update_residual_scale(self, sample: float) -> None:
        """Fold one observed residual scale (``ResidualHeatLearner``) into the learned one.

        The profile counts as ``RESIDUAL_SCALE_PRIOR_WEIGHT`` earlier samples, so the first
        samples move the scale by their share of the evidence (a running mean with the
        profile), then by ``RESIDUAL_SCALE_EMA_ALPHA``. A single run disturbed by something
        the model does not know (a shower, an oven) moves it little.
        """
        if not math.isfinite(sample):
            return
        sample = max(RESIDUAL_SCALE_MIN, min(RESIDUAL_SCALE_MAX, sample))
        alpha = max(RESIDUAL_SCALE_EMA_ALPHA, 1.0 / (RESIDUAL_SCALE_PRIOR_WEIGHT + self._residual_scale_n + 1))
        self._residual_scale += alpha * (sample - self._residual_scale)
        self._residual_scale_n += 1

    @property
    def residual_tau(self) -> float | None:
        """Learned afterglow decay time in minutes, None while the profile's applies."""
        return self._residual_tau

    def update_residual_tau(self, sample: float, profile_tau: float) -> None:
        """Fold one fitted decay time (``ResidualHeatLearner``) into the learned one.

        Weighed like the scale, in log space (decay times are ratios), with the
        profile's ``profile_tau`` as the prior. The scale is rescaled so the total heat
        the afterglow releases (scale x tau) stays what was learned: the scale's samples
        measured that total, the decay time only says how it spreads over time.
        """
        if not (math.isfinite(sample) and sample > 0 and profile_tau > 0):
            return
        sample = max(RESIDUAL_TAU_MIN, min(RESIDUAL_TAU_MAX, sample))
        old = self._residual_tau if self._residual_tau is not None else profile_tau
        alpha = max(RESIDUAL_SCALE_EMA_ALPHA, 1.0 / (RESIDUAL_SCALE_PRIOR_WEIGHT + self._residual_tau_n + 1))
        new = math.exp(math.log(old) + alpha * (math.log(sample) - math.log(old)))
        new = max(RESIDUAL_TAU_MIN, min(RESIDUAL_TAU_MAX, new))
        self._residual_scale = max(RESIDUAL_SCALE_MIN, min(RESIDUAL_SCALE_MAX, self._residual_scale * old / new))
        self._residual_tau = new
        self._residual_tau_n += 1

    def update_window_open(
        self,
        T_measured: float,
        T_outdoor: float,
        dt_minutes: float,
        *,
        learn_k_window: bool = True,
    ) -> None:
        """Track temperature state and optionally learn k_window during window-open.

        Always updates _x[0] so the EKF resumes with current temperature.
        When *learn_k_window* is True, also computes the observed heat loss
        rate and updates the k_window multiplier.
        """
        if dt_minutes < self._K_WINDOW_MIN_DT:
            return
        if not self._initialized:
            self._x[0] = T_measured
            self._initialized = True
            return

        T_prev = self._x[0]
        delta_T = T_prev - T_outdoor

        if not learn_k_window or abs(delta_T) < self._K_WINDOW_MIN_DELTA_T:
            self._x[0] = T_measured
            return

        # From analytical 1R1C solution with Q=0:
        # T_new = T_outdoor + (T_prev - T_outdoor) * exp(-alpha_obs * dt_h)
        # => ratio = (T_measured - T_outdoor) / (T_prev - T_outdoor) = exp(-alpha_obs * dt_h)
        dt_h = dt_minutes / 60.0
        ratio = (T_measured - T_outdoor) / delta_T

        # ratio must be in (0, 1) for a valid observation
        if ratio <= 0.01 or ratio >= 1.0:
            self._x[0] = T_measured
            return

        alpha_obs = -math.log(ratio) / dt_h
        alpha_normal = max(self._x[1], self._ALPHA_SMALL)

        k_obs = alpha_obs / alpha_normal
        k_obs = max(self._K_WINDOW_MIN, min(self._K_WINDOW_MAX, k_obs))

        if self._k_window_n == 0:
            self._k_window = k_obs
        else:
            ema = self._K_WINDOW_EMA_ALPHA
            self._k_window = ema * k_obs + (1.0 - ema) * self._k_window

        self._k_window_n += 1
        self._k_window = max(self._K_WINDOW_MIN, min(self._K_WINDOW_MAX, self._k_window))

        # Track temperature without updating EKF parameters
        self._x[0] = T_measured

    def set_applicable_modes(self, can_heat: bool, can_cool: bool) -> None:
        """Update which modes this room supports."""
        modes = {"idle"}
        if can_heat:
            modes.add("heating")
        if can_cool:
            modes.add("cooling")
        self._applicable_modes = modes

    def update(
        self,
        T_measured: float,
        T_outdoor: float,
        mode: str,
        dt_minutes: float,
        *,
        power_fraction: float = 1.0,
        q_solar: float = 0.0,
        q_residual: float = 0.0,
        q_occupancy: float = 0.0,
        q_rebound: float | None = None,
        q_aux: float | list[float] = 0.0,
        int_temps: dict[str, float] | None = None,
        set_age: float | None = None,
        weather: dict | None = None,
    ) -> None:
        """Run one full EKF cycle: predict then update with measurement.

        Args:
            T_measured: current room temperature measurement [degC].
            T_outdoor: outdoor temperature [degC].
            mode: mode active during the interval ('heating', 'cooling', 'idle').
            dt_minutes: time since last call [min].
            power_fraction: fraction of max heating/cooling power applied (0-1).
            q_solar: normalized solar irradiance (GHI/1000, 0–1).
            q_residual: residual heat fraction from thermal mass (0–1).
            q_occupancy: occupancy signal (0 = unoccupied, 1 = occupied).
            q_rebound: mean AC rebound charge over the interval (0-1); None
                leaves beta_f out (no charge tracked).
            q_aux: ancillary heat duty (0–1): one float for the aggregate
                channel, or one value per aux channel (padded/truncated).
            int_temps: interior boundary neighbor temperatures by edge id
                (complexity level 4); missing edges contribute nothing that step.
            set_age: minutes the current run has been active (complexity level 5
                settling); None leaves the settling regressor out.
        """
        if dt_minutes <= 0:
            return
        aux = self._normalize_aux(q_aux)

        # On first call, initialize temperature state from measurement
        if not self._initialized:
            self._x[0] = T_measured
            self._initialized = True
            self._last_mode = mode
            return

        # `mode` represents the mode during the accumulated batch (set by the
        # EkfTrainingManager on flush).  Using self._last_mode would lag by one
        # call and propagate the next batch with the previous batch's dynamics,
        # which is wrong at mode transitions (e.g. a heating → idle flush would
        # match a cooling measurement against a heating-dynamics prediction).
        predict_mode = mode
        dt_h = dt_minutes / 60.0

        self._last_boundary_diag = []
        self._last_innovation = None
        self._last_boundary_outlier = False

        # --- Predict step ---
        self._predict_step(
            T_outdoor,
            predict_mode,
            dt_h,
            power_fraction=power_fraction,
            q_solar=q_solar,
            q_residual=q_residual,
            q_occupancy=q_occupancy,
            q_rebound=q_rebound,
            q_aux=aux,
            int_temps=int_temps,
            set_age=set_age,
            weather=weather,
        )

        # --- Update step ---
        self._update_step(T_measured)

        # --- Collapse weather channels whose estimate is indistinguishable from zero ---
        self._collapse_weather_channels()

        # --- Enforce parameter bounds ---
        self._clamp_parameters()

        # --- Ensure P stays symmetric and PSD ---
        self._enforce_psd()

        # Update bookkeeping
        self._last_mode = mode
        self._n_updates += 1
        self._last_update_at = time.time()
        if predict_mode == "heating":
            self._n_heating += 1
        elif predict_mode == "cooling":
            self._n_cooling += 1
        else:
            self._n_idle += 1

    def sync_temperature(self, T_measured: float) -> None:
        """Set the temperature state to a measurement without learning from the jump."""
        self._x[0] = T_measured
        self._initialized = True

    def seed_priors(self, q_heat_w: float | None, q_cool_w: float | None, q_aux_w: float | None = None) -> bool:
        """Seed the heater-size prior, as long as no observation has come in.

        The RHC plans from these betas while the model is still uncalibrated, so
        a compressor room can run gentle stand-in control instead of bang-bang.
        Watts map through the same implicit room capacity as the default prior
        (beta_h 3.0 °C/h ↔ 800 W), keeping rooms that set nothing unchanged.
        Once real observations have trained the filter, this is a no-op: the
        learned value is the truth. ``q_aux_w`` seeds the aggregate ancillary
        channel with the room's declared total load.
        """
        if self._n_updates:
            return False
        per_w = self._DEFAULT_BETA_H / PRIOR_RHC_LEGACY_HEATER_W
        changed = False
        for idx, q_w, lo, hi in (
            (2, q_heat_w, self._BETA_H_MIN, self._BETA_H_MAX),
            (3, q_cool_w, self._BETA_C_MIN, self._BETA_C_MAX),
            (7, q_aux_w, self._BETA_A_MIN, self._BETA_A_MAX),
        ):
            if q_w is None or not self._is_active(idx):
                continue
            beta = float(min(max(float(q_w) * per_w, lo), hi))
            if abs(self._x[idx] - beta) > 1e-9:
                self._x[idx] = beta
                changed = True
        return changed

    def seed_aux_priors(self, nominal_ws: list[float]) -> bool:
        """Seed per-source aux channels from their declared watts, before any observation.

        The same implicit-capacity W→°C/h map as ``seed_priors``, so a source
        that never runs still plans with its nominal size instead of zero.
        Extra sources beyond the state channels are left out.
        """
        if self._n_updates or self._tier < 3:
            return False
        per_w = self._DEFAULT_BETA_H / PRIOR_RHC_LEGACY_HEATER_W
        changed = False
        for i, q_w in enumerate(nominal_ws[: self._n_aux]):
            beta = float(min(max(float(q_w) * per_w, self._BETA_A_MIN), self._BETA_A_MAX))
            idx = self._N_BASE + i
            if abs(self._x[idx] - beta) > 1e-9:
                self._x[idx] = beta
                changed = True
        return changed

    def get_model(self) -> RCModel:
        """Extract an RCModel (C=1 normalization) for the RHC optimizer.

        Since only ratios alpha=U/C, beta=Q/C are identifiable, we set C=1
        and map: U=alpha, Q_heat=beta_h, Q_cool=beta_c, Q_solar=beta_s.
        The resulting RCModel gives identical predictions.

        ``Q_aux`` is the sum of the aux channels: the caller's ``q_aux`` signal
        then carries the duty mix (aggregate mix for a single-channel model,
        beta-weighted mix for a per-source one - see
        ``RoomModelManager.effective_aux_q``), so the product reproduces the
        total ancillary gain either way.
        """
        r = self.resp_start
        resp = self._x[r : r + self._N_RESP] if self.resp_enabled else [0.0] * self._N_RESP
        w_base = self.weather_start
        weather = {name: self._x[w_base + j] for j, name in enumerate(WEATHER_CHANNELS)} if self.weather_enabled else {}
        return RCModel(
            C=1.0,
            U=max(self._x[1], self._ALPHA_MIN),
            Q_heat=max(self._x[2], 0.0),
            Q_cool=max(self._x[3], 0.0),
            Q_solar=max(self._x[4], 0.0),
            Q_occupancy=max(self._x[5], 0.0),
            Q_fast=max(self._x[6], 0.0),
            Q_aux=max(sum(self._x[self._N_BASE : r]), 0.0),
            gamma_h=max(resp[0], 0.0),
            gamma_c=max(resp[1], 0.0),
            k_set_h=min(max(resp[2], 0.0), 1.0),
            k_set_c=min(max(resp[3], 0.0), 1.0),
            weather=weather,
        )

    def weather_channels(self) -> dict[str, dict[str, float | bool]]:
        """Weather channel diagnostics: learned value, std, z-score, last excitation."""
        base = self.weather_start
        out: dict[str, dict[str, float | bool]] = {}
        for j, name in enumerate(WEATHER_CHANNELS):
            k = base + j
            if k >= self._N:
                continue
            val = self._x[k]
            std = math.sqrt(max(self._P[k][k], 0.0))
            out[name] = {
                "value": round(val, 5),
                "std": round(std, 5),
                "z": round(abs(val) / std, 3) if std > 0 else 0.0,
                "excited": bool(self._weather_exc_last[j]) if j < len(self._weather_exc_last) else False,
            }
        return out

    # -- EKF internals -------------------------------------------------------

    def _mode_to_u(self, mode: str) -> float:
        """Return the thermal input u from EKF state for the given mode."""
        if mode == "heating":
            return self._x[2]  # beta_h
        if mode == "cooling":
            return -self._x[3]  # -beta_c
        return 0.0

    def _normalize_aux(self, q_aux: float | list[float]) -> list[float]:
        """Aux channel duties as a list of exactly ``_n_aux`` values in [0, 1].

        A scalar feeds the aggregate channel only; a list is padded with zeros
        or truncated to the state layout. Negative readings clamp to 0.
        """
        if isinstance(q_aux, (int, float)):
            values: list[float] = [float(q_aux)]
        else:
            values = [float(v) for v in q_aux]
        values = [min(max(v, 0.0), 1.0) for v in values]
        values += [0.0] * (self._n_aux - len(values))
        return values[: self._n_aux]

    def _aux_drive(self, aux: list[float]) -> float:
        """Σ beta_aᵢ · qᵢ over the aux channels (the ancillary gain into u)."""
        return sum(self._x[self._N_BASE + i] * q for i, q in enumerate(aux))

    # -- interior boundary channels (complexity level 4) ------------------------

    @property
    def n_int(self) -> int:
        """Attached interior boundary channels."""
        return len(self._int_sig)

    def set_boundaries(self, sigs: list[tuple[str, float, str]]) -> bool:
        """Attach interior channels as ``(edge_id, nominal g 1/h, flow law)``.

        Surviving edges keep their learned delta, covariance and excitation;
        new channels start at zero delta (the nominal carries the term from day
        one), removed ones drop. Called every cycle: a stable config is a no-op.
        """
        if sigs == self._int_sig:
            return False
        base = self.int_start
        old_pos = {edge_id: k for k, (edge_id, _g, _l) in enumerate(self._int_sig)}
        old_x = self._x[base:]
        old_P = self._P
        deltas: list[float] = []
        ex: list[float] = []
        col_index: list[int] = []
        for edge_id, _g0, _law in sigs:
            k = old_pos.get(edge_id)
            if k is not None and k < len(old_x):
                deltas.append(old_x[k])
                ex.append(self._int_ex[k] if k < len(self._int_ex) else 0.0)
                col_index.append(base + k)
            else:
                deltas.append(0.0)
                ex.append(0.0)
                col_index.append(-1)
        idx = list(range(base)) + col_index
        P_new: list[list[float]] = []
        for i in idx:
            if i < 0:
                P_new.append([0.0] * len(idx))
            else:
                row_src = old_P[i] if i < len(old_P) else []
                P_new.append([row_src[j] if 0 <= j < len(row_src) else 0.0 for j in idx])
        for k, (_edge_id, g0, _law) in enumerate(sigs):
            if col_index[k] < 0:
                P_new[base + k][base + k] = max((self._P_INIT_DELTA_G_REL * g0) ** 2, 1e-6)
        self._x = self._x[:base] + deltas
        self._P = P_new
        self._N = base + len(sigs)
        self._int_sig = list(sigs)
        self._int_ex = ex
        return True

    def _int_active(self) -> bool:
        return self.int_enabled and bool(self._int_sig)

    def _int_learnable(self, r: list[float]) -> list[bool]:
        """Per channel: regressor carries signal AND the neighbor diverges from outdoors.

        An unheated hallway tracking the outdoor temperature makes the boundary
        term collinear with alpha: freeze its channel at zero then (plan §B7).
        """
        if not self.int_enabled:
            return [False] * len(r)
        return [reg != 0.0 and ex >= INT_EXCITATION_MIN_K for reg, ex in zip(r, self._int_ex, strict=False)]

    def interior_channels(self) -> list[tuple[str, float, str, float]]:
        """``(edge_id, nominal g 1/h, law, learned delta)`` for rollout views."""
        base = self.int_start
        return [
            (edge_id, g0, law, d)
            for (edge_id, g0, law), d in zip(self._int_sig, self._x[base : base + len(self._int_sig)], strict=False)
        ]

    @staticmethod
    def _fast_regressor(mode: str, q_rebound: float | None) -> float:
        """Charge minus the cooling drive: < 0 while the AC pulls the air down, > 0 after it stops.

        The drive is on/off, not the power fraction: an AC's compressor follows its
        own sensor, a low proportional setpoint still runs it near full power.
        """
        if q_rebound is None:
            return 0.0
        return q_rebound - (1.0 if mode == "cooling" else 0.0)

    def _state_transition(self, T: float, alpha: float, u: float, T_out: float, dt_h: float) -> float:
        """Compute predicted temperature using the analytical 1R1C solution.

        Uses linearized (Euler) form when alpha is very small to avoid
        division-by-zero in T_eq = T_out + u/alpha.
        """
        if abs(alpha) < self._ALPHA_SMALL:
            return T + dt_h * (u - alpha * (T - T_out))
        T_eq = T_out + u / alpha
        decay = math.exp(-alpha * dt_h)
        return T_eq + (T - T_eq) * decay

    def _compute_jacobian(
        self,
        T: float,
        alpha: float,
        u: float,
        T_out: float,
        dt_h: float,
        mode: str,
        *,
        power_fraction: float = 1.0,
        q_solar: float = 0.0,
        q_residual: float = 0.0,
        q_occupancy: float = 0.0,
        q_rebound: float | None = None,
        q_aux: list[float] | None = None,
        int_r: list[float] | None = None,
        int_mask: list[bool] | None = None,
        resp_r: list[float] | None = None,
        resp_mask: list[bool] | None = None,
        weather_r: list[float] | None = None,
        weather_mask: list[bool] | None = None,
    ) -> list[list[float]]:
        """Compute the state-transition Jacobian.

        F[0][0] = dT_new/dT
        F[0][1] = dT_new/d_alpha
        F[0][2] = dT_new/d_beta_h  (nonzero during heating, or idle with residual)
        F[0][3] = dT_new/d_beta_c  (nonzero only during cooling)
        F[0][4] = dT_new/d_beta_s  (nonzero only when q_solar > 0)
        F[0][5] = dT_new/d_beta_o  (nonzero only when q_occupancy > 0)
        F[0][6] = dT_new/d_beta_f  (nonzero while the rebound charge differs from the cooling drive)
        F[0][7+j] = dT_new/d_beta_aᵢ  (nonzero only when the j-th aux signal is > 0)
        F[1..][1..] = I           (parameters are random walk)
        """
        N = self._N
        F: list[list[float]] = [[0.0] * N for _ in range(N)]
        for i in range(1, N):
            F[i][i] = 1.0
        fast = self._fast_regressor(mode, q_rebound)

        if abs(alpha) < self._ALPHA_SMALL:
            # Linearized (Euler) Jacobian
            F[0][0] = 1.0 - alpha * dt_h
            F[0][1] = -(T - T_out) * dt_h
            if mode == "heating":
                F[0][2] = power_fraction * dt_h
            elif mode == "cooling":
                F[0][3] = -power_fraction * dt_h
            elif mode == "idle" and q_residual > 0:
                F[0][2] = q_residual * dt_h
            # Levels 2+ model sun, occupancy and the AC air/mass lag; level 1 leaves
            # those columns zero so the channels neither learn nor move.
            if self._tier >= 2:
                F[0][6] = fast * dt_h
                # Solar: dT_new/d_beta_s = q_solar * dt_h
                F[0][4] = q_solar * dt_h
                # Occupancy: dT_new/d_beta_o = q_occupancy * dt_h
                F[0][5] = q_occupancy * dt_h
            # Aux: dT_new/d_beta_aᵢ = qᵢ * dt_h (level 3)
            if self._tier >= 3:
                for j, qv in enumerate(q_aux or ()):
                    F[0][self._N_BASE + j] = qv * dt_h
            # Weather: dT_new/d_theta_j = rⱼ * dt_h (level 7, excited channels only)
            for j, (reg, ok) in enumerate(zip(weather_r or (), weather_mask or (), strict=False)):
                if ok:
                    F[0][self.weather_start + j] = reg * dt_h
            # Interior: dT_new/d_delta_gⱼ = rⱼ * dt_h (level 4, learnable channels only)
            for j, (reg, ok) in enumerate(zip(int_r or (), int_mask or (), strict=False)):
                if ok:
                    F[0][self.int_start + j] = reg * dt_h
            # Response: dT_new/d[gamma_h, gamma_c, kappa_h, kappa_c] (level 5)
            for j, (reg, ok) in enumerate(zip(resp_r or (), resp_mask or (), strict=False)):
                if ok:
                    F[0][self.resp_start + j] = reg * dt_h
        else:
            decay = math.exp(-alpha * dt_h)
            one_minus_decay = 1.0 - decay
            F[0][0] = decay
            # dT_new/d_alpha (derived analytically, see plan for derivation)
            F[0][1] = -(u / (alpha * alpha)) * one_minus_decay - (T - T_out - u / alpha) * dt_h * decay
            if mode == "heating":
                F[0][2] = power_fraction * (1.0 / alpha) * one_minus_decay
            elif mode == "cooling":
                F[0][3] = -power_fraction * (1.0 / alpha) * one_minus_decay
            elif mode == "idle" and q_residual > 0:
                F[0][2] = q_residual * (1.0 / alpha) * one_minus_decay
            if self._tier >= 2:
                F[0][6] = fast * (1.0 / alpha) * one_minus_decay
                # Solar: dT_new/d_beta_s = q_solar * (1/alpha) * (1 - exp(-alpha*dt))
                F[0][4] = q_solar * (1.0 / alpha) * one_minus_decay
                # Occupancy: dT_new/d_beta_o = q_occupancy * (1/alpha) * (1 - exp(-alpha*dt))
                F[0][5] = q_occupancy * (1.0 / alpha) * one_minus_decay
            # Aux: dT_new/d_beta_aᵢ = qᵢ * (1/alpha) * (1 - exp(-alpha*dt)) (level 3)
            if self._tier >= 3:
                for j, qv in enumerate(q_aux or ()):
                    F[0][self._N_BASE + j] = qv * (1.0 / alpha) * one_minus_decay
            # Weather: same shape with the forecast channel regressor (level 7)
            for j, (reg, ok) in enumerate(zip(weather_r or (), weather_mask or (), strict=False)):
                if ok:
                    F[0][self.weather_start + j] = reg * (1.0 / alpha) * one_minus_decay
            # Interior: same shape with the boundary regressor (level 4)
            for j, (reg, ok) in enumerate(zip(int_r or (), int_mask or (), strict=False)):
                if ok:
                    F[0][self.int_start + j] = reg * (1.0 / alpha) * one_minus_decay
            # Response: same shape with the capacity/settling regressor (level 5)
            for j, (reg, ok) in enumerate(zip(resp_r or (), resp_mask or (), strict=False)):
                if ok:
                    F[0][self.resp_start + j] = reg * (1.0 / alpha) * one_minus_decay
        return F

    def _predict_step(
        self,
        T_outdoor: float,
        mode: str,
        dt_h: float,
        *,
        power_fraction: float = 1.0,
        q_solar: float = 0.0,
        q_residual: float = 0.0,
        q_occupancy: float = 0.0,
        q_rebound: float | None = None,
        q_aux: list[float] | None = None,
        int_temps: dict[str, float] | None = None,
        set_age: float | None = None,
        weather: dict | None = None,
    ) -> None:
        """EKF predict: propagate state and covariance forward."""
        q_aux = q_aux or [0.0] * self._n_aux
        T, alpha, beta_h, beta_c, beta_s, beta_o, beta_f = self._x[: self._N_BASE]
        u_hvac = self._mode_to_u(mode) * power_fraction
        # Residual heat: during idle, thermal mass continues releasing stored energy
        u_residual = beta_h * q_residual if mode == "idle" and q_residual > 0 else 0.0
        # Air/mass offset of an AC room: extra drop while the AC charges it, rebound after
        fast = self._fast_regressor(mode, q_rebound)
        u_rebound = beta_f * fast
        # Occupancy heat: always additive (not mode-gated)
        u = u_hvac + beta_s * q_solar + beta_o * q_occupancy + u_residual + u_rebound + self._aux_drive(q_aux)
        # Interior boundaries (level 4). The known nominal folds exactly into the
        # exponential decay (linearize the power law at the pre-step state); the
        # learned deltas enter as additive drives with the regressor, keeping the
        # filter linear-in-parameter like every other beta channel.
        r_int: list[float] = []
        int_mask: list[bool] = []
        alpha_eff = alpha
        if self._int_active():
            temps = int_temps or {}
            base_i = self.int_start
            lam = 0.0
            kap = 0.0
            for j, (edge_id, g0, law) in enumerate(self._int_sig):
                t_j = temps.get(edge_id)
                if isinstance(t_j, (int, float)):
                    delta_k = t_j - T
                    h = interior_regressor(delta_k, law)
                    slope = 1.5 * math.sqrt(abs(delta_k) / INT_DT_REF_K) if law == "power_law" else 1.0
                    lam += g0 * slope
                    kap += g0 * (h + slope * T)
                    self._int_ex[j] += INT_EXCITATION_EMA_ALPHA * (abs(t_j - T_outdoor) - self._int_ex[j])
                    r_int.append(h)
                else:
                    r_int.append(0.0)
                d = self._x[base_i + j] if base_i + j < self._N else 0.0
                u += d * r_int[j]
            # Level-6 joint diagnostics: sensitivity of the predicted room
            # temperature to each boundary delta (1/h), with the delta this
            # step actually used. The manager consumes and clears this.
            if abs(alpha_eff) < self._ALPHA_SMALL:
                sens_factor = dt_h
            else:
                sens_factor = (1.0 - math.exp(-alpha_eff * dt_h)) / alpha_eff
            diag: list[dict] = []
            for j, (edge_id, g0, law) in enumerate(self._int_sig):
                t_j = temps.get(edge_id)
                if not isinstance(t_j, (int, float)):
                    continue
                diag.append(
                    {
                        "edge_id": edge_id,
                        "g0": g0,
                        "law": law,
                        "delta": self._x[base_i + j] if base_i + j < self._N else 0.0,
                        "regressor": r_int[j] if j < len(r_int) else 0.0,
                        "sensitivity": (r_int[j] if j < len(r_int) else 0.0) * sens_factor,
                        "t_neighbor": float(t_j),
                        "t_outdoor": float(T_outdoor),
                        "excitation": self._int_ex[j] if j < len(self._int_ex) else 0.0,
                    }
                )
            self._last_boundary_diag = diag
            int_mask = self._int_learnable(r_int)
            alpha_eff = alpha + lam
            u += kap - lam * T_outdoor
        # Response layers (level 5): the capacity gamma channels subtract
        # delivered K/h per K of outdoor excess (product beta*k, so one channel
        # stays linear-in-parameter), and the settling kappa channels hold back
        # a fraction of a fresh run's drive - the heat going into walls and
        # furniture before the air reads the sustained rise.
        resp_r: list[float] = []
        resp_mask: list[bool] = []
        if self.resp_enabled:
            r_base = self.resp_start
            excess_h = max(0.0, HEAT_CAPACITY_T_REF_C - T_outdoor)
            excess_c = max(0.0, T_outdoor - COOL_CAPACITY_T_REF_C)
            d_set = 0.0
            if set_age is not None and 0.0 <= set_age < SETTLING_WINDOW_MIN:
                d_set = (1.0 - set_age / SETTLING_WINDOW_MIN) ** 2
            regs: list[tuple[float, bool]] = [
                (-power_fraction * excess_h, mode == "heating" and excess_h > CAPACITY_EXCITATION_MIN_K),
                (power_fraction * excess_c, mode == "cooling" and excess_c > CAPACITY_EXCITATION_MIN_K),
                (-u_hvac * d_set, mode == "heating" and d_set > 0.0 and power_fraction > 0.0),
                (-u_hvac * d_set, mode == "cooling" and d_set > 0.0 and power_fraction > 0.0),
            ]
            for j, (reg, ok) in enumerate(regs):
                resp_r.append(reg)
                learnable = bool(ok and reg != 0.0)
                resp_mask.append(learnable)
                if learnable:
                    u += reg * self._x[r_base + j]
        # Weather channels (level 7): forecast-driven envelope and precipitation
        # drives. Regressors use the pre-step room temperature, exactly like the
        # interior regressors; each channel trains only while its driver is excited.
        weather_r: list[float] = [0.0] * self._N_WEATHER
        weather_mask: list[bool] = [False] * self._N_WEATHER
        if self.weather_enabled and weather:
            w_regs, w_exc = weather_features(T, T_outdoor, weather)
            w_base = self.weather_start
            for j, (reg, on) in enumerate(zip(w_regs, w_exc, strict=True)):
                weather_r[j] = reg
                weather_mask[j] = bool(on and reg != 0.0)
                if reg != 0.0 and w_base + j < self._N:
                    u += self._x[w_base + j] * reg
        self._weather_exc_last = list(weather_mask)

        # State prediction (analytical or linearized)
        T_new = self._state_transition(T, alpha_eff, u, T_outdoor, dt_h)
        self._x = [T_new, alpha, beta_h, beta_c, beta_s, beta_o, beta_f, *self._x[self._N_BASE :]]
        if self._int_sig:
            # Shrinkage toward the nominal (zero delta): unidentified adjustments
            # decay instead of wandering the alpha-collinear ridge.
            base_i = self.int_start
            for j, (edge_id, _g0, _law) in enumerate(self._int_sig):
                k = base_i + j
                if k < len(self._x):
                    # Partial pooling: a weakly identified edge drifts toward
                    # its kind's building-wide mean; with no pool that mean is
                    # zero (plain shrinkage toward the nominal).
                    target = self._pooled.get(_boundary_kind(edge_id), 0.0)
                    self._x[k] += self._DELTA_DECAY * (target - self._x[k])

        # Jacobian at current state
        F = self._compute_jacobian(
            T,
            alpha_eff,
            u,
            T_outdoor,
            dt_h,
            mode,
            power_fraction=power_fraction,
            q_solar=q_solar,
            q_residual=q_residual,
            q_occupancy=q_occupancy,
            q_rebound=q_rebound,
            q_aux=q_aux,
            int_r=r_int,
            int_mask=int_mask,
            resp_r=resp_r,
            resp_mask=resp_mask,
            weather_r=weather_r,
            weather_mask=weather_mask,
        )
        self._excited = [True, True] + [F[0][i] != 0.0 for i in range(2, self._N)]
        for j, m in enumerate(weather_mask):
            self._excited[self.weather_start + j] = m
        # Solar gain is learned from sunny steps without heating only: while
        # heating, the innovation is dominated by how far the emitter's real
        # output differs from beta_h * power_fraction, and beta_s would absorb it.
        solar_learnable = q_solar > 0 and mode != "heating" and self._tier >= 2
        self._excited[4] = solar_learnable
        # An aux channel is learnable only while its source delivers: a device
        # that is off says nothing about its gain, and letting unobservable
        # drift in (like beta_s at night) pegs it. Level 1 and 2 models keep the
        # channels dark entirely: frozen at zero, no drift.
        for j, qv in enumerate(q_aux):
            self._excited[self._N_BASE + j] = qv > 0.0 and self._tier >= 3

        # Covariance prediction: P = F @ P @ F^T + Q_noise
        N = self._N
        P = self._P
        # Mode-gated process noise: only add drift to parameters that are
        # currently observable (Jacobian F[0][i] ≠ 0).  Unobservable params
        # keep their variance frozen — inflating it without any measurement
        # to reduce it again just degrades confidence and destabilises the
        # correlated parameters (alpha ↔ beta_h coupling → time-constant
        # oscillation).
        alpha_ratio = max(alpha, self._ALPHA_MIN) / self._DEFAULT_ALPHA
        q_alpha = self._Q_ALPHA * min(1.0, alpha_ratio * alpha_ratio)
        Q = [
            self._Q_T,
            q_alpha,
            self._Q_BETA_H if (mode == "heating" or (mode == "idle" and q_residual > 0)) else 0.0,
            self._Q_BETA_C if mode == "cooling" else 0.0,
            self._Q_BETA_S if solar_learnable else 0.0,
            self._Q_BETA_O if (q_occupancy > 0 and self._tier >= 2) else 0.0,
            self._Q_BETA_F if (fast != 0.0 and self._tier >= 2) else 0.0,
            *[(self._Q_BETA_A if (qv > 0.0 and self._tier >= 3) else 0.0) for qv in q_aux],
            *[
                ((self._Q_GAMMA if j < 2 else self._Q_KAPPA) if m else 0.0)
                for j, m in enumerate(resp_mask if self.resp_enabled else [False] * self._N_RESP)
            ],
            *[WEATHER_Q if m else 0.0 for m in weather_mask],
            *[(self._Q_DELTA_G if m else 0.0) for m in (int_mask if self._int_active() else [False] * self.n_int)],
        ]

        # FP = F @ P
        FP = [[sum(F[i][k] * P[k][j] for k in range(N)) for j in range(N)] for i in range(N)]

        # P_new = FP @ F^T + diag(Q)
        P_new = [[0.0] * N for _ in range(N)]
        for i in range(N):
            for j in range(N):
                P_new[i][j] = sum(FP[i][k] * F[j][k] for k in range(N))
                if i == j:
                    P_new[i][j] += Q[i]

        self._P = P_new

    def _update_step(self, T_measured: float) -> None:
        """EKF update: correct state with measurement.

        Measurement model: H = [1, 0, 0, 0, 0, 0], so y = T_measured.
        """
        N = self._N
        P = self._P

        # Innovation
        y_pred = self._x[0]
        innovation = T_measured - y_pred

        # Innovation covariance: S = P[0][0] + R
        S = P[0][0] + self._R

        # Outlier detection via normalized innovation
        R_eff = self._R
        outlier = False
        if S > 0:
            norm_innov = abs(innovation) / math.sqrt(S)
            if norm_innov > self._ANOMALY_SIGMA:
                outlier = True
                _LOGGER.debug(
                    "EKF: outlier detected (innovation=%.2f, %.1f sigma), softening update",
                    innovation,
                    norm_innov,
                )
                R_eff = self._R * self._ANOMALY_R_INFLATE
                S = P[0][0] + R_eff
        self._last_innovation = innovation
        self._last_boundary_outlier = outlier
        if not outlier:
            self._err_sum += abs(innovation)
            self._err_n += 1
            # |innovation| EMA for estimator selection; outliers excluded: they say
            # something about the world, not about which model fits it better.
            sample = abs(innovation)
            if self._innov_ema is None:
                self._innov_ema = sample
            else:
                self._innov_ema += ANCILLARY_INNOV_EMA_ALPHA * (sample - self._innov_ema)
            # Fit share (R²) inputs: squared innovation against the measurement's
            # own variance, both EMA'd with the same window.
            ema = ANCILLARY_INNOV_EMA_ALPHA
            self._innov2_ema = (
                sample * sample
                if self._innov2_ema is None
                else self._innov2_ema + ema * (sample * sample - self._innov2_ema)
            )
            if self._meas_ema is None:
                self._meas_ema = T_measured
            else:
                delta = T_measured - self._meas_ema
                self._meas_ema += ema * delta
                self._meas_var_ema += ema * (delta * (T_measured - self._meas_ema) - self._meas_var_ema)

        if S < 1e-12:
            return  # Numerical safety

        # Kalman gain: K = P[:, 0] / S. Parameters the step could not observe
        # get no gain: otherwise their cross-covariance with T and alpha lets
        # every unmodelled disturbance leak into them (beta_s learned at night,
        # beta_h during plain idle; a windowless room ended up with beta_s ~4).
        K = [P[i][0] / S if self._excited[i] else 0.0 for i in range(N)]

        # State update: x = x + K * innovation
        for i in range(N):
            self._x[i] += K[i] * innovation

        # Joseph form (I - K H) P (I - K H)^T + K R K^T, valid for the gated gain,
        # plus the extra K R K^T this filter has always added; with the full
        # gain this reduces to the previous P - K P[0] + K R K^T.
        P_new = [
            [P[i][j] - K[i] * P[0][j] - P[i][0] * K[j] + K[i] * (P[0][0] + 2.0 * R_eff) * K[j] for j in range(N)]
            for i in range(N)
        ]

        self._P = P_new

    def _collapse_weather_channels(self) -> None:
        """Shrink weather coefficients that the data cannot tell from zero.

        A coefficient whose estimate is within WEATHER_COLLAPSE_Z standard
        deviations of zero only adds noise to the loss rate, so it moves toward
        zero at WEATHER_COLLAPSE_RATE per excited update. An established channel
        is left alone and survives gaps between weather events (rain, snow).
        """
        if not self.weather_enabled:
            return
        base = self.weather_start
        for j in range(self._N_WEATHER):
            k = base + j
            if k >= self._N or not self._weather_exc_last[j]:
                continue
            val = self._x[k]
            std = math.sqrt(max(self._P[k][k], 0.0))
            if std <= 0.0:
                continue
            z = abs(val) / std
            if z < WEATHER_COLLAPSE_Z:
                self._x[k] = val * (1.0 - WEATHER_COLLAPSE_RATE * (1.0 - z / WEATHER_COLLAPSE_Z))

    def _clamp_parameters(self) -> None:
        """Enforce physical bounds on parameters."""
        self._x[1] = max(self._ALPHA_MIN, min(self._ALPHA_MAX, self._x[1]))
        self._x[2] = max(self._BETA_H_MIN, min(self._BETA_H_MAX, self._x[2]))
        self._x[3] = max(self._BETA_C_MIN, min(self._BETA_C_MAX, self._x[3]))
        self._x[4] = max(self._BETA_S_MIN, min(self._BETA_S_MAX, self._x[4]))
        self._x[5] = max(self._BETA_O_MIN, min(self._BETA_O_MAX, self._x[5]))
        self._x[6] = max(self._BETA_F_MIN, min(self._BETA_F_MAX, self._x[6]))
        base = self._N_BASE + self._n_aux
        for i in range(self._N_BASE, min(base, self._N)):
            self._x[i] = max(self._BETA_A_MIN, min(self._BETA_A_MAX, self._x[i]))
        # Response block: capacity gammas and settling kappas stay physical.
        for i in range(self.resp_start, min(self.resp_start + self._N_RESP, self._N)):
            hi = (
                self._GAMMA_H_MAX
                if i == self.resp_start
                else self._GAMMA_C_MAX
                if i == self.resp_start + 1
                else self._KAPPA_MAX
            )
            lo = self._GAMMA_MIN if i < self.resp_start + 2 else 0.0
            self._x[i] = min(hi, max(lo, self._x[i]))
        # Weather channels: physical bounds per channel.
        w_base = self.weather_start
        for j, name in enumerate(WEATHER_CHANNELS):
            k = w_base + j
            if k < self._N:
                lo, hi = WEATHER_BOUNDS[name]
                self._x[k] = min(hi, max(lo, self._x[k]))
        int_base = self.int_start
        # Interior channels: adjustments around the nominal, and the effective
        # conductance g0 + delta never goes negative.
        for j, (_edge_id, g0, _law) in enumerate(self._int_sig):
            k = int_base + j
            if k < self._N:
                self._x[k] = min(self._DELTA_G_MAX, max(self._DELTA_G_MIN, -g0, self._x[k]))

    def _enforce_psd(self) -> None:
        """Enforce symmetry and positive semi-definiteness of P."""
        N = self._N
        P = self._P
        # Enforce symmetry
        for i in range(N):
            for j in range(i + 1, N):
                avg = (P[i][j] + P[j][i]) / 2.0
                P[i][j] = avg
                P[j][i] = avg
        # Enforce positive diagonal
        for i in range(N):
            if P[i][i] < 1e-10:
                P[i][i] = 1e-10

    @property
    def confidence_history(self) -> list[list]:
        """Daily confidence snapshots, oldest first."""
        return [list(entry) for entry in self._confidence_history]

    def _day_error(self) -> tuple[float | None, int]:
        if self._err_n == 0:
            return None, 0
        return round(self._err_sum / self._err_n, 4), self._err_n

    def note_confidence_day(self, day: str, rhc_active: bool) -> None:
        """Record today's confidence and forecast error; a later call on the same day replaces the entry."""
        history = self._confidence_history
        if self._err_day is not None and self._err_day != day:
            # Steps since the last note belong to the day that just ended
            if history and history[-1][0] == self._err_day:
                history[-1][4:6] = self._day_error()
            self._err_sum = 0.0
            self._err_n = 0
        self._err_day = day
        entry = [day, round(self.confidence, 3), self._n_updates, bool(rhc_active), *self._day_error()]
        if history and history[-1][0] == day:
            history[-1] = entry
        elif not history or history[-1][0] < day:
            history.append(entry)
            del history[: max(0, len(history) - CONFIDENCE_HISTORY_DAYS)]

    # -- serialization -------------------------------------------------------

    def to_dict(self) -> dict:
        """Serialize EKF state for persistence."""
        # ekf_version 11 inserts the fixed weather channel block between the
        # response block and the interior deltas. Version 10 is the layout
        # without it; older versions migrate through the legacy path.
        return {
            "ekf_version": 11,
            "tier": self._tier,
            "n_aux": self._n_aux,
            "int": [
                [edge_id, g0, law, ex] for (edge_id, g0, law), ex in zip(self._int_sig, self._int_ex, strict=False)
            ],
            "x": list(self._x),
            "P": [list(row) for row in self._P],
            "innov_ema": self._innov_ema,
            "fit": {
                "innov2": self._innov2_ema,
                "meas_ema": self._meas_ema,
                "meas_var": self._meas_var_ema,
            },
            "n_updates": self._n_updates,
            "last_update_at": self._last_update_at,
            "n_heating": self._n_heating,
            "n_cooling": self._n_cooling,
            "n_idle": self._n_idle,
            "applicable_modes": sorted(self._applicable_modes),
            "last_mode": self._last_mode,
            "initialized": self._initialized,
            "k_window": self._k_window,
            "k_window_n": self._k_window_n,
            "residual_scale": self._residual_scale,
            "residual_scale_n": self._residual_scale_n,
            "residual_tau": self._residual_tau,
            "residual_tau_n": self._residual_tau_n,
            "confidence_history": self.confidence_history,
            "forecast_error": {"day": self._err_day, "sum": self._err_sum, "n": self._err_n},
        }

    def boost_covariance(self, factor: float = 2.5) -> None:
        """Widen the parameter variances by *factor* to re-learn faster after a change in the room.

        P becomes S P S with S = diag(1, s_1..s_n): every correlation stays as learned and the
        temperature variance is left alone. A variance never grows past its initial value, so
        repeated calls stop there. (A floor at a share of the initial variance with plain
        off-diagonals made alpha ~400x as uncertain as learned while its correlations collapsed;
        a sensor-noise reading then moved alpha by its whole value.)
        """
        p_init = self._p_init_diag(self._n_aux)
        p_init += [max((self._P_INIT_DELTA_G_REL * g0) ** 2, 1e-6) for _e, g0, _l in self._int_sig]
        scale = [1.0]
        for i in range(1, self._N):
            var = self._P[i][i]
            target = min(var * factor, p_init[i])
            scale.append(math.sqrt(target / var) if var > 0 and target > var else 1.0)
        self._P = [[self._P[i][j] * scale[i] * scale[j] for j in range(self._N)] for i in range(self._N)]
        self._enforce_psd()

    @classmethod
    def from_dict(cls, data: dict) -> ThermalEKF:
        """Restore EKF from persisted data.

        Version 7 layouts carry the full aux state (n_aux channels). Older
        layouts (5D before beta_o, 6D before beta_f, beta_f side-channel) load
        as a single-channel aggregate model: learned parameters are kept, the
        missing ones and the aux channel start from their defaults.
        """
        ekf_version_raw = data.get("ekf_version", 0)
        ekf_version = ekf_version_raw if isinstance(ekf_version_raw, int) else 0
        n_aux = data.get("n_aux", 1) if ekf_version >= 7 else 1
        if not isinstance(n_aux, int) or not 1 <= n_aux <= 16:
            n_aux = 1
        tier = data.get("tier", 3) if ekf_version >= 8 else 3
        if not isinstance(tier, int) or not 1 <= tier <= 4:
            tier = 3
        ekf = cls(n_aux=n_aux, tier=tier)
        # v9 interior block: attach the channels before x/P are restored, so the
        # persisted state lands on the extended layout (deltas ride in x).
        if ekf_version >= 9:
            rows = data.get("int") or []
            sigs: list[tuple[str, float, str]] = []
            ex_vals: list[float] = []
            for row in rows if isinstance(rows, list) else []:
                if isinstance(row, list) and len(row) >= 3 and isinstance(row[0], str):
                    g0 = float(row[1]) if isinstance(row[1], (int, float)) else 0.0
                    sigs.append((row[0], g0, str(row[2])))
                    ex_vals.append(float(row[3]) if len(row) >= 4 and isinstance(row[3], (int, float)) else 0.0)
            if sigs:
                ekf.set_boundaries(sigs)
                ekf._int_ex = ex_vals + [0.0] * (len(sigs) - len(ex_vals))

        if ekf_version >= 7:
            x = data.get("x")
            fixed_old = ThermalEKF._N_BASE + ekf._n_aux + ThermalEKF._N_RESP
            if isinstance(x, list) and all(isinstance(v, (int, float)) for v in x) and cls._N_BASE < len(x) <= ekf._N:
                if ekf_version >= 11 and len(x) == ekf._N:
                    ekf._x = [float(v) for v in x]
                elif ekf_version == 10 and len(x) == ekf._N - ThermalEKF._N_WEATHER:
                    # v10 had no weather block between response and interior deltas.
                    ekf._x = (
                        [float(v) for v in x[:fixed_old]]
                        + [0.0] * ThermalEKF._N_WEATHER
                        + [float(v) for v in x[fixed_old:]]
                    )
                elif ekf_version >= 10:
                    pass  # length mismatch: keep fresh defaults rather than mapping a foreign layout
                else:
                    # Pre-response layouts: the v9 tail is aux + interior deltas,
                    # v8/v7 is aux only. Response and weather are inserted at their
                    # new offsets and the covariance restarts (the filter re-earns it).
                    aux_end = ThermalEKF._N_BASE + ekf._n_aux
                    old_int = [float(v) for v in x[aux_end:]] if ekf_version == 9 else []
                    ekf._x = (
                        [float(v) for v in x[:aux_end]] + [0.0] * (ThermalEKF._N_RESP + ThermalEKF._N_WEATHER) + old_int
                    )
                    ekf._x += [0.0] * (ekf._N - len(ekf._x))
            P = data.get("P")
            if (
                ekf_version == 10
                and isinstance(P, list)
                and len(P) == ekf._N - ThermalEKF._N_WEATHER
                and all(
                    isinstance(row, list) and len(row) == len(P) and all(isinstance(v, (int, float)) for v in row)
                    for row in P
                )
            ):
                # Remap v10 covariance around the inserted weather block.
                p_init = cls._p_init_diag(ekf._n_aux)
                n_old = len(P)
                n_new = ekf._N
                old_to_new = [i if i < fixed_old else i + ThermalEKF._N_WEATHER for i in range(n_old)]
                P_new = [[0.0] * n_new for _ in range(n_new)]
                for oi in range(n_old):
                    ni = old_to_new[oi]
                    for oj in range(n_old):
                        P_new[ni][old_to_new[oj]] = float(P[oi][oj])
                w_base = ekf.weather_start
                for j in range(ThermalEKF._N_WEATHER):
                    P_new[w_base + j][w_base + j] = p_init[w_base + j]
                ekf._P = P_new
            elif (
                isinstance(P, list)
                and len(P) == ekf._N
                and all(
                    isinstance(row, list) and len(row) == ekf._N and all(isinstance(v, (int, float)) for v in row)
                    for row in P
                )
            ):
                ekf._P = [[float(v) for v in row] for row in P]
            innov = data.get("innov_ema")
            if isinstance(innov, (int, float)):
                ekf._innov_ema = float(innov)
            fit = data.get("fit")
            if isinstance(fit, dict):
                i2 = fit.get("innov2")
                m0 = fit.get("meas_ema")
                mv = fit.get("meas_var")
                ekf._innov2_ema = float(i2) if isinstance(i2, (int, float)) else None
                ekf._meas_ema = float(m0) if isinstance(m0, (int, float)) else None
                ekf._meas_var_ema = float(mv) if isinstance(mv, (int, float)) else 0.0
        else:
            # Older layouts lack trailing parameters (5D: beta_o, 6D: beta_f); their
            # defaults are appended, so learned values are kept. The aux channel
            # (and any base parameter beyond 7) always starts from its default.
            defaults = [cls._DEFAULT_BETA_O, cls._DEFAULT_BETA_F]
            p_init = cls._p_init_diag(1)
            x = data.get("x")
            if isinstance(x, list) and 5 <= len(x) <= cls._N_BASE:
                ekf._x = list(x) + defaults[len(x) - 5 :]
                ekf._x += [cls._DEFAULT_BETA_A] * (ekf._N - len(ekf._x))
            P = data.get("P")
            if isinstance(P, list) and 5 <= len(P) <= cls._N_BASE and all(len(row) == len(P) for row in P):
                n_old = len(P)
                ekf._P = [list(row) + [0.0] * (ekf._N - n_old) for row in P]
                for i in range(n_old, ekf._N):
                    ekf._P.append([p_init[i] if j == i else 0.0 for j in range(ekf._N)])
            fast = data.get("beta_f")
            if (
                isinstance(fast, dict)
                and isinstance(fast.get("x"), (int, float))
                and isinstance(fast.get("P"), list)
                and len(fast["P"]) == cls._N_BASE
            ):
                ekf._x[6] = float(fast["x"])
                for j, value in enumerate(fast["P"]):
                    if isinstance(value, (int, float)):
                        ekf._P[6][j] = float(value)
                        ekf._P[j][6] = float(value)

        ekf._n_updates = data.get("n_updates", 0)
        last_update_at = data.get("last_update_at")
        ekf._last_update_at = float(last_update_at) if isinstance(last_update_at, (int, float)) else None
        ekf._n_heating = data.get("n_heating", 0)
        ekf._n_cooling = data.get("n_cooling", 0)
        ekf._n_idle = data.get("n_idle", 0)
        if "applicable_modes" in data:
            ekf._applicable_modes = set(data["applicable_modes"])
        ekf._last_mode = data.get("last_mode")
        ekf._initialized = data.get("initialized", ekf._n_updates > 0)
        ekf._k_window = data.get("k_window", cls._K_WINDOW_DEFAULT)
        ekf._k_window_n = data.get("k_window_n", 0)
        ekf._residual_scale = data.get("residual_scale", 1.0)
        ekf._residual_scale_n = data.get("residual_scale_n", 0)
        ekf._residual_tau = data.get("residual_tau")
        ekf._residual_tau_n = data.get("residual_tau_n", 0)
        history = data.get("confidence_history")
        if isinstance(history, list):
            ekf._confidence_history = [
                _load_history_entry(e)
                for e in history
                if isinstance(e, list) and len(e) >= 4 and isinstance(e[0], str) and isinstance(e[1], (int, float))
            ][-CONFIDENCE_HISTORY_DAYS:]
        err = data.get("forecast_error")
        if (
            isinstance(err, dict)
            and isinstance(err.get("day"), str)
            and isinstance(err.get("sum"), (int, float))
            and isinstance(err.get("n"), int)
        ):
            ekf._err_day = err["day"]
            ekf._err_sum = float(err["sum"])
            ekf._err_n = err["n"]
        # Recovery migrations for models with alpha pegged at the upper bound.
        # Such models cannot escape on their own: 4-sigma anomaly detection
        # soft-rejects the large innovations and cross-covariance pulls alpha
        # back to the bound after every predict step.  Reset all RC parameters
        # and their P block to defaults; keep counters, T-state, P[0][0],
        # modes and k_window so RHC data gates stay satisfied while the
        # accuracy gate self-throttles to bang-bang until the filter relearns.
        #
        # v<5 → v5 (#150 follow-up): first recovery for pre-#150 ghost-heating.
        # v<6 → v6 (#301): subsequent recovery for models that drifted back
        #   to the bound, e.g. due to outdoor-sensor fallback corruption
        #   (now prevented in the coordinator EKF training path).
        if ekf_version < 6 and ekf._x[1] >= cls._ALPHA_MAX * 0.99:
            cls._reset_rc_params_for_recovery(ekf, ekf_version)
        # Apply bounds in case stored data is out of range
        ekf._clamp_parameters()
        return ekf

    @classmethod
    def _reset_rc_params_for_recovery(cls, ekf: ThermalEKF, ekf_version: int) -> None:
        """Reset RC parameters and their P block to defaults.

        Used by load-time recovery migrations when alpha is pegged at the
        upper bound.  Preserves T-state, P[0][0], counters, modes and
        k_window.
        """
        legacy_alpha = ekf._x[1]
        ekf._x[1] = cls._DEFAULT_ALPHA
        ekf._x[2] = cls._DEFAULT_BETA_H
        ekf._x[3] = cls._DEFAULT_BETA_C
        ekf._x[4] = cls._DEFAULT_BETA_S
        ekf._x[5] = cls._DEFAULT_BETA_O
        ekf._x[6] = cls._DEFAULT_BETA_F
        for i in range(cls._N_BASE, len(ekf._x)):
            ekf._x[i] = cls._DEFAULT_BETA_A if i < cls._N_BASE + ekf._n_aux else 0.0
        ekf._innov_ema = None
        p_init_diag = cls._p_init_diag(ekf._n_aux)
        n = ekf._N
        for i in range(n):
            for j in range(n):
                if i != j:
                    ekf._P[i][j] = 0.0
            if i >= 1:
                ekf._P[i][i] = p_init_diag[i]
        _LOGGER.warning(
            "ThermalEKF: recovered from alpha pegged at upper bound "
            "(legacy ekf_version=%d, alpha=%.3f → reset to defaults). "
            "Predictions will improve over the next few hours as the filter relearns.",
            ekf_version,
            legacy_alpha,
        )

    def __repr__(self) -> str:
        base = self._N_BASE
        aux = ", ".join(f"beta_a{j}={v:.1f}" for j, v in enumerate(self._x[base : base + self._n_aux]))
        if self._int_sig:
            aux += ", " + ", ".join(
                f"dg[{e}]={d:.3f}" for (e, _g, _l), d in zip(self._int_sig, self._x[self.int_start :], strict=False)
            )
        r = base + self._n_aux
        aux += f", resp=({self._x[r]:.3f},{self._x[r + 1]:.3f},{self._x[r + 2]:.2f},{self._x[r + 3]:.2f})"
        return (
            f"ThermalEKF(T={self._x[0]:.1f}, alpha={self._x[1]:.2f}, "
            f"beta_h={self._x[2]:.1f}, beta_c={self._x[3]:.1f}, "
            f"beta_s={self._x[4]:.1f}, beta_o={self._x[5]:.1f}, beta_f={self._x[6]:.1f}, "
            f"{aux}, confidence={self.confidence:.2f}, n={self._n_updates})"
        )


class _SrcModel:
    """Per-source ancillary estimator shadowing a room's aggregate model.

    Trained on the same observations as the aggregate model but with one aux
    channel per declared source; ``sig`` is the source list (entity ids) it was
    built for and the model is rebuilt whenever that list changes.
    """

    __slots__ = ("sig", "est")

    def __init__(self, sig: tuple[str, ...], est: ThermalEKF) -> None:
        self.sig = sig
        self.est = est


# ---------------------------------------------------------------------------
# RoomModelManager -- per-room model management
# ---------------------------------------------------------------------------


class RoomModelManager:
    """Manages per-room ThermalEKF instances.

    Provides a simple facade so the coordinator can update observations and
    request predictions without worrying about per-room bookkeeping.

    Each room runs a complexity ladder of models on the same observation
    stream (Settings → Model complexity):

    - ``l1`` Core:      envelope loss + heating/cooling rates only
    - ``l2`` Standard:  + sun, occupancy, AC air/mass lag
    - ``agg`` Ancillary: + one aggregate ancillary heat channel (level 3)
    - ``src`` Ancillary per-source: level 3 with one heat channel per declared
      source; created while the room lists two to ``ANCILLARY_SRC_MODEL_MAX`` sources

    Ladder members below the full model are created only once the room's
    ceiling can use them (``set_ceiling``) and are bootstrapped from the
    aggregate model's current state, so lowering complexity never loses the
    lower view and raising it back does not start from zero. Every trained
    member keeps receiving every observation; the ceiling only gates which may
    serve. Serving follows accuracy with a parsimony rule: of the eligible
    members at or below the ceiling, the *simplest* whose innovation EMA is
    within tolerance of the best fit serves, switching at most once per
    ``LADDER_SWITCH_HOLD`` updates. Interior boundary channels (level 4) ride
    on the full models: at a ceiling of 4 they light up (nominal exchange plus
    a learned adjustment per edge); below it they stay dark and the loss keeps
    being absorbed into alpha, exactly as before the zone graph existed.
    """

    _LEVEL_ORDER = ("l1", "l2", "agg", "src")

    def __init__(self) -> None:
        self._estimators: dict[str, ThermalEKF] = {}
        self._src: dict[str, _SrcModel] = {}
        # Shadow models of the simpler levels, {area: {level: ThermalEKF}}
        self._simple: dict[str, dict[int, ThermalEKF]] = {}
        # Which ladder member serves: "l1" | "l2" | "agg" | "src"
        self._served: dict[str, str] = {}
        self._hold: dict[str, int] = {}
        self._ceiling: dict[str, int] = {}
        # Hierarchical prior: per-kind mean of learned interior deltas across
        # the house (M6), EMA-smoothed so one room cannot swing the pool.
        self._pool: dict[str, float] = {}
        self._pool_ready = False
        # Level 6 joint boundary solve: one shared conductance correction
        # (W/K) per physical boundary channel, estimated from every room's
        # residual innovations together (see _joint_observe). The per-room
        # EKFs keep training their independent deltas; the joint view only
        # serves interior rows for a room whose ceiling allows level 6 and
        # whose joint one-step score beats its independent score by the
        # ladder margin.
        self._c_ref: dict[str, float] = {}
        self._joint_channels: list[str] = []
        self._joint_nominal_wk: dict[str, float] = {}
        self._joint_delta_wk: dict[str, float] = {}
        self._joint_cov: list[list[float]] = []
        self._joint_scores: dict[str, dict[str, float]] = {}
        self._joint_served: dict[str, bool] = {}
        self._joint_hold: dict[str, int] = {}

    def get_room_ids(self) -> list[str]:
        """Return list of room IDs with learned models."""
        return list(self._estimators.keys())

    # -- ceiling -------------------------------------------------------------

    def set_ceiling(self, area_id: str, level: int) -> bool:
        """Cap the complexity level that may serve *area_id* (1..7).

        Returns True when the cap changed. All trained models keep training
        above the cap; the served pick is re-evaluated so an ineligible
        serving model hands over immediately. Level 4 lights the interior
        boundary channels of the full models: below the cap they stay dark
        and their heat exchange remains absorbed into alpha, as before.
        Level 6 additionally allows the joint boundary view to serve, and
        level 7 lights the weather forecast channels.
        """
        level = max(1, min(7, int(level)))
        changed = self._ceiling.get(area_id, 3) != level
        self._ceiling[area_id] = level
        if level < 6:
            self._joint_served[area_id] = False
        # Always sync the channel flags: a restored model starts with every
        # optional block dark even when its ceiling was persisted with it.
        sync_ests: list[ThermalEKF] = []
        agg_est = self._estimators.get(area_id)
        if agg_est is not None:
            sync_ests.append(agg_est)
        src_model = self._src.get(area_id)
        if src_model is not None:
            sync_ests.append(src_model.est)
        sync_ests.extend(self._simple.get(area_id, {}).values())
        for est in sync_ests:
            est.int_enabled = level >= 4
            est.resp_enabled = level >= 5
            est.weather_enabled = level >= 7
        if level < 3:
            # Shadows only exist while the cap can use them; the full model keeps
            # training regardless, so raising the cap back is instant.
            self._ensure_simple(area_id, 1)
            if level >= 2:
                self._ensure_simple(area_id, 2)
        if not changed:
            return False
        self._select(area_id)
        return True

    def get_ceiling(self, area_id: str) -> int:
        """The complexity ceiling *area_id* serves under (default full)."""
        return self._ceiling.get(area_id, 3)

    def set_boundaries(
        self,
        area_id: str,
        sigs: list[tuple[str, float, str]],
        c_ref_wh_per_k: float | None = None,
    ) -> None:
        """Attach interior channels ``(edge_id, nominal g 1/h, law)`` to the full models.

        The aggregate and per-source models carry the same edge set; the level
        1/2 shadows never do. Called every cycle; reordering and removal keep
        what was learned for the surviving edges. ``c_ref_wh_per_k`` bridges
        the 1/h nominals back to physical W/K so the level-6 joint solver can
        register each channel's nominal conductance.
        """
        if c_ref_wh_per_k is not None and c_ref_wh_per_k > 0:
            self._c_ref[area_id] = float(c_ref_wh_per_k)
        c_ref = self._c_ref.get(area_id, 200.0)
        for edge_id, g0, _law in sigs:
            self._joint_register(edge_id, g0 * c_ref)
        for est in (self._estimators.get(area_id), self._src.get(area_id) and self._src[area_id].est):
            if est is not None:
                est.set_boundaries(sigs)

    def interior_view(self, area_id: str) -> list[tuple[str, float, str, float]]:
        """``(edge_id, g0 1/h, law, learned delta)`` of the serving model, [] when dark.

        Level 6 swaps the serving model's independent delta for the shared
        joint correction (converted back through this room's capacitance)
        when the joint view has earned serving for this room.
        """
        est = self.get_estimator(area_id)
        if not est.int_enabled or not est._int_sig:
            return []
        rows = est.interior_channels()
        if not self._joint_served.get(area_id) or self.get_ceiling(area_id) < 6:
            return rows
        c_ref = self._c_ref.get(area_id, 200.0)
        return [
            (edge_id, g0, law, max(-g0, self._joint_delta_wk.get(edge_id, 0.0) / c_ref))
            for edge_id, g0, law, _d in rows
        ]

    # -- level 6 joint boundary solve ---------------------------------------
    #
    # One shared correction per physical channel, in W/K, on top of the
    # nominal conductance. Every room transition of the aggregate estimator
    # contributes one scalar observation: the innovation its independent
    # delta left behind, re-expressed against the joint prediction. A
    # Kalman update over the shared state (full covariance across channels,
    # small enough for a house) keeps one energy-consistent conductance per
    # edge: the same delta W/K enters both endpoint rooms, divided by each
    # room's own capacitance, so watts leaving one side equal watts entering
    # the other.

    _JOINT_OBS_VAR_K2 = 0.16  # observation variance of one room transition (0.4 K)^2
    _JOINT_SCORE_ALPHA = 0.05  # EMA weight for per-room joint/independent scores

    def _joint_register(self, channel: str, nominal_wk: float) -> None:
        nominal = max(float(nominal_wk), 1.0)
        if channel not in self._joint_delta_wk:
            idx = len(self._joint_channels)
            self._joint_channels.append(channel)
            self._joint_nominal_wk[channel] = nominal
            self._joint_delta_wk[channel] = 0.0
            for row in self._joint_cov:
                row.append(0.0)
            new_row = [0.0] * (idx + 1)
            new_row[idx] = max((0.3 * nominal) ** 2, 1.0)
            self._joint_cov.append(new_row)
            return
        if abs(nominal - self._joint_nominal_wk.get(channel, nominal)) > 1e-9:
            # The physical opening was redrawn or redeclared: restart this
            # channel from its new nominal instead of carrying a correction
            # fitted to the old size.
            idx = self._joint_channels.index(channel)
            self._joint_nominal_wk[channel] = nominal
            self._joint_delta_wk[channel] = 0.0
            for j in range(len(self._joint_channels)):
                self._joint_cov[idx][j] = 0.0
                self._joint_cov[j][idx] = 0.0
            self._joint_cov[idx][idx] = max((0.3 * nominal) ** 2, 1.0)

    def _joint_observe(self, area_id: str, est: ThermalEKF) -> None:
        """Fold one aggregate-estimator transition into the joint solve.

        Called from ``update`` after the aggregate estimator consumed the
        step. Scores the joint view against the independent view on the
        pre-update innovation, then applies one Kalman step to the shared
        deltas from the rooms whose boundary regressors carried signal.
        """
        diag = est._last_boundary_diag
        innovation = est._last_innovation
        outlier = est._last_boundary_outlier
        est._last_boundary_diag = []
        est._last_innovation = None
        est._last_boundary_outlier = False
        if not diag or innovation is None or outlier or not est.int_enabled:
            return
        c_ref = self._c_ref.get(area_id, 200.0)
        rows: list[dict] = []
        for row in diag:
            channel = str(row["edge_id"])
            if channel not in self._joint_delta_wk:
                self._joint_register(channel, float(row["g0"]) * c_ref)
            rows.append(
                {
                    "channel": channel,
                    "sens": float(row["sensitivity"]),
                    "d_ind": float(row["delta"]),
                    "x": self._joint_delta_wk[channel],
                    "excitation": float(row["excitation"]),
                }
            )
        if not any(r["sens"] != 0.0 for r in rows):
            return
        # Joint prior innovation: what this transition would have missed had
        # the shared correction (not the estimator's own delta) driven it.
        joint_innov = innovation - sum(r["sens"] * (r["x"] / c_ref - r["d_ind"]) for r in rows)
        score = self._joint_scores.setdefault(area_id, {"ind": 0.0, "joint": 0.0, "n": 0.0})
        a = self._JOINT_SCORE_ALPHA
        if score["n"] == 0:
            score["ind"] = abs(innovation)
            score["joint"] = abs(joint_innov)
        else:
            score["ind"] += a * (abs(innovation) - score["ind"])
            score["joint"] += a * (abs(joint_innov) - score["joint"])
        score["n"] += 1

        inc = [r for r in rows if r["sens"] != 0.0 and r["excitation"] >= INT_EXCITATION_MIN_K]
        if inc and self._joint_cov:
            idx = [self._joint_channels.index(r["channel"]) for r in inc]
            avec = [r["sens"] / c_ref for r in inc]
            n = len(self._joint_cov)
            # v = P A^T over the included channels; S = A P A^T + R.
            v = [sum(self._joint_cov[i][idx[k]] * avec[k] for k in range(len(idx))) for i in range(n)]
            s_var = sum(avec[k] * v[idx[k]] for k in range(len(idx))) + self._JOINT_OBS_VAR_K2
            if s_var > 0:
                gain = [vi / s_var for vi in v]
                for i, channel in enumerate(self._joint_channels):
                    nominal = self._joint_nominal_wk.get(channel, 1.0)
                    updated = self._joint_delta_wk[channel] + gain[i] * joint_innov
                    self._joint_delta_wk[channel] = min(max(updated, -0.95 * nominal), 3.0 * nominal)
                for i in range(n):
                    for j in range(n):
                        self._joint_cov[i][j] -= v[i] * v[j] / s_var
                # Slow random-walk drift on the channels this transition saw,
                # then symmetrize and floor the diagonal.
                for k, i in enumerate(idx):
                    nominal = self._joint_nominal_wk.get(inc[k]["channel"], 1.0)
                    self._joint_cov[i][i] += (0.01 * nominal) ** 2
                for i in range(n):
                    for j in range(i + 1, n):
                        avg = 0.5 * (self._joint_cov[i][j] + self._joint_cov[j][i])
                        self._joint_cov[i][j] = avg
                        self._joint_cov[j][i] = avg
                    if self._joint_cov[i][i] < 0.0:
                        self._joint_cov[i][i] = 0.0
        self._joint_decide(area_id, est)

    def joint_served(self, area_id: str) -> bool:
        """Whether the level-6 joint boundary view currently serves this room."""
        return bool(self._joint_served.get(area_id)) and self.get_ceiling(area_id) >= 6

    def _joint_decide(self, area_id: str, est: ThermalEKF) -> None:
        """Promote/demote the joint view on the ladder margin, with a hold."""
        if self.get_ceiling(area_id) < 6:
            self._joint_served[area_id] = False
            return
        score = self._joint_scores.get(area_id)
        if not score or score["n"] < LADDER_MIN_UPDATES:
            return
        ind = float(score["ind"])
        joint = float(score["joint"])
        margin = max(ind * LADDER_TOLERANCE_REL, LADDER_TOLERANCE_ABS)
        if not self._joint_served.get(area_id):
            # Require the relevant channels to be known well enough to trust:
            # posterior std within half the nominal conductance.
            uncertain = False
            for edge_id, _g0, _law in est._int_sig:
                channel = edge_id
                if channel not in self._joint_delta_wk:
                    continue
                idx = self._joint_channels.index(channel)
                nominal = self._joint_nominal_wk.get(channel, 1.0)
                if math.sqrt(max(self._joint_cov[idx][idx], 0.0)) > 0.5 * nominal + 2.0:
                    uncertain = True
                    break
            if not uncertain and joint < ind - margin:
                self._joint_served[area_id] = True
                self._joint_hold[area_id] = LADDER_SWITCH_HOLD
            return
        hold = self._joint_hold.get(area_id, 0)
        if hold > 0:
            self._joint_hold[area_id] = hold - 1
            return
        if joint > ind + margin:
            self._joint_served[area_id] = False
            self._joint_hold[area_id] = LADDER_SWITCH_HOLD

    def _ensure_simple(self, area_id: str, level: int) -> ThermalEKF | None:
        """Create the shadow model of one simpler level, bootstrapped from the aggregate."""
        if level >= 3:
            return self._estimators.get(area_id)
        models = self._simple.setdefault(area_id, {})
        if level in models:
            return models[level]
        agg = self._estimators.get(area_id)
        est = ThermalEKF(tier=level)
        if agg is not None:
            # Bootstrap: the aggregate's learned physics, minus the channels this
            # level does not model (they are frozen at zero and re-absorbed into
            # alpha as the shadow trains on the same stream). Interior channels
            # (beyond the aggregate's aux block) never come down to a shadow.
            # The own-update clock starts here, so eligibility waits for real
            # experience of this level.
            est._x = list(agg._x[: est._N]) + [0.0] * max(0, est._N - len(agg._x[: est._N]))
            for i in (4, 5, 6, 7):
                if not est._is_active(i):
                    est._x[i] = 0.0
            for i in range(ThermalEKF._N_BASE + est._n_aux, est._N):
                if not est._is_active(i):
                    est._x[i] = 0.0  # aux-beyond-tier, response and interior slots all dark
            est._P = [list(row[: est._N]) for row in agg._P[: est._N]]
            est._n_updates = agg._n_updates
            est._n_heating = agg._n_heating
            est._n_cooling = agg._n_cooling
            est._n_idle = agg._n_idle
            est._initialized = agg._initialized
            est._k_window = agg._k_window
            est._k_window_n = agg._k_window_n
            est._residual_scale = agg._residual_scale
            est._residual_scale_n = agg._residual_scale_n
            est._residual_tau = agg._residual_tau
            est._residual_tau_n = agg._residual_tau_n
            est.derived_at = agg._n_updates
        models[level] = est
        return est

    def get_estimator(self, area_id: str) -> ThermalEKF:
        """Return the *serving* estimator for *area_id*, creating the aggregate one if needed."""
        served = self._served.get(area_id, "agg")
        if served == "src":
            src = self._src.get(area_id)
            if src is not None:
                return src.est
        elif served in ("l1", "l2"):
            est = self._simple.get(area_id, {}).get(int(served[1]))
            if est is not None:
                return est
        if area_id not in self._estimators:
            fresh = ThermalEKF()
            fresh.int_enabled = self.get_ceiling(area_id) >= 4
            fresh.resp_enabled = self.get_ceiling(area_id) >= 5
            fresh.weather_enabled = self.get_ceiling(area_id) >= 7
            self._estimators[area_id] = fresh
        return self._estimators[area_id]

    def refresh_structure_pool(self) -> None:
        """Update the building-wide per-kind delta means and push to estimators.

        Called after the rooms have been evaluated: every estimator of every
        room learns toward the pooled mean of its own boundary kind next cycle.
        Rooms with no data for a kind simply leave that pool untouched.
        """
        groups: dict[str, list[float]] = {}
        for area_id in self.get_room_ids():
            est = self.get_estimator(area_id)
            if not est.int_enabled or not est._int_sig:
                continue
            for ch, _g0, _law, delta in est.interior_channels():
                groups.setdefault(_boundary_kind(ch), []).append(delta)
        for kind, values in groups.items():
            mean = sum(values) / len(values)
            old = self._pool.get(kind)
            self._pool[kind] = (
                mean if old is None or not self._pool_ready else old + ThermalEKF._POOL_ALPHA * (mean - old)
            )
        self._pool_ready = True
        for area_id in self.get_room_ids():
            for est in (self._estimators.get(area_id), self._src.get(area_id) and self._src[area_id].est):
                if est is not None:
                    est._pooled = dict(self._pool)

    def ensure_src(self, area_id: str, sources: list[tuple[str, float]]) -> None:
        """Create or rebuild the per-source shadow estimator for *area_id*.

        *sources* is ``(entity_id, nominal_w)`` per declared source, in room
        config order. Lists shorter than two or longer than the cap remove the
        shadow model; a changed entity list rebuilds it, hot-started from the
        aggregate model's learned base parameters (the two see the same stream,
        so the shared physics is worth keeping) and seeded to the declared watts.
        """
        sig = tuple(eid for eid, _ in sources)
        if len(sig) < 2 or len(sig) > ANCILLARY_SRC_MODEL_MAX:
            # One source duplicates the aggregate signal; more channels than the cap
            # leave rarely-run betas unobservable. Either way: aggregate only.
            self._src.pop(area_id, None)
            if self._served.get(area_id) == "src":
                self._served[area_id] = "agg"
            return
        current = self._src.get(area_id)
        if current is not None and current.sig == sig:
            return
        agg = self._estimators.get(area_id)
        est = ThermalEKF(n_aux=len(sig), tier=3)
        est.int_enabled = self.get_ceiling(area_id) >= 4
        est.resp_enabled = self.get_ceiling(area_id) >= 5
        est.weather_enabled = self.get_ceiling(area_id) >= 7
        # Seed before the hot-start copies the aggregate model's observation
        # counters: the seed is for a filter that has observed nothing *itself*,
        # and the new aux channels qualify even when the base block is inherited.
        est.seed_aux_priors([w for _, w in sources])
        if agg is not None:
            # Hot-start: copy the aggregate model's learned base block, pad the new
            # columns with zero correlation, and give the aux channels their seeded
            # variance. The response block sits uncorrelated at its prior; interior
            # channels attach later via set_boundaries, which rebuilds the block.
            est._x[: ThermalEKF._N_BASE] = agg._x[: ThermalEKF._N_BASE]
            p_init = est._p_init_diag(len(sig))
            base_rows = [
                list(row[: ThermalEKF._N_BASE]) + [0.0] * (len(sig) + ThermalEKF._N_RESP + ThermalEKF._N_WEATHER)
                for row in agg._P[: ThermalEKF._N_BASE]
            ]
            est._P = base_rows
            for i in range(ThermalEKF._N_BASE, est._N):
                est._P.append([p_init[i] if j == i else 0.0 for j in range(est._N)])
            est._n_updates = agg._n_updates
            est._n_heating = agg._n_heating
            est._n_cooling = agg._n_cooling
            est._n_idle = agg._n_idle
            est._initialized = agg._initialized
            est._k_window = agg._k_window
            est._k_window_n = agg._k_window_n
            est._residual_scale = agg._residual_scale
            est._residual_scale_n = agg._residual_scale_n
            est._residual_tau = agg._residual_tau
            est._residual_tau_n = agg._residual_tau_n
            est.derived_at = agg._n_updates
        self._src[area_id] = _SrcModel(sig, est)
        self._hold[area_id] = LADDER_SWITCH_HOLD

    # -- ladder selection ------------------------------------------------------

    def _candidates(self, area_id: str) -> list[tuple[str, ThermalEKF]]:
        """Serving-order candidates: simplest first, capped by the room's ceiling.

        Below the full level only the shadows may serve (the aggregate keeps
        training but steps out of the running); at the full level the shadows
        created by an earlier cap step back out.
        """
        ceiling = self.get_ceiling(area_id)
        out: list[tuple[str, ThermalEKF]] = []
        simple = self._simple.get(area_id, {})
        if ceiling < 3:
            if 1 in simple:
                out.append(("l1", simple[1]))
            if ceiling >= 2 and 2 in simple:
                out.append(("l2", simple[2]))
            return out
        agg = self._estimators.get(area_id)
        if agg is not None:
            out.append(("agg", agg))
        src = self._src.get(area_id)
        if src is not None:
            out.append(("src", src.est))
        return out

    def _eligible(self, est: ThermalEKF) -> bool:
        """Whether a model has enough *own* experience to be judged on fit."""
        if est.innovation_ema is None:
            return False
        base = est.derived_at if est.derived_at is not None else 0
        return est._n_updates - base >= LADDER_MIN_UPDATES

    def _select(self, area_id: str) -> None:
        """Pick the serving ladder member: best fit, parsimony only for ties.

        An upgrade (more complex model) must beat the serving one by the switch
        margin; a downgrade (simpler model) may take over when its fit is within
        a tight tolerance of the best. That asymmetry keeps a room on the simple
        model when complexity buys nothing, while a real accuracy gain still
        earns its channels.
        """
        cands = self._candidates(area_id)
        if not cands:
            self._served.pop(area_id, None)
            return
        scored: list[tuple[str, float]] = []
        for code, est in cands:
            ema = est.innovation_ema
            if ema is not None and self._eligible(est):
                scored.append((code, ema))
        if not scored:
            # Nothing proven yet: keep serving the full model (the default view).
            self._served.setdefault(area_id, "agg")
            return
        scores = dict(scored)
        best_code, best = min(scored, key=lambda pair: pair[1])
        current = self._served.get(area_id, "agg")
        if current not in scores:
            # The ceiling (or a rebuilt model) took the serving member out of the
            # running: hand over immediately, no hold on a forced switch.
            self._served[area_id] = best_code
            self._hold[area_id] = LADDER_SWITCH_HOLD
            return
        if current == best_code:
            pars = max(best * LADDER_TOLERANCE_REL, LADDER_PARSIMONY_K)
            chosen = next((code for code, _ema in scored if scores[code] <= best + pars), best_code)
        else:
            need = max(scores[current] * LADDER_TOLERANCE_REL, LADDER_TOLERANCE_ABS)
            chosen = best_code if scores[current] - best >= need else current
        if chosen == current:
            hold = self._hold.get(area_id, 0)
            if hold > 0:
                self._hold[area_id] = hold - 1
            return
        hold = self._hold.get(area_id, 0)
        if hold > 0:
            self._hold[area_id] = hold - 1
            return
        self._served[area_id] = chosen
        self._hold[area_id] = LADDER_SWITCH_HOLD

    def effective_aux_q(self, area_id: str, q_aux_mix: float, duties: list[float] | None) -> float:
        """The scalar aux signal that matches the *serving* estimator's ``get_model``.

        ``RCModel.Q_aux`` from a per-source model sums that model's betas, so the
        paired signal is the beta-weighted mix of duties; every other ladder
        member models the nominal-weighted mix as one channel. Simpler levels
        than ancillary carry no aux channel and pair with a zero signal.
        """
        if self._served.get(area_id) in ("l1", "l2"):
            return 0.0
        src = self._src.get(area_id)
        if src is None or self._served.get(area_id) != "src" or duties is None or len(duties) != len(src.sig):
            return max(0.0, min(1.0, q_aux_mix))
        betas = src.est._x[ThermalEKF._N_BASE : ThermalEKF._N_BASE + len(src.sig)]
        total = sum(betas)
        if total <= 0.0:
            return 0.0
        return max(0.0, min(1.0, sum(b * d for b, d in zip(betas, duties, strict=False)) / total))

    # -- diagnostics -----------------------------------------------------------

    _LEVEL_CHANNELS = {
        1: ["alpha", "beta_h", "beta_c"],
        2: ["alpha", "beta_h", "beta_c", "beta_s", "beta_o", "beta_f"],
        3: ["alpha", "beta_h", "beta_c", "beta_s", "beta_o", "beta_f", "beta_a"],
        4: ["alpha", "beta_h", "beta_c", "beta_s", "beta_o", "beta_f", "beta_a", "delta_g"],
        5: [
            "alpha",
            "beta_h",
            "beta_c",
            "beta_s",
            "beta_o",
            "beta_f",
            "beta_a",
            "delta_g",
            "gamma_h",
            "gamma_c",
            "kappa_h",
            "kappa_c",
        ],
        6: [
            "alpha",
            "beta_h",
            "beta_c",
            "beta_s",
            "beta_o",
            "beta_f",
            "beta_a",
            "delta_g",
            "gamma_h",
            "gamma_c",
            "kappa_h",
            "kappa_c",
            "joint_delta_g",
        ],
        7: [
            "alpha",
            "beta_h",
            "beta_c",
            "beta_s",
            "beta_o",
            "beta_f",
            "beta_a",
            "delta_g",
            "gamma_h",
            "gamma_c",
            "kappa_h",
            "kappa_c",
            *WEATHER_CHANNELS,
        ],
    }

    def ladder_diagnostics(self, area_id: str) -> dict:
        """Full ladder picture for the settings panel: spec, fit, and status per level.

        Every level is described even when its shadow model was never built
        (``status`` ``"not built"``): the settings table can then show what
        turning it on would use, and which accuracies were measured once the
        shadows exist.
        """
        ceiling = self.get_ceiling(area_id)
        served = self._served.get(area_id, "agg")
        agg = self._estimators.get(area_id)
        src = self._src.get(area_id)
        simple = self._simple.get(area_id, {})
        entries: list[dict] = []
        for level in (1, 2):
            est = simple.get(level)
            entries.append(
                self._level_entry(
                    f"l{level}",
                    level,
                    est,
                    ceiling,
                    served,
                    channels=self._LEVEL_CHANNELS[level],
                    extra={"beta_a_channels": 0 if level < 3 else 1},
                )
            )
        agg_level = 3
        if agg is not None:
            if agg.int_enabled and agg.n_int:
                agg_level = 4
            if agg.resp_enabled:
                agg_level = 5
            if agg.weather_enabled:
                agg_level = 7
        entries.append(
            self._level_entry(
                "agg",
                agg_level,
                agg,
                ceiling,
                served,
                channels=list(self._LEVEL_CHANNELS[agg_level]),
                extra={"beta_a_channels": 1},
            )
        )
        if src is not None:
            entries.append(
                self._level_entry(
                    "src",
                    3,
                    src.est,
                    ceiling,
                    served,
                    channels=[*self._LEVEL_CHANNELS[3], *("beta_a_src",) * len(src.sig)],
                    extra={"beta_a_channels": len(src.sig), "sources": list(src.sig)},
                )
            )
        # Level 6 is an overlay on the full model, not another estimator: its
        # row reports the joint solver's own one-step score for this room.
        joint_score = self._joint_scores.get(area_id)
        joint_n = int(joint_score["n"]) if joint_score else 0
        if joint_n == 0:
            joint_status = "not built"
        elif self.joint_served(area_id):
            joint_status = "serving"
        elif ceiling < 6:
            joint_status = "capped"
        elif joint_n < LADDER_MIN_UPDATES:
            joint_status = "warming"
        else:
            joint_status = "trained"
        entries.append(
            {
                "id": "joint",
                "level": 6,
                "rc": "1R1C",
                "channels": list(self._LEVEL_CHANNELS[6]),
                "status": joint_status,
                "innovation_ema_k": round(float(joint_score["joint"]), 4) if joint_score else None,
                "r2": None,
                "n_updates": joint_n,
                "params": {
                    "joint_delta_wk": {
                        ch: round(self._joint_delta_wk[ch], 2)
                        for ch in self._joint_channels
                        if ch in self._joint_delta_wk
                    },
                    "independent_innovation_ema_k": (round(float(joint_score["ind"]), 4) if joint_score else None),
                },
            }
        )
        best = None
        scored = [(e["innovation_ema_k"], e["id"]) for e in entries if e["status"] in ("serving", "trained", "capped")]
        if scored:
            best = min(scored)[1]
        return {
            "ceiling": ceiling,
            "served": served,
            "best_fit": best,
            "levels": entries,
            "joint_served": self.joint_served(area_id),
        }

    def _level_entry(
        self,
        code: str,
        level: int,
        est: ThermalEKF | None,
        ceiling: int,
        served: str,
        channels: list[str],
        extra: dict,
    ) -> dict:
        params: dict[str, Any] = {}
        innovation: float | None = None
        r2: float | None = None
        n_updates = 0
        eligible = False
        if est is not None:
            innovation = None if est.innovation_ema is None else round(est.innovation_ema, 4)
            r2 = None if est.r2 is None else round(est.r2, 3)
            n_updates = est._n_updates
            eligible = self._eligible(est)
            params = {
                "alpha": round(est._x[1], 4),
                "beta_h": round(est._x[2], 3),
                "beta_c": round(est._x[3], 3),
            }
            if level >= 2:
                params.update(
                    {
                        "beta_s": round(est._x[4], 3),
                        "beta_o": round(est._x[5], 3),
                        "beta_f": round(est._x[6], 3),
                    }
                )
            if level >= 3:
                params["beta_a"] = [round(v, 3) for v in est._x[ThermalEKF._N_BASE : ThermalEKF._N_BASE + est._n_aux]]
            if level >= 4 and est.n_int:
                params["boundaries"] = [
                    {"edge": edge_id, "g": round(g0 + d, 4), "g0": round(g0, 4), "delta": round(d, 4), "law": law}
                    for edge_id, g0, law, d in est.interior_channels()
                ]
                params["int_ex"] = [round(v, 2) for v in est._int_ex]
            if level >= 5 and est.resp_enabled:
                r = ThermalEKF._N_BASE + est._n_aux
                params["response"] = {
                    "gamma_h": round(est._x[r], 5),
                    "gamma_c": round(est._x[r + 1], 5),
                    "kappa_h": round(est._x[r + 2], 3),
                    "kappa_c": round(est._x[r + 3], 3),
                }
            if level >= 7 and est.weather_enabled:
                params["weather"] = est.weather_channels()
        if est is None:
            status = "not built"
        elif served == code:
            status = "serving"
        elif level > ceiling:
            status = "capped"
        elif not eligible:
            status = "warming"
        else:
            status = "trained"
        return {
            "id": code,
            "level": level,
            "rc": "1R1C",
            "channels": channels,
            "status": status,
            "innovation_ema_k": innovation,
            "r2": r2,
            "n_updates": n_updates,
            "params": params,
            **extra,
        }

    def complexity_summary(self, area_id: str) -> dict:
        """Compact live picture for rooms/list: what serves and why it may differ."""
        return {
            "ceiling": self.get_ceiling(area_id),
            "served": self._served.get(area_id, "agg"),
            "shadows": sorted(self._simple.get(area_id, {})),
            "has_src": area_id in self._src,
            "joint_served": self.joint_served(area_id),
        }

    def aux_diagnostics(self, area_id: str) -> dict | None:
        """Estimator comparison state for *area_id* (panel/diagnostics); None without a shadow model."""
        src = self._src.get(area_id)
        if src is None:
            return None
        agg = self._estimators.get(area_id)
        return {
            "active": "src" if self._served.get(area_id) == "src" else "agg",
            "sources": list(src.sig),
            "beta_src": [round(b, 3) for b in src.est._x[ThermalEKF._N_BASE : ThermalEKF._N_BASE + len(src.sig)]],
            "beta_agg": round(agg._x[ThermalEKF._N_BASE], 3) if agg is not None else None,
            "innovation_ema": {
                "agg": None if agg is None or agg.innovation_ema is None else round(agg.innovation_ema, 4),
                "src": None if src.est.innovation_ema is None else round(src.est.innovation_ema, 4),
            },
            "n_updates": {"agg": agg._n_updates if agg is not None else 0, "src": src.est._n_updates},
        }

    def update(
        self,
        area_id: str,
        T_new: float,
        T_outdoor: float,
        mode: str,
        dt_minutes: float,
        *,
        can_heat: bool = True,
        can_cool: bool = True,
        power_fraction: float = 1.0,
        q_solar: float = 0.0,
        q_residual: float = 0.0,
        q_occupancy: float = 0.0,
        q_rebound: float | None = None,
        q_aux: float = 0.0,
        aux_duties: list[float] | None = None,
        interior_temps: dict[str, float] | None = None,
        set_age: float | None = None,
        weather: dict | None = None,
    ) -> None:
        """Feed an observed transition to every trained model of the room.

        The aggregate model learns from ``q_aux`` (nominal-weighted mix), the
        per-source shadow model - when the room has one - from ``aux_duties``;
        the simpler ladder shadows see the same stream with their channels
        frozen. Afterwards the best fit within the ceiling becomes the serving
        model for predictions.
        """
        agg = self._estimators.get(area_id)
        if agg is None:
            agg = ThermalEKF()
            self._estimators[area_id] = agg
        src = self._src.get(area_id)
        models = [agg] + ([src.est] if src is not None else []) + list(self._simple.get(area_id, {}).values())
        for est in models:
            est.set_applicable_modes(can_heat, can_cool)
            est.update(
                T_new,
                T_outdoor,
                mode,
                dt_minutes,
                power_fraction=power_fraction,
                q_solar=q_solar,
                q_residual=q_residual,
                q_occupancy=q_occupancy,
                q_rebound=q_rebound,
                q_aux=q_aux if est is agg else (aux_duties or [0.0] * est.n_aux),
                int_temps=interior_temps,
                set_age=set_age,
                weather=weather,
            )
        # Level 6: fold the aggregate model's transition into the shared
        # boundary solve (shadow training; serving is decided inside).
        self._joint_observe(area_id, agg)
        if src is not None or area_id in self._simple:
            self._select(area_id)

    def predict(
        self,
        area_id: str,
        T_room: float,
        T_outdoor: float,
        Q_active: float,
        dt_minutes: float,
        *,
        q_aux: float = 0.0,
        interior_temps: dict[str, float] | None = None,
        weather: dict | None = None,
    ) -> float:
        """Predict future temperature for *area_id*."""
        q_interior = 0.0
        if interior_temps:
            rows = [
                (g0, d, law, interior_temps[edge_id])
                for edge_id, g0, law, d in self.interior_view(area_id)
                if edge_id in interior_temps
            ]
            q_interior = interior_drive(T_room, rows) if rows else 0.0
        model = self.get_estimator(area_id).get_model()
        q_weather = model.weather_drive(T_room, T_outdoor, weather) if weather else 0.0
        return model.predict(
            T_room,
            T_outdoor,
            Q_active,
            dt_minutes,
            q_aux=q_aux,
            q_interior=q_interior,
            q_weather=q_weather,
        )

    def get_model(self, area_id: str) -> RCModel:
        """Return the learned RCModel for *area_id* (C=1 normalization)."""
        return self.get_estimator(area_id).get_model()

    def get_confidence(self, area_id: str) -> float:
        """Return model confidence for *area_id* (0.0 if never seen)."""
        if area_id not in self._estimators:
            return 0.0
        return self.get_estimator(area_id).confidence

    def ensure_priors(
        self, area_id: str, q_heat_w: float | None, q_cool_w: float | None, q_aux_w: float | None = None
    ) -> bool:
        """Seed stand-in heater sizes into a room model that has learned nothing yet.

        Returns True when the seed changed the model. Rooms past their first
        observation keep what they learned. Applied to every estimator the room
        has so switching one in does not plan from an unseeded stand-in.
        """
        changed = False
        for est in self._all_estimators(area_id) or [self.get_estimator(area_id)]:
            changed = est.seed_priors(q_heat_w, q_cool_w, q_aux_w) or changed
        return changed

    def _all_estimators(self, area_id: str) -> list[ThermalEKF]:
        """Every model the room has (aggregate first); state like T-sync must reach each."""
        out: list[ThermalEKF] = []
        agg = self._estimators.get(area_id)
        if agg is not None:
            out.append(agg)
        src = self._src.get(area_id)
        if src is not None:
            out.append(src.est)
        for level in sorted(self._simple.get(area_id, {})):
            out.append(self._simple[area_id][level])
        return out

    def get_prediction_std(
        self,
        area_id: str,
        Q_active: float,
        T_room: float,
        T_outdoor: float,
        dt_minutes: float,
        *,
        q_solar: float = 0.0,
        q_residual: float = 0.0,
        q_occupancy: float = 0.0,
        q_aux: float | list[float] = 0.0,
    ) -> float:
        """Return prediction uncertainty in degC for *area_id* at given conditions."""
        if area_id not in self._estimators:
            return float("inf")
        return self.get_estimator(area_id).prediction_std(
            Q_active,
            T_room,
            T_outdoor,
            dt_minutes,
            q_solar=q_solar,
            q_residual=q_residual,
            q_occupancy=q_occupancy,
            q_aux=q_aux,
        )

    def get_mode_counts(self, area_id: str) -> tuple[int, int, int]:
        """Return (n_idle, n_heating, n_cooling) for *area_id*."""
        if area_id not in self._estimators:
            return (0, 0, 0)
        est = self.get_estimator(area_id)
        return (est._n_idle, est._n_heating, est._n_cooling)

    def get_n_observations(self, area_id: str) -> int:
        """Return total number of EKF updates for *area_id*."""
        est = self._estimators.get(area_id)
        if est is None:
            src = self._src.get(area_id)
            return src.est._n_updates if src else 0
        return est._n_updates

    def sync_temperature(self, area_id: str, T_measured: float) -> None:
        """Set *area_id*'s temperature state to a measurement, keeping its parameters."""
        for est in self._all_estimators(area_id) or [self.get_estimator(area_id)]:
            est.sync_temperature(T_measured)

    def update_window_open(
        self,
        area_id: str,
        T_new: float,
        T_outdoor: float,
        dt_minutes: float,
        *,
        learn_k_window: bool = True,
    ) -> None:
        """Track temperature state and optionally learn k_window during window-open."""
        for est in self._all_estimators(area_id) or [self.get_estimator(area_id)]:
            est.update_window_open(T_new, T_outdoor, dt_minutes, learn_k_window=learn_k_window)

    def predict_window_open(
        self,
        area_id: str,
        T_room: float,
        T_outdoor: float,
        dt_minutes: float,
    ) -> float:
        """Predict temperature during window-open using learned k_window."""
        est = self.get_estimator(area_id)
        return est.get_model().predict_window_open(T_room, T_outdoor, est.k_window, dt_minutes)

    def get_k_window(self, area_id: str) -> float:
        """Return the learned window multiplier for *area_id*."""
        if area_id not in self._estimators and area_id not in self._src:
            return ThermalEKF._K_WINDOW_DEFAULT
        return self.get_estimator(area_id).k_window

    def get_residual_scale(self, area_id: str) -> float:
        """Return the learned residual heat scale for *area_id* (1.0 = profile)."""
        est = self.get_estimator(area_id) if area_id in self._estimators or area_id in self._src else None
        return est.residual_scale if est is not None else 1.0

    def update_residual_scale(self, area_id: str, sample: float) -> None:
        """Fold one observed residual scale into *area_id*'s learned one (both models)."""
        for est in self._all_estimators(area_id) or [self.get_estimator(area_id)]:
            est.update_residual_scale(sample)

    def get_residual_tau(self, area_id: str) -> float | None:
        """Learned afterglow decay time of *area_id* in minutes, None while the profile's applies."""
        est = self.get_estimator(area_id) if area_id in self._estimators or area_id in self._src else None
        return est.residual_tau if est is not None else None

    def update_residual_tau(self, area_id: str, sample: float, profile_tau: float) -> None:
        """Fold one fitted afterglow decay time into *area_id*'s learned one (both models)."""
        for est in self._all_estimators(area_id) or [self.get_estimator(area_id)]:
            est.update_residual_tau(sample, profile_tau)

    def boost_learning(self, area_id: str) -> int | None:
        """Boost covariance for *area_id* to accelerate re-learning.

        Returns the current ``n_updates`` (the anchor the frontend counts the fade from),
        None when the room has no model yet. Both models are boosted: after a change
        in the room the shadow model is relearned too, so it can win again fairly.
        """
        estimators = self._all_estimators(area_id)
        if not estimators:
            return None
        for est in estimators:
            est.boost_covariance()
        return estimators[0]._n_updates

    def note_confidence_day(self, area_id: str, day: str, rhc_active: bool) -> None:
        """Record the daily confidence/error snapshot on every model of *area_id*."""
        for est in self._all_estimators(area_id) or [self.get_estimator(area_id)]:
            est.note_confidence_day(day, rhc_active)

    def remove_room(self, area_id: str) -> None:
        """Discard learned data for *area_id*."""
        self._estimators.pop(area_id, None)
        self._src.pop(area_id, None)
        self._simple.pop(area_id, None)
        self._served.pop(area_id, None)
        self._hold.pop(area_id, None)
        self._ceiling.pop(area_id, None)
        self._c_ref.pop(area_id, None)
        self._joint_scores.pop(area_id, None)
        self._joint_served.pop(area_id, None)
        self._joint_hold.pop(area_id, None)

    def to_dict(self) -> dict:
        """Serialize all room estimators.

        Layout v3 wraps each room's ladder so the shadows, the per-source
        model and the serving choice survive restarts. v2 stored the aggregate
        plus src with an ``src_active`` flag; v1 a bare EKF dict per room.
        """
        out: dict[str, dict] = {}
        for area_id in set(self._estimators) | set(self._src) | set(self._simple):
            agg = self._estimators.get(area_id)
            src = self._src.get(area_id)
            simple = self._simple.get(area_id, {})
            out[area_id] = {
                "mgr_version": 3,
                "ceiling": self._ceiling.get(area_id, 3),
                "served": self._served.get(area_id, "agg"),
                "hold": self._hold.get(area_id, 0),
                "agg": agg.to_dict() if agg is not None else None,
                "src": {"sig": list(src.sig), "ekf": src.est.to_dict()} if src is not None else None,
                "simple": {str(level): est.to_dict() for level, est in simple.items()},
            }
        out["_joint"] = {
            "channels": list(self._joint_channels),
            "nominal_wk": dict(self._joint_nominal_wk),
            "delta_wk": dict(self._joint_delta_wk),
            "cov": [list(row) for row in self._joint_cov],
            "c_ref": dict(self._c_ref),
            "scores": {k: dict(v) for k, v in self._joint_scores.items()},
            "served": dict(self._joint_served),
            "hold": dict(self._joint_hold),
        }
        return out

    @classmethod
    def from_dict(cls, data: dict) -> RoomModelManager:
        """Restore all room estimators from persisted data."""
        mgr = cls()
        joint = data.get("_joint") if isinstance(data, dict) else None
        for area_id, entry in data.items():
            if area_id == "_joint":
                continue
            if not isinstance(entry, dict):
                continue
            if "mgr_version" not in entry:
                # v1: a bare ThermalEKF dict (the only model there was)
                if "ekf_version" in entry:
                    mgr._estimators[area_id] = ThermalEKF.from_dict(entry)
                continue
            if entry.get("mgr_version") == 2:
                # v2: aggregate + optional src + a boolean src_active flag
                agg = entry.get("agg")
                if isinstance(agg, dict):
                    mgr._estimators[area_id] = ThermalEKF.from_dict(agg)
                src = entry.get("src")
                if isinstance(src, dict) and isinstance(src.get("sig"), list) and isinstance(src.get("ekf"), dict):
                    est = ThermalEKF.from_dict(src["ekf"])
                    if len(src["sig"]) == est.n_aux:
                        mgr._src[area_id] = _SrcModel(tuple(str(s) for s in src["sig"]), est)
                        if entry.get("src_active"):
                            mgr._served[area_id] = "src"
                continue
            agg = entry.get("agg")
            if isinstance(agg, dict):
                mgr._estimators[area_id] = ThermalEKF.from_dict(agg)
            src = entry.get("src")
            if isinstance(src, dict) and isinstance(src.get("sig"), list) and isinstance(src.get("ekf"), dict):
                est = ThermalEKF.from_dict(src["ekf"])
                if len(src["sig"]) == est.n_aux:
                    mgr._src[area_id] = _SrcModel(tuple(str(s) for s in src["sig"]), est)
            simple = entry.get("simple")
            if isinstance(simple, dict):
                restored: dict[int, ThermalEKF] = {}
                for level, ekf in simple.items():
                    try:
                        level_int = int(level)
                    except (TypeError, ValueError):
                        continue
                    if level_int in (1, 2) and isinstance(ekf, dict):
                        restored[level_int] = ThermalEKF.from_dict(ekf)
                if restored:
                    mgr._simple[area_id] = restored
            ceiling = entry.get("ceiling")
            if isinstance(ceiling, int) and 1 <= ceiling <= 7:
                mgr._ceiling[area_id] = ceiling
            served = entry.get("served")
            if isinstance(served, str) and served in RoomModelManager._LEVEL_ORDER:
                mgr._served[area_id] = served
            hold = entry.get("hold")
            if isinstance(hold, int) and hold > 0:
                mgr._hold[area_id] = hold
        if isinstance(joint, dict):
            channels = [str(c) for c in joint.get("channels") or []]
            nominal = joint.get("nominal_wk") or {}
            delta = joint.get("delta_wk") or {}
            cov = joint.get("cov") or []
            if channels and callable(getattr(cov, "__len__", None)) and len(cov) == len(channels):
                mgr._joint_channels = channels
                mgr._joint_nominal_wk = {c: float(nominal.get(c, 1.0)) for c in channels}
                mgr._joint_delta_wk = {c: float(delta.get(c, 0.0)) for c in channels}
                restored_cov: list[list[float]] = []
                valid = True
                for row in cov:
                    if not isinstance(row, (list, tuple)) or len(row) != len(channels):
                        valid = False
                        break
                    restored_cov.append([float(v) for v in row])
                if valid:
                    mgr._joint_cov = restored_cov
                else:
                    nominals = dict(mgr._joint_nominal_wk)
                    mgr._joint_channels = []
                    mgr._joint_nominal_wk = {}
                    mgr._joint_delta_wk = {}
                    mgr._joint_cov = []
                    for c in channels:
                        mgr._joint_register(c, nominals[c])
            for src_map, dst in (
                (joint.get("c_ref") or {}, mgr._c_ref),
                (joint.get("scores") or {}, mgr._joint_scores),
                (joint.get("served") or {}, mgr._joint_served),
                (joint.get("hold") or {}, mgr._joint_hold),
            ):
                if isinstance(src_map, dict):
                    dst.update(src_map)
        return mgr

    def __repr__(self) -> str:
        rooms = ", ".join(
            f"{aid}({self.get_confidence(aid):.0%}/{self._served.get(aid, 'agg')})" for aid in self._estimators
        )
        return f"RoomModelManager([{rooms}])"
