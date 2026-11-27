// pages/home.ts – Tela Home com detecção real de heartbeat / status do ESP8266

import { renderSidebar, renderLayout } from "./sidebar.ts";
import { ApiService, Leitura } from "../services/api.ts";

let pollingInterval: number | null = null;

export function renderHome() {
  const app = document.getElementById("app");
  if (!app) return;
  app.innerHTML = "";

  if (pollingInterval) {
    clearInterval(pollingInterval);
    pollingInterval = null;
  }

  const sidebar = renderSidebar("#home");
  app.appendChild(sidebar);

  const main = renderLayout("#home");

  main.innerHTML = `
    <!-- Card Principal (Planta Ativa) -->
    <div class="hero-card">
      <img src="./imagens/geral.jpeg" alt="Rúcula - Estufa" />
      <div class="hero-badge">
        <div class="badge-dot"></div>
        Planta ativa
      </div>
      <div class="hero-overlay">
        <div class="hero-subtitle">Regras otimizadas para</div>
        <div class="hero-title">Rúcula</div>
        <div class="hero-scientific">Eruca sativa (Nome científico)</div>
      </div>
    </div>

    <!-- Cabeçalho da Seção de Clima com Status de Conexão -->
    <div class="climate-header">
      <div>
        <h3>Clima da estufa</h3>
        <span class="iot-status-badge" id="iot-conn-status">
          <span class="status-dot status-loading"></span> Verificando sinal do ESP...
        </span>
      </div>
      <div class="climate-header-right">
        <span class="iot-last-update" id="iot-last-update">Última leitura: --:--:--</span>
        <a class="realtime-link" href="#dashboard">Ver Dashboard</a>
      </div>
    </div>

    <!-- Grade de Cards de Telemetria Dinâmica -->
    <div class="cards-grid">
      <!-- Temperatura -->
      <div class="climate-card temperature">
        <span class="card-icon">🌡️</span>
        <span class="card-label">Temperatura do Ar</span>
        <span class="card-value" id="val-temperatura">--.-°C</span>
        <span class="card-range" id="status-temperatura">Aguardando dados...</span>
      </div>

      <!-- Umidade do Ar -->
      <div class="climate-card humidity-air">
        <span class="card-icon">💧</span>
        <span class="card-label">Umidade do Ar</span>
        <span class="card-value" id="val-umidade">--%</span>
        <span class="card-range" id="status-umidade">Aguardando dados...</span>
      </div>

      <!-- Estado do Clima / Rúcula -->
      <div class="climate-card humidity-soil">
        <span class="card-icon">🌿</span>
        <span class="card-label">Condição Térmica</span>
        <span class="card-value" id="val-condicao" style="font-size:1.5rem; color:#888;">--</span>
        <span class="card-range" id="status-condicao">Aguardando dados...</span>
      </div>

      <!-- Dispositivo Conectado -->
      <div class="climate-card">
        <span class="card-icon">📡</span>
        <span class="card-label">Transmissão ESP8266</span>
        <span class="card-value" id="val-device" style="font-size: 1.4rem;">Desconectado</span>
        <span class="card-range" id="status-device" style="color:#d32f2f;">Dispositivo offline</span>
      </div>
    </div>

    <!-- Linha de Informações de Irrigação e Frequência -->
    <div class="info-cards-row">
      <div class="info-card">
        <span class="info-icon">⏱️</span>
        <div class="info-content">
          <span class="info-label">Intervalo de Leitura (DHT22)</span>
          <span class="info-value">A cada 2 segundos</span>
        </div>
      </div>
      <div class="info-card">
        <span class="info-icon">💧</span>
        <div class="info-content">
          <span class="info-label">Ventilação / Cooler</span>
          <span class="info-value" id="info-ventilacao">Ativa acima de 24°C</span>
        </div>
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

  function atualizarCards(leitura: Leitura) {
    const tempEl = document.getElementById("val-temperatura");
    const tempStatusEl = document.getElementById("status-temperatura");
    const umidEl = document.getElementById("val-umidade");
    const umidStatusEl = document.getElementById("status-umidade");
    const condEl = document.getElementById("val-condicao");
    const condStatusEl = document.getElementById("status-condicao");
    const devEl = document.getElementById("val-device");
    const devStatusEl = document.getElementById("status-device");
    const lastUpdateEl = document.getElementById("iot-last-update");
    const statusBadge = document.getElementById("iot-conn-status");

    // Cálculo de tempo real: se o último envio foi há mais de 10 segundos, o ESP está offline
    const dataLeitura = new Date(leitura.timestamp).getTime();
    const agora = Date.now();
    const segundosAtras = Math.max(0, Math.floor((agora - dataLeitura) / 1000));
    const isOnline = segundosAtras <= 12;

    if (tempEl) tempEl.textContent = `${leitura.temperatura.toFixed(1)}°C`;
    if (tempStatusEl) {
      if (leitura.temperatura < 20) {
        tempStatusEl.textContent = "Baixa (<20°C)";
        tempStatusEl.style.color = "#0288d1";
      } else if (leitura.temperatura >= 24) {
        tempStatusEl.textContent = "Alta (Cooler ligado)";
        tempStatusEl.style.color = "#d32f2f";
      } else {
        tempStatusEl.textContent = "Faixa Ideal (20°C - 24°C)";
        tempStatusEl.style.color = "#2e7d32";
      }
    }

    if (umidEl) umidEl.textContent = `${leitura.umidade.toFixed(0)}%`;
    if (umidStatusEl) {
      if (leitura.umidade < 40) {
        umidStatusEl.textContent = "Ar Seco";
        umidStatusEl.style.color = "#f57c00";
      } else if (leitura.umidade > 85) {
        umidStatusEl.textContent = "Umidade Alta (>85%)";
        umidStatusEl.style.color = "#0288d1";
      } else {
        umidStatusEl.textContent = "Umidade Ideal (40% - 85%)";
        umidStatusEl.style.color = "#2e7d32";
      }
    }

    if (condEl && condStatusEl) {
      if (leitura.temperatura >= 24 || leitura.umidade > 85) {
        condEl.textContent = "Cooler Ativo";
        condEl.style.color = "#f57c00";
        condStatusEl.textContent = "Resfriando estufa";
      } else {
        condEl.textContent = "Clima Ideal";
        condEl.style.color = "#2e7d32";
        condStatusEl.textContent = "Ambiente equilibrado";
      }
    }

    if (lastUpdateEl) {
      const dataHora = new Date(leitura.timestamp);
      lastUpdateEl.textContent = `Último envio: ${dataHora.toLocaleTimeString("pt-BR")} (${formatarTempoDecorrido(segundosAtras)})`;
    }

    if (isOnline) {
      if (devEl) devEl.textContent = leitura.device_id;
      if (devStatusEl) {
        devStatusEl.textContent = "Transmitindo em tempo real";
        devStatusEl.style.color = "#2e7d32";
      }
      if (statusBadge) {
        statusBadge.innerHTML = `<span class="status-dot status-online"></span> ESP8266 Online (Ao Vivo)`;
      }
    } else {
      if (devEl) devEl.textContent = `${leitura.device_id} (Off)`;
      if (devStatusEl) {
        devStatusEl.textContent = `Sem sinal ${formatarTempoDecorrido(segundosAtras)}`;
        devStatusEl.style.color = "#d32f2f";
      }
      if (statusBadge) {
        statusBadge.innerHTML = `<span class="status-dot status-warning"></span> ESP8266 Offline (${formatarTempoDecorrido(segundosAtras)})`;
      }
    }
  }

  async function sincronizarDados() {
    try {
      const leitura = await ApiService.getUltimaLeitura();
      const statusBadge = document.getElementById("iot-conn-status");
      
      if (leitura) {
        atualizarCards(leitura);
      } else {
        if (statusBadge) {
          statusBadge.innerHTML = `<span class="status-dot status-warning"></span> Nenhuma leitura recebida ainda`;
        }
      }
    } catch {
      const statusBadge = document.getElementById("iot-conn-status");
      if (statusBadge) {
        statusBadge.innerHTML = `<span class="status-dot status-error"></span> Servidor local desligado`;
      }
    }
  }

  sincronizarDados();
  pollingInterval = window.setInterval(sincronizarDados, 2000);
}
