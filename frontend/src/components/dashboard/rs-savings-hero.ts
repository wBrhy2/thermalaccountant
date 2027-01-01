import { LitElement, html, css, nothing } from "lit";
import { customElement, property } from "lit/decorators.js";
import type { HomeAssistant, SavingsSummary } from "../../types";
import { localize } from "../../utils/localize";
import { formatNumber } from "../../utils/format";
import { UI_LOCALE } from "../../utils/constants";
import { tokens } from "../../styles/tokens";
import "../shared/rs-info-icon";

/**
 * Lifetime savings hero at the top of the Rooms tab. Compares what
 * ThermalAccountant calculated it spent with a plain day/night thermostat
 * holding comfort by day and eco at night.
 */
@customElement("rs-savings-hero")
export class RsSavingsHero extends LitElement {
  @property({ attribute: false }) public hass!: HomeAssistant;
  @property({ attribute: false }) public savings: SavingsSummary | null = null;

  static styles = [
    tokens,
    css`
      :host {
        display: block;
      }

      .hero {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 16px;
        max-width: 780px;
        margin: 0 auto 16px;
        padding: 20px 24px;
        box-sizing: border-box;
        border: 1px solid var(--rs-border);
        border-radius: var(--rs-radius);
        background: linear-gradient(
          135deg,
          color-mix(in srgb, var(--rs-ok) 10%, var(--rs-surface)),
          var(--rs-surface)
        );
        text-align: center;
      }

      .icon {
        flex: none;
        width: 48px;
        height: 48px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        background: color-mix(in srgb, var(--rs-ok) 18%, transparent);
        color: var(--rs-ok-text);
      }

      .icon ha-icon {
        --mdc-icon-size: 28px;
      }

      .copy {
        min-width: 0;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 4px;
      }

      .lead {
        display: flex;
        align-items: center;
        justify-content: center;
        flex-wrap: wrap;
        gap: 6px;
        margin: 0;
        font-size: var(--rs-font-lg);
        line-height: 1.4;
        color: var(--primary-text-color);
      }

      .lead strong {
        font-size: var(--rs-font-xl);
        font-weight: 600;
        color: var(--rs-ok-text);
        font-variant-numeric: tabular-nums;
      }

      .projection {
        margin: 0;
        font-size: var(--rs-font-md);
        line-height: 1.4;
        color: var(--primary-text-color);
      }

      .projection strong {
        font-weight: 600;
        color: var(--rs-ok-text);
        font-variant-numeric: tabular-nums;
      }

      .pending,
      .compare {
        margin: 0;
        font-size: var(--rs-font-sm);
        line-height: 1.4;
        color: var(--secondary-text-color);
      }

      @media (max-width: 600px) {
        .hero {
          flex-direction: column;
          gap: 10px;
          padding: 16px;
        }

        .lead {
          font-size: var(--rs-font-md);
        }
      }
    `,
  ];

  render() {
    const s = this.savings;
    if (!s) return nothing;
    const l = this.hass.language;
    const saved = s.lifetime_saved;
    const costlier = saved < -0.005;
    const projected = s.projected_year;
    const projectedCostlier = projected != null && projected < -0.005;

    const lead = costlier
      ? html`${localize("savings.cost_more_before", l)}
          <strong>${this._money(Math.abs(saved))}</strong>
          ${localize("savings.cost_more_after", l)}`
      : html`${localize("savings.saved_before", l)}
          <strong>${this._money(saved)}</strong>
          ${localize("savings.saved_after", l)}`;

    const projection =
      projected == null
        ? html`<p class="pending">
            ${
              s.tracked_days > 0
                ? localize("savings.projection_pending", l)
                : localize("savings.starting", l)
            }
          </p>`
        : projectedCostlier
          ? html`<p class="projection">
              ${localize("savings.next_year_cost_more_before", l)}
              <strong>${this._money(Math.abs(projected))}</strong>
              ${localize("savings.next_year_cost_more_after", l)}
            </p>`
          : html`<p class="projection">
              ${localize("savings.next_year_before", l)}
              <strong>${this._money(projected)}</strong>
              ${localize("savings.next_year_after", l)}
            </p>`;

    return html`<section class="hero" aria-label=${localize("savings.label", l)}>
      <div class="icon" aria-hidden="true"><ha-icon icon="mdi:piggy-bank-outline"></ha-icon></div>
      <div class="copy">
        <p class="lead">
          <span>${lead}</span>
          <rs-info-icon
            .text=${localize("savings.info", l)}
            .label=${localize("common.learn_more", l)}
          ></rs-info-icon>
        </p>
        ${projection}
        <p class="compare">
          ${localize("savings.compare", l, {
            actual: this._money(s.lifetime_actual),
            baseline: this._money(s.lifetime_baseline),
          })}
        </p>
      </div>
    </section>`;
  }

  private _money(value: number): string {
    const currency = (this.savings?.currency || this.hass.config.currency || "USD").toUpperCase();
    const digits = Math.abs(value) >= 1000 ? 0 : 2;
    try {
      return new Intl.NumberFormat(UI_LOCALE, {
        style: "currency",
        currency,
        currencyDisplay: "narrowSymbol",
        minimumFractionDigits: digits,
        maximumFractionDigits: digits,
      }).format(value);
    } catch {
      return `$${formatNumber(value, digits, digits)}`;
    }
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "rs-savings-hero": RsSavingsHero;
  }
}
