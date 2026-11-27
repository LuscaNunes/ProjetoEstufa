// pages/dashboard.ts – Tela Dashboard com detecção de ESP8266 Online/Offline

import { renderSidebar, renderLayout } from "./sidebar.ts";
import { ApiService, Leitura } from "../services/api.ts";

let dashboardInterval: number | null = null;

export function renderDashboard() {
  const app = document.getElementById("app");
  if (!app) return;
  app.innerHTML = "";

  if (dashboardInterval) {
    clearInterval(dashboardInterval);
    dashboardInterval = null;
  }

  const sidebar = renderSidebar("#dashboard");
  app.appendChild(sidebar);

  const main = renderLayout("#dashboard");
  main.innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 8px;">
      <div>
        <h2 class="page-title" style="margin-bottom:4px;">Dashboard IoT</h2>
        <p class="page-subtitle" style="margin-bottom:0;">Telemetria recebida do ESP8266 + Arduino Mega</p>
      </div>
      <span class="iot-status-badge" id="dash-status-badge">
        <span class="status-dot status-loading"></span> Monitorando...
      </span>
    </div>

    <!-- Cards Principais -->
    <div class="cards-grid">
      <div class="climate-card temperature">
        <span class="card-icon">🌡️</span>
        <span class="card-label">Temperatura Atual</span>
        <span class="card-value" id="dash-temp">--.-°C</span>
        <span class="card-range">Mín. 20° • Máx. 30°</span>
      </div>

      <div class="climate-card humidity-air">
        <span class="card-icon">💧</span>
        <span class="card-label">Umidade do Ar Atual</span>
        <span class="card-value" id="dash-umid">--%</span>
        <span class="card-range">Faixa ideal: 40% a 85%</span>
      </div>

      <div class="climate-card">
        <span class="card-icon">📡</span>
        <span class="card-label">Dispositivo IoT</span>
        <span class="card-value" id="dash-device" style="font-size:1.4rem;">Desconectado</span>
        <span class="card-range" id="dash-status-conexao" style="color:#d32f2f;">ESP Offline</span>
      </div>

      <div class="climate-card">
        <span class="card-icon">⏱️</span>
        <span class="card-label">Último Envio</span>
        <span class="card-value" id="dash-timestamp" style="font-size:1.2rem;">--:--:--</span>
        <span class="card-range" id="dash-tempo-atras">Aguardando dados</span>
      </div>
    </div>

    <!-- Histórico de Leituras Recentes em Tabela -->
    <div style="margin-top: 24px; background: #fff; border-radius: 16px; padding: 20px; box-shadow: 0 2px 8px rgba(0,0,0,0.05);">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 16px;">
        <h3 style="font-size: 1.1rem; color: #333; margin: 0;">Histórico de Leituras (SQLite)</h3>
        <span style="font-size: 0.8rem; color: #888;" id="dash-total-leituras">Últimos registros</span>
      </div>

      <div style="overflow-x: auto;">
        <table style="width: 100%; border-collapse: collapse; font-size: 0.9rem; text-align: left;">
          <thead>
            <tr style="border-bottom: 2px solid #eee; color: #666;">
              <th style="padding: 10px 8px;">ID</th>
              <th style="padding: 10px 8px;">Dispositivo</th>
              <th style="padding: 10px 8px;">Temperatura</th>
              <th style="padding: 10px 8px;">Umidade do Ar</th>
              <th style="padding: 10px 8px;">Umidade do Solo</th>
              <th style="padding: 10px 8px;">Data / Hora</th>
            </tr>
          </thead>
          <tbody id="dash-table-body">
            <tr>
              <td colspan="6" style="padding: 16px; text-align: center; color: #888;">
                Carregando leituras do banco SQLite...
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `;

  app.appendChild(main);

  function formatarTempoDecorrido(segundos: number): string {
    if (segundos < 60) return `há ${segundos}s`;
    const min = Math.floor(segundos / 60);
    if (min < 60) return `há ${min} min`;
    const horas = Math.floor(min / 60);
    return `há ${horas}h`;
  }

  async function atualizarDashboard() {
    try {
      const [ultima, historico] = await Promise.all([
        ApiService.getUltimaLeitura(),
        ApiService.getHistorico(15)
      ]);

      const badge = document.getElementById("dash-status-badge");
      const devEl = document.getElementById("dash-device");
      const conexaoEl = document.getElementById("dash-status-conexao");
      const tempEl = document.getElementById("dash-temp");
      const umidEl = document.getElementById("dash-umid");
      const timeEl = document.getElementById("dash-timestamp");
      const atrasEl = document.getElementById("dash-tempo-atras");

      if (ultima) {
        const dataLeitura = new Date(ultima.timestamp).getTime();
        const agora = Date.now();
        const segundosAtras = Math.max(0, Math.floor((agora - dataLeitura) / 1000));
        const isOnline = segundosAtras <= 12;

        if (tempEl) tempEl.textContent = `${ultima.temperatura.toFixed(1)}°C`;
        if (umidEl) umidEl.textContent = `${ultima.umidade.toFixed(0)}%`;
        if (timeEl) {
          const d = new Date(ultima.timestamp);
          timeEl.textContent = d.toLocaleTimeString("pt-BR");
        }
        if (atrasEl) {
          atrasEl.textContent = `Recebido ${formatarTempoDecorrido(segundosAtras)}`;
        }

        if (isOnline) {
          if (devEl) devEl.textContent = ultima.device_id;
          if (conexaoEl) {
            conexaoEl.textContent = "Conexão Ativa (Online)";
            conexaoEl.style.color = "#2e7d32";
          }
          if (badge) {
            badge.innerHTML = `<span class="status-dot status-online"></span> ESP8266 Conectado (Ao Vivo)`;
          }
        } else {
          if (devEl) devEl.textContent = `${ultima.device_id} (Off)`;
          if (conexaoEl) {
            conexaoEl.textContent = `Sem sinal ${formatarTempoDecorrido(segundosAtras)}`;
            conexaoEl.style.color = "#d32f2f";
          }
          if (badge) {
            badge.innerHTML = `<span class="status-dot status-warning"></span> ESP8266 Offline (${formatarTempoDecorrido(segundosAtras)})`;
          }
        }
      } else {
        if (badge) {
          badge.innerHTML = `<span class="status-dot status-warning"></span> Sem leituras no banco`;
        }
      }

      const tbody = document.getElementById("dash-table-body");
      if (tbody) {
        if (historico && historico.length > 0) {
          tbody.innerHTML = historico.map((item: Leitura) => {
            const dataStr = new Date(item.timestamp).toLocaleString("pt-BR");
            return `
              <tr style="border-bottom: 1px solid #f0f0f0;">
                <td style="padding: 10px 8px; font-weight: 600;">#${item.id}</td>
                <td style="padding: 10px 8px;"><span style="background:#e8f5e9; color:#2e7d32; padding:3px 8px; border-radius:6px; font-size:0.8rem;">${item.device_id}</span></td>
                <td style="padding: 10px 8px; font-weight: 600;">${item.temperatura.toFixed(1)}°C</td>
                <td style="padding: 10px 8px; font-weight: 600;">${item.umidade.toFixed(0)}%</td>
                <td style="padding: 10px 8px; font-weight: 600; color: #2e7d32;">${item.umidade_solo !== undefined ? item.umidade_solo.toFixed(0) + '%' : '--'}</td>
                <td style="padding: 10px 8px; color: #777;">${dataStr}</td>
              </tr>
            `;
          }).join("");
        } else {
          tbody.innerHTML = `
            <tr>
              <td colspan="6" style="padding: 16px; text-align: center; color: #888;">
                Nenhuma leitura recebida ainda. Ligue o ESP8266 para enviar dados.
              </td>
            </tr>
          `;
        }
      }
    } catch {
      const badge = document.getElementById("dash-status-badge");
      if (badge) {
        badge.innerHTML = `<span class="status-dot status-error"></span> Servidor Desconectado`;
      }
    }
  }

  atualizarDashboard();
  dashboardInterval = window.setInterval(atualizarDashboard, 2000);
}
