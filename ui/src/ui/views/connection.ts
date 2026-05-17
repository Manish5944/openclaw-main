import { html } from "lit";
import { t } from "../../i18n/index.ts";
import { icons } from "../icons.ts";

export type ConnectionProps = {
  apiKeys: { provider: string; label: string; isSet: boolean; envKey: string; masked?: string }[];
  onSaveApiKey: (envKey: string, value: string) => void;
};

export function renderConnection(props: ConnectionProps) {
  const handleSave = (e: Event) => {
    e.preventDefault();
    const form = e.target as HTMLFormElement;
    const providerEnvKey = (form.elements.namedItem("provider") as HTMLSelectElement).value;
    const apiKey = (form.elements.namedItem("apiKey") as HTMLInputElement).value;
    if (providerEnvKey && apiKey.trim()) {
      props.onSaveApiKey(providerEnvKey, apiKey.trim());
      (form.elements.namedItem("apiKey") as HTMLInputElement).value = "";
    }
  };

  return html`
    <div class="overview">
      <div class="content-header">
        <div class="content-header__title">
          <h1>${icons.zap} ${t("tabs.connection")}</h1>
          <p class="muted">Configure model providers and API keys for the assistant</p>
        </div>
      </div>

      <div class="overview-grid">
        <div class="overview-card overview-card--glass">
          <div class="overview-card__header">
            <h3 class="overview-card__title">Setup Provider</h3>
          </div>
          <div class="overview-card__content">
            <p class="muted" style="margin-bottom: 1.5rem;">
              Select a model provider and enter its API key. These keys are stored in your local
              configuration and used for inference.
            </p>

            <form @submit=${handleSave} class="config-form-stack">
              <label class="config-field">
                <span class="config-field__label">Model Provider</span>
                <div class="config-select-wrapper">
                  <select name="provider" class="config-field__input" required>
                    <option value="" disabled selected>Select a provider...</option>
                    ${props.apiKeys.map((k) => html`<option value=${k.envKey}>${k.label}</option>`)}
                  </select>
                  <span class="config-select-chevron">${icons.chevronDown}</span>
                </div>
              </label>

              <label class="config-field">
                <span class="config-field__label">API Key</span>
                <div class="config-input-wrapper">
                  <input
                    type="password"
                    name="apiKey"
                    class="config-field__input"
                    placeholder="Paste API Key here..."
                    required
                  />
                  <span class="config-input-icon">${icons.key}</span>
                </div>
              </label>

              <button
                type="submit"
                class="btn btn--primary btn--pill btn--glow"
                style="margin-top: 0.5rem;"
              >
                ${icons.save} Save Connection
              </button>
            </form>
          </div>
        </div>

        <div class="overview-card overview-card--glass">
          <div class="overview-card__header">
            <h3 class="overview-card__title">Provider Status</h3>
          </div>
          <div class="overview-card__content">
            <div class="connection-status-list">
              ${props.apiKeys.map(
                (k) => html`
                  <div class="connection-status-item">
                    <div class="connection-status-info">
                      <span class="connection-status-label">${k.label}</span>
                      <span class="connection-status-env muted">${k.envKey}</span>
                    </div>
                    <div class="connection-status-badge ${k.isSet ? "active" : ""}">
                      <span class="status-dot"></span>
                      ${k.isSet ? k.masked || "Configured" : "Not configured"}
                    </div>
                  </div>
                `,
              )}
            </div>
          </div>
        </div>
      </div>
    </div>

    <style>
      .config-form-stack {
        display: flex;
        flex-direction: column;
        gap: 1.25rem;
      }
      .connection-status-list {
        display: flex;
        flex-direction: column;
        gap: 0.75rem;
      }
      .connection-status-item {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 0.75rem 1rem;
        background: rgba(255, 255, 255, 0.03);
        border: 1px solid rgba(255, 255, 255, 0.05);
        border-radius: var(--radius-md);
        transition: all 0.2s ease;
      }
      .connection-status-item:hover {
        background: rgba(255, 255, 255, 0.05);
        border-color: rgba(255, 255, 255, 0.1);
      }
      .connection-status-info {
        display: flex;
        flex-direction: column;
        gap: 0.125rem;
      }
      .connection-status-label {
        font-weight: 500;
        font-size: 0.9375rem;
      }
      .connection-status-env {
        font-size: 0.75rem;
        font-family: var(--font-mono);
        opacity: 0.6;
      }
      .connection-status-badge {
        display: inline-flex;
        align-items: center;
        gap: 0.5rem;
        padding: 0.375rem 0.75rem;
        background: rgba(255, 255, 255, 0.05);
        border-radius: var(--radius-full);
        font-size: 0.8125rem;
        font-weight: 500;
        color: var(--muted);
      }
      .connection-status-badge.active {
        background: rgba(16, 185, 129, 0.1);
        color: #10b981;
      }
      .connection-status-badge .status-dot {
        width: 6px;
        height: 6px;
        border-radius: 50%;
        background: currentColor;
      }
      .btn--pill {
        border-radius: var(--radius-full);
        padding-left: 1.5rem;
        padding-right: 1.5rem;
      }
      .btn--glow:hover {
        box-shadow: 0 0 15px rgba(var(--accent-rgb, 99, 102, 241), 0.4);
      }
    </style>
  `;
}
