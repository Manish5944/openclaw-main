import { html } from "lit";
import { t } from "../../i18n/index.ts";
import type { AppViewState } from "../app-view-state.ts";
import { icons } from "../icons.ts";
import { normalizeBasePath } from "../navigation.ts";
import { agentLogoUrl } from "./agents-utils.ts";
import { renderConnectCommand } from "./connect-command.ts";

function generateRandomHexToken(): string {
  const arr = new Uint8Array(12);
  if (typeof crypto !== "undefined" && crypto.getRandomValues) {
    crypto.getRandomValues(arr);
  } else {
    for (let i = 0; i < arr.length; i++) {
      arr[i] = Math.floor(Math.random() * 256);
    }
  }
  const suffix = Array.from(arr, (byte) => byte.toString(16).padStart(2, "0")).join("");
  return `openclaw-dev-token-${suffix}`;
}

export function renderLoginGate(state: AppViewState) {
  const basePath = normalizeBasePath(state.basePath ?? "");
  const faviconSrc = agentLogoUrl(basePath);

  return html`
    <div class="login-gate">
      <div class="login-gate__card">
        <div class="login-gate__header">
          <img class="login-gate__logo" src=${faviconSrc} alt="OpenClaw" />
          <div class="login-gate__title">OpenClaw</div>
          <div class="login-gate__sub">${t("login.subtitle")}</div>
        </div>
        <div class="login-gate__form">
          <!-- WebSocket URL field -->
          <label class="field">
            <span>${t("overview.access.wsUrl")}</span>
            <input
              .value=${state.settings.gatewayUrl}
              @input=${(e: Event) => {
                const v = (e.target as HTMLInputElement).value;
                state.applySettings({ ...state.settings, gatewayUrl: v });
              }}
              placeholder="ws://127.0.0.1:18789"
            />
          </label>

          <!-- Gateway Token Generator Section -->
          <div class="token-generator-card">
            <div class="token-generator-header">
              <span class="token-generator-title">🔑 ${t("overview.access.tokenGenerator")}</span>
              <button
                type="button"
                class="btn secondary btn--sm token-generator-btn"
                @click=${() => {
                  const newToken = generateRandomHexToken();
                  state.applySettings({ ...state.settings, token: newToken });
                  (state as unknown as { requestUpdate?: () => void }).requestUpdate?.();
                }}
              >
                ${icons.spark} Generate Token
              </button>
            </div>
            ${state.settings.token
              ? html`
                  <div class="generated-token-info">
                    <div class="generated-token-label">Active / Generated Token:</div>
                    <div class="generated-token-code-row">
                      <code class="generated-token-code">${state.settings.token}</code>
                      <button
                        type="button"
                        class="btn btn--icon btn--sm"
                        style="width: 28px; height: 28px; min-width: 28px; padding: 4px;"
                        title="Copy to clipboard"
                        @click=${() => {
                          void navigator.clipboard.writeText(state.settings.token);
                        }}
                      >
                        ${icons.copy}
                      </button>
                    </div>
                    <div class="generated-token-hint">
                      💡 To use this, add it to your <span class="mono">.env</span> file:
                      <code class="mono">OPENCLAW_GATEWAY_TOKEN=${state.settings.token}</code> and
                      restart the server.
                    </div>
                  </div>
                `
              : html`
                  <div class="generated-token-placeholder">
                    No token generated yet. Click "Generate Token" to create a new secure dev token.
                  </div>
                `}
          </div>

          <!-- Gateway Security Token Input box -->
          <label class="field">
            <span>${t("overview.access.token")}</span>
            <div class="login-gate__secret-row">
              <input
                type=${state.loginShowGatewayToken ? "text" : "password"}
                autocomplete="off"
                .value=${state.settings.token}
                @input=${(e: Event) => {
                  const v = (e.target as HTMLInputElement).value;
                  state.applySettings({ ...state.settings, token: v });
                }}
                placeholder="Paste or type token here"
              />
              <button
                type="button"
                class="btn btn--icon ${state.loginShowGatewayToken ? "active" : ""}"
                title=${state.loginShowGatewayToken ? "Hide Token" : "Show Token"}
                @click=${() => {
                  state.loginShowGatewayToken = !state.loginShowGatewayToken;
                  (state as unknown as { requestUpdate?: () => void }).requestUpdate?.();
                }}
              >
                ${state.loginShowGatewayToken ? icons.eye : icons.eyeOff}
              </button>
            </div>
          </label>

          <div class="login-gate__info">${t("overview.access.connectHint")}</div>
          <button class="btn primary login-gate__connect" @click=${() => state.connect()}>
            ${t("common.connect")}
          </button>
        </div>
        ${state.lastError
          ? html`<div class="callout danger" style="margin-top: 14px;">
              <div>${state.lastError}</div>
            </div>`
          : ""}
        <div class="login-gate__help">
          <div class="login-gate__help-title">${t("overview.connection.title")}</div>
          <ol class="login-gate__steps">
            <li>
              ${t("overview.connection.step1")}${renderConnectCommand("openclaw gateway run")}
            </li>
            <li>${t("overview.connection.step2")} ${renderConnectCommand("openclaw dashboard")}</li>
            <li>${t("overview.connection.step3")}</li>
          </ol>
          <div class="login-gate__docs">
            <a
              class="session-link"
              href="https://docs.openclaw.ai/web/dashboard"
              target="_blank"
              rel="noreferrer"
              >${t("overview.connection.docsLink")}</a
            >
          </div>
        </div>
      </div>
    </div>
  `;
}
