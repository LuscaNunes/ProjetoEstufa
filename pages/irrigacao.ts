// pages/irrigacao.ts – Tela de Irrigação com monitoramento em tempo real da Umidade do Solo

import { renderSidebar, renderLayout } from "./sidebar.ts";
import { ApiService, Leitura } from "../services/api.ts";

let irrigacaoInterval: number | null = null;

export function renderIrrigacao() {
  const app = document.getElementById("app");
  if (!app) return;
  app.innerHTML = "";

  if (irrigacaoInterval) {
    clearInterval(irrigacaoInterval);
    irrigacaoInterval = null;
  }

  const sidebar = renderSidebar("#irrigacao");
  app.appendChild(sidebar);

  const main = renderLayout("#irrigacao");
  main.innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 8px;">
      <div>
        <h2 class="page-title" style="margin-bottom:4px;">Irrigação & Umidade do Solo</h2>
        <p class="page-subtitle" style="margin-bottom:0;">Monitoramento em tempo real do sensor de solo (HN-888 / HW-080)</p>
      </div>
      <span class="iot-status-badge" id="irrigacao-status-badge">
        <span class="status-dot status-loading"></span> Conectando...
      </span>
    </div>

    <!-- Cards Principais da Irrigação -->
    <div class="cards-grid">
      <!-- 1. Umidade do Solo Atual -->
      <div class="climate-card humidity-soil" style="border-left: 4px solid #4caf50;">
        <span class="card-icon">🌱</span>
        <span class="card-label">Umidade do Solo</span>
        <span class="card-value" id="val-umidade-solo" style="color: #2e7d32;">--%</span>
        <span class="card-range" id="status-solo-range">Ideal: 30% a 70%</span>
      </div>

      <!-- 2. Status do Solo / Irrigação -->
      <div class="climate-card">
        <span class="card-icon">💧</span>
        <span class="card-label">Condição do Solo</span>
        <span class="card-value" id="val-condicao-solo" style="font-size:1.4rem; color:#888;">--</span>
        <span class="card-range" id="desc-condicao-solo">Aguardando telemetria...</span>
      </div>

      <!-- 3. Hardware / Sensor de Solo -->
      <div class="climate-card">
        <span class="card-icon">📡</span>
        <span class="card-label">Sensor de Solo</span>
        <span class="card-value" style="font-size:1.3rem;">HN-888 (A0)</span>
        <span class="card-range">Arduino Mega + ESP8266</span>
      </div>

      <!-- 4. Última Leitura -->
      <div class="climate-card">
        <span class="card-icon">⏱️</span>
        <span class="card-label">Última Atualização</span>
        <span class="card-value" id="val-tempo-solo" style="font-size:1.2rem;">--:--:--</span>
        <span class="card-range" id="desc-tempo-solo">Aguardando dados</span>
      </div>
    </div>

    <!-- Barra e Painel de Diagnóstico do Solo -->
    <div style="margin-top: 24px; background: #fff; border-radius: 16px; padding: 24px; box-shadow: 0 2px 8px rgba(0,0,0,0.05);">
      <h3 style="font-size: 1.1rem; color: #333; margin-top: 0; margin-bottom: 12px;">Nível de Umidade do Solo</h3>
      
      <!-- Barra Visual de Progresso -->
      <div style="width: 100%; height: 20px; background: #e0e0e0; border-radius: 10px; overflow: hidden; margin-bottom: 12px; position: relative;">
        <div id="barra-umidade-solo" style="height: 100%; width: 0%; background: #4caf50; transition: width 0.5s ease, background-color 0.5s ease;"></div>
      </div>
      
      <div style="display:flex; justify-content:space-between; font-size: 0.85rem; color: #777; margin-bottom: 20px;">
        <span>0% (Seco)</span>
        <span>30% (Limite Mínimo)</span>
        <span>70% (Limite Máximo)</span>
        <span>100% (Saturado)</span>
      </div>

      <!-- Recomendações e Informações -->
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 16px;">
        <div style="background: #f9fbf9; border: 1px solid #e1efe1; border-radius: 12px; padding: 16px;">
          <h4 style="margin: 0 0 8px 0; font-size: 0.95rem; color: #2e7d32;">🌾 Parâmetros para Rúcula</h4>
          <p style="margin: 0; font-size: 0.85rem; color: #555; line-height: 1.4;">
            A umidade ideal do solo varia entre <strong>40% e 70%</strong>. Solo abaixo de 30% ativa o alerta de irrigação imediata (LED vermelho no Arduino).
          </p>
        </div>

        <div style="background: #f7f9fc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 16px;">
          <h4 style="margin: 0 0 8px 0; font-size: 0.95rem; color: #1e3a8a;">⚙️ Atuadores e LEDs</h4>
          <p style="margin: 0; font-size: 0.85rem; color: #555; line-height: 1.4;">
            <strong>LED Verde (Pino 33):</strong> Solo com umidade adequada.<br/>
            <strong>LED Vermelho (Pino 28):</strong> Solo seco, necessitando de irrigação.
          </p>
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

  async function atualizarIrrigacao() {
    try {
      const leitura = await ApiService.getUltimaLeitura();
      const badge = document.getElementById("irrigacao-status-badge");
      const soloVal = document.getElementById("val-umidade-solo");
      const condicaoVal = document.getElementById("val-condicao-solo");
      const descCondicao = document.getElementById("desc-condicao-solo");
      const tempoVal = document.getElementById("val-tempo-solo");
      const descTempo = document.getElementById("desc-tempo-solo");
      const barra = document.getElementById("barra-umidade-solo");

      if (!leitura || !leitura.timestamp) {
        if (badge) {
          badge.className = "iot-status-badge badge-offline";
          badge.innerHTML = `<span class="status-dot dot-offline"></span> Aguardando dados`;
        }
        return;
      }

      // Detecção de heartbeat (12s)
      const dataLeitura = new Date(leitura.timestamp);
      const agora = new Date();
      const diffSegundos = Math.max(0, Math.floor((agora.getTime() - dataLeitura.getTime()) / 1000));
      const estaOnline = diffSegundos <= 12;

      // Atualiza badge de status
      if (badge) {
        if (estaOnline) {
          badge.className = "iot-status-badge badge-online";
          badge.innerHTML = `<span class="status-dot dot-online"></span> ESP Online`;
        } else {
          badge.className = "iot-status-badge badge-offline";
          badge.innerHTML = `<span class="status-dot dot-offline"></span> ESP Offline (${formatarTempoDecorrido(diffSegundos)})`;
        }
      }

      // Dados do sensor de solo
      const umidadeSolo = typeof leitura.umidade_solo === "number" ? leitura.umidade_solo : 0;
      
      if (soloVal) {
        soloVal.textContent = `${Math.round(umidadeSolo)}%`;
      }

      // Barra de progresso
      if (barra) {
        const pctClamped = Math.min(100, Math.max(0, umidadeSolo));
        barra.style.width = `${pctClamped}%`;
        if (pctClamped < 30) {
          barra.style.backgroundColor = "#d32f2f"; // Vermelho (seco)
        } else if (pctClamped <= 70) {
          barra.style.backgroundColor = "#2e7d32"; // Verde (ideal)
        } else {
          barra.style.backgroundColor = "#0288d1"; // Azul (muito úmido)
        }
      }

      // Classificação do solo
      if (condicaoVal && descCondicao) {
        if (umidadeSolo < 30) {
          condicaoVal.textContent = "Solo Seco";
          condicaoVal.style.color = "#d32f2f";
          descCondicao.textContent = "Irrigação Necessária (Abaixo de 30%)";
          descCondicao.style.color = "#d32f2f";
        } else if (umidadeSolo <= 70) {
          condicaoVal.textContent = "Solo Ideal";
          condicaoVal.style.color = "#2e7d32";
          descCondicao.textContent = "Umidade excelente para cultivo";
          descCondicao.style.color = "#2e7d32";
        } else {
          condicaoVal.textContent = "Muito Úmido";
          condicaoVal.style.color = "#0288d1";
          descCondicao.textContent = "Solo com água em abundância";
          descCondicao.style.color = "#0288d1";
        }
      }

      // Timestamp
      if (tempoVal && descTempo) {
        const horaStr = dataLeitura.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
        tempoVal.textContent = horaStr;
        descTempo.textContent = formatarTempoDecorrido(diffSegundos);
      }

    } catch (err) {
      console.warn("[Irrigacao] Erro ao buscar telemetria:", err);
      const badge = document.getElementById("irrigacao-status-badge");
      if (badge) {
        badge.className = "iot-status-badge badge-offline";
        badge.innerHTML = `<span class="status-dot dot-offline"></span> Servidor inacessível`;
      }
    }
  }

  // Executa de imediato e repete a cada 2 segundos
  atualizarIrrigacao();
  irrigacaoInterval = window.setInterval(atualizarIrrigacao, 2000);
}
