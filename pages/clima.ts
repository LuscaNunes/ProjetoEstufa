// pages/clima.ts – Tela de Clima com status de sinal do ESP8266

import { renderSidebar, renderLayout } from "./sidebar.ts";
import { ApiService, Leitura } from "../services/api.ts";

let climaInterval: number | null = null;

export function renderClima() {
  const app = document.getElementById("app");
  if (!app) return;
  app.innerHTML = "";

  if (climaInterval) {
    clearInterval(climaInterval);
    climaInterval = null;
  }

  const sidebar = renderSidebar("#clima");
  app.appendChild(sidebar);

  const main = renderLayout("#clima");
  main.innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 8px;">
      <div>
        <h2 class="page-title" style="margin-bottom:4px;">Clima da Estufa</h2>
        <p class="page-subtitle" style="margin-bottom:0;">Monitoramento microclimático com ESP8266 + DHT22</p>
      </div>
      <span class="iot-status-badge" id="clima-status-badge">
        <span class="status-dot status-loading"></span> Conectando...
      </span>
    </div>

    <div class="cards-grid">
      <div class="climate-card temperature">
        <span class="card-icon">🌡️</span>
        <span class="card-label">Temperatura do Ar</span>
        <span class="card-value" id="clima-temp">--.-°C</span>
        <span class="card-range" id="clima-temp-range">Mín. 20° • Máx. 30°</span>
      </div>

      <div class="climate-card humidity-air">
        <span class="card-icon">💧</span>
        <span class="card-label">Umidade do Ar</span>
        <span class="card-value" id="clima-umid">--%</span>
        <span class="card-range" id="clima-umid-range">Ideal: 40% a 85%</span>
      </div>

      <div class="climate-card">
        <span class="card-icon">🍃</span>
        <span class="card-label">Sensação Térmica</span>
        <span class="card-value" id="clima-sensacao">--.-°C</span>
        <span class="card-range" id="clima-sensacao-desc">Calculada com base no ar</span>
      </div>

      <div class="climate-card humidity-soil">
        <span class="card-icon">🌱</span>
        <span class="card-label">Status Ambiental</span>
        <span class="card-value" id="clima-status-amb" style="font-size:1.5rem; color:#888;">--</span>
        <span class="card-range" id="clima-hora-leitura">Aguardando telemetria...</span>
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

  async function atualizarClima() {
    try {
      const leitura = await ApiService.getUltimaLeitura();
      const badge = document.getElementById("clima-status-badge");
      const tempEl = document.getElementById("clima-temp");
      const umidEl = document.getElementById("clima-umid");
      const sensacaoEl = document.getElementById("clima-sensacao");
      const statusAmbEl = document.getElementById("clima-status-amb");
      const horaEl = document.getElementById("clima-hora-leitura");

      if (leitura) {
        const dataLeitura = new Date(leitura.timestamp).getTime();
        const agora = Date.now();
        const segundosAtras = Math.max(0, Math.floor((agora - dataLeitura) / 1000));
        const isOnline = segundosAtras <= 12;

        if (tempEl) tempEl.textContent = `${leitura.temperatura.toFixed(1)}°C`;
        if (umidEl) umidEl.textContent = `${leitura.umidade.toFixed(0)}%`;
        
        if (sensacaoEl) {
          const t = leitura.temperatura;
          const rh = leitura.umidade;
          const heatIndex = t + (0.5555 * ((6.11 * Math.exp(5417.7530 * (1/273.16 - 1/(273.15 + t))) * (rh/100)) - 10));
          sensacaoEl.textContent = `${heatIndex.toFixed(1)}°C`;
        }

        if (horaEl) {
          const d = new Date(leitura.timestamp);
          horaEl.textContent = `Último envio: ${d.toLocaleTimeString("pt-BR")} (${formatarTempoDecorrido(segundosAtras)})`;
        }

        if (isOnline) {
          if (badge) {
            badge.innerHTML = `<span class="status-dot status-online"></span> ESP8266 Conectado (Ao Vivo)`;
          }
          if (statusAmbEl) {
            if (leitura.temperatura >= 24 || leitura.umidade > 85) {
              statusAmbEl.textContent = "Alerta: Ventilação";
              statusAmbEl.style.color = "#d32f2f";
            } else {
              statusAmbEl.textContent = "Ambiente Estável";
              statusAmbEl.style.color = "#2e7d32";
            }
          }
        } else {
          if (badge) {
            badge.innerHTML = `<span class="status-dot status-warning"></span> ESP8266 Offline (${formatarTempoDecorrido(segundosAtras)})`;
          }
          if (statusAmbEl) {
            statusAmbEl.textContent = "Sem sinal ao vivo";
            statusAmbEl.style.color = "#888";
          }
        }
      }
    } catch {
      const badge = document.getElementById("clima-status-badge");
      if (badge) {
        badge.innerHTML = `<span class="status-dot status-error"></span> Servidor Offline`;
      }
    }
  }

  atualizarClima();
  climaInterval = window.setInterval(atualizarClima, 2000);
}
