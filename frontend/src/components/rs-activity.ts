/**
 * rs-activity – Activity tab: the control decisions of the last 24 hours.
 * Room and event-type chip filters, then the newest-first event list from
 * `thermalaccountant/activity/get`. While the opt-in switch (Settings → Control) is off,
 * the tab shows how to turn it on and fetches nothing.
 */
import { LitElement, html, css } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import type { ActivityEvent, HomeAssistant, RoomConfig } from "../types";
import { localize, type TranslationKey } from "../utils/localize";
import { formatAgo, formatRemaining } from "../utils/format";
import { REASON_LABELS, type TargetReason } from "../utils/target-reason";
import { tokens } from "../styles/tokens";
import type { ChipItem } from "./shared/rs-chip-group";
import "./shared/rs-chip-group";
import "./shared/rs-list-row";

/** The filter chips and the row icons, in the order the backend logs them. */
const KINDS: { id: ActivityEvent["kind"]; icon: string; label: TranslationKey }[] = [
  { id: "mode", icon: "mdi:power", label: "activity.kind.mode" },
  { id: "target", icon: "mdi:home-thermometer-outline", label: "activity.kind.target" },
  { id: "setpoint", icon: "mdi:thermostat", label: "activity.kind.setpoint" },
  { id: "reason", icon: "mdi:information-outline", label: "activity.kind.reason" },
  { id: "window", icon: "mdi:window-open-variant", label: "activity.kind.window" },
  { id: "mpc", icon: "mdi:brain", label: "activity.kind.mpc" },
  { id: "compressor", icon: "mdi:heat-pump-outline", label: "activity.kind.compressor" },
  { id: "coil_dry", icon: "mdi:air-filter", label: "activity.kind.coil_dry" },
  { id: "price", icon: "mdi:cash-clock", label: "activity.kind.price" },
  { id: "presence", icon: "mdi:home-account", label: "activity.kind.presence" },
  { id: "override", icon: "mdi:hand-back-right", label: "activity.kind.override" },
  { id: "mold", icon: "mdi:water-alert", label: "activity.kind.mold" },
];

const KIND_META = new Map(KINDS.map((k) => [k.id, k]));

interface ActivityResult {
  enabled: boolean;
  events: ActivityEvent[];
}

@customElement("rs-activity")
export class RsActivity extends LitElement {
  @property({ attribute: false }) public hass!: HomeAssistant;
  @property({ type: Object }) public rooms: Record<string, RoomConfig> = {};
  /** The opt-in switch (Settings → Control), as the panel last read it. */
  @property({ type: Boolean }) public enabled = false;
  /** Room from the route /activity/<area_id>; "" shows every room. */
  @property() public initialRoom = "";

  @state() private _selectedRoom = "";
  @state() private _kind = "";
  @state() private _events: ActivityEvent[] | null = null;
  @state() private _loading = false;

  private _refreshInterval?: ReturnType<typeof setInterval>;
  private _fetchId = 0;

  connectedCallback() {
    super.connectedCallback();
    this._refreshInterval = setInterval(() => void this._fetch(), 60_000);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    if (this._refreshInterval) {
      clearInterval(this._refreshInterval);
      this._refreshInterval = undefined;
    }
  }

  protected willUpdate(changedProps: Map<string, unknown>) {
    if (changedProps.has("initialRoom")) this._selectedRoom = this.initialRoom;
    const filtersChanged =
      changedProps.has("hass") ||
      changedProps.has("_selectedRoom") ||
      changedProps.has("_kind") ||
      changedProps.has("enabled");
    if (!filtersChanged) return;
    if (!this.enabled) {
      // Switched off elsewhere: what was logged is gone, and nothing is fetched.
      this._events = null;
      this._loading = false;
      return;
    }
    if (changedProps.has("enabled")) this._events = null;
    if (this.hass) void this._fetch();
  }

  protected render() {
    const l = this.hass.language;
    if (!this.enabled) {
      return html`
        <div class="state">
          <ha-icon icon="mdi:history" aria-hidden="true"></ha-icon>
          <p>${localize("activity.disabled", l)}</p>
        </div>
      `;
    }
    return html`
      <div class="filters">
        <rs-chip-group
          scrollable
          .label=${localize("activity.rooms_label", l)}
          .chips=${this._roomChips()}
          @chip-clicked=${this._onRoomChip}
        ></rs-chip-group>
        <rs-chip-group
          scrollable
          .label=${localize("activity.kinds_label", l)}
          .chips=${this._kindChips(l)}
          @chip-clicked=${(e: CustomEvent<string>) => (this._kind = e.detail)}
        ></rs-chip-group>
      </div>
      ${this._renderList(l)}
    `;
  }

  private _renderList(l: string) {
    if (this._loading && !this._events) {
      return html`<div class="state"><p>${localize("panel.loading", l)}</p></div>`;
    }
    if (!this._events || this._events.length === 0) {
      return html`
        <div class="state">
          <ha-icon icon="mdi:clipboard-text-clock-outline" aria-hidden="true"></ha-icon>
          <p>${localize("activity.empty", l)}</p>
        </div>
      `;
    }
    return html` <ha-card> ${this._events.map((ev) => this._renderEvent(ev, l))} </ha-card> `;
  }

  private _renderEvent(ev: ActivityEvent, l: string) {
    const meta = KIND_META.get(ev.kind);
    const parts: string[] = [];
    if (!this._selectedRoom) parts.push(this._roomName(ev.area_id));
    if (ev.kind === "target") {
      // The target event carries the reason the separate line would have taken.
      const reason = String(ev.data?.reason ?? "");
      if (reason === "schedule") parts.push(localize("activity.reason.schedule", l));
      else if (reason in REASON_LABELS)
        parts.push(localize(REASON_LABELS[reason as TargetReason], l));
    }
    if (ev.kind === "override" && typeof ev.data?.until === "number") {
      const left = formatRemaining(ev.data.until, l);
      if (left) parts.push(left);
    }
    if (this._kind === "") parts.unshift(meta ? localize(meta.label, l) : ev.kind);
    return html`
      <rs-list-row
        plain-icon
        .icon=${meta?.icon ?? "mdi:information-outline"}
        .heading=${ev.message}
        .secondary=${parts.join(" · ")}
        .value=${formatAgo(ev.ts)}
      ></rs-list-row>
    `;
  }

  private _roomName(areaId: string): string {
    return this.rooms[areaId]?.display_name || this.hass?.areas?.[areaId]?.name || areaId;
  }

  private _roomChips(): ChipItem[] {
    return [
      {
        id: "",
        label: localize("activity.all_rooms", this.hass.language),
        active: this._selectedRoom === "",
      },
      ...Object.entries(this.rooms).map(([areaId, config]) => ({
        id: areaId,
        label: config.display_name || this.hass?.areas?.[areaId]?.name || areaId,
        icon: this.hass?.areas?.[areaId]?.icon || "mdi:texture-box",
        active: areaId === this._selectedRoom,
      })),
    ];
  }

  private _kindChips(l: string): ChipItem[] {
    return [
      { id: "", label: localize("activity.all_kinds", l), active: this._kind === "" },
      ...KINDS.map((k) => ({
        id: k.id,
        label: localize(k.label, l),
        icon: k.icon,
        active: k.id === this._kind,
      })),
    ];
  }

  private _onRoomChip(e: CustomEvent<string>) {
    const areaId = e.detail;
    if (areaId === this._selectedRoom) return;
    this._selectedRoom = areaId;
    this.dispatchEvent(
      new CustomEvent("room-selected", {
        detail: { areaId },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private async _fetch() {
    if (!this.hass || !this.enabled) return;
    const fetchId = ++this._fetchId;
    const showLoading = !this._events;
    if (showLoading) this._loading = true;
    try {
      const msg: Record<string, unknown> = { type: "thermalaccountant/activity/get" };
      if (this._selectedRoom) msg.area_id = this._selectedRoom;
      if (this._kind) msg.kind = this._kind;
      const result = await this.hass.callWS<ActivityResult>(msg);
      if (fetchId !== this._fetchId) return;
      this._events = result.enabled ? result.events : [];
    } catch (err) {
      // eslint-disable-next-line no-console
      console.debug("[ThermalAccountant] activity fetch:", err);
      if (fetchId === this._fetchId && !this._events) this._events = [];
    } finally {
      if (fetchId === this._fetchId) this._loading = false;
    }
  }

  static styles = [
    tokens,
    css`
      :host {
        display: block;
        min-width: 0;
      }

      .filters {
        display: flex;
        flex-direction: column;
        gap: var(--rs-space-3);
        margin-bottom: var(--rs-space-4);
      }

      ha-card {
        overflow: hidden;
        padding: var(--rs-space-1) 0;
      }

      .state {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: 64px 16px;
        text-align: center;
        color: var(--secondary-text-color);
      }

      .state ha-icon {
        --mdc-icon-size: 48px;
        opacity: 0.4;
      }

      .state p {
        font-size: 15px;
        max-width: 420px;
        line-height: 1.5;
        margin-top: 16px;
      }
    `,
  ];
}

declare global {
  interface HTMLElementTagNameMap {
    "rs-activity": RsActivity;
  }
}
