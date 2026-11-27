// pages/historico.ts – Tela de Histórico de ações e eventos do banco SQLite

import { renderSidebar, renderLayout } from "./sidebar.ts";
import { ApiService, Leitura } from "../services/api.ts";

export async function renderHistorico() {
  const app = document.getElementById("app");
  if (!app) return;
  app.innerHTML = "";

  const sidebar = renderSidebar("#historico");
  app.appendChild(sidebar);

  const main = renderLayout("#historico");
  main.innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 8px;">
      <div>
        <h2 class="page-title" style="margin-bottom:4px;">Histórico de Leituras</h2>
        <p class="page-subtitle" style="margin-bottom:0;">Registros salvos no banco de dados SQLite (ESP8266 + DHT22)</p>
      </div>
      <button id="btn-atualizar-historico" style="background:#2e7d32; color:#fff; border:none; padding:8px 16px; border-radius:8px; cursor:pointer; font-weight:600;">
        🔄 Atualizar
      </button>
    </div>

    <div class="history-list" id="lista-historico-db">
      <div style="background:#fff; border-radius:12px; padding:20px; text-align:center; color:#777;">
        Carregando histórico do servidor...
      </div>
    </div>
  `;

  app.appendChild(main);

  async function carregarHistorico() {
    const listaEl = document.getElementById("lista-historico-db");
    if (!listaEl) return;

    try {
      const leituras = await ApiService.getHistorico(30);
      if (leituras && leituras.length > 0) {
        listaEl.innerHTML = leituras.map((item: Leitura) => {
          const d = new Date(item.timestamp).toLocaleString("pt-BR");
          return `
            <div class="history-item">
              <div>
                <span class="hist-action">📡 ${item.device_id} &nbsp;|&nbsp; 🌡️ ${item.temperatura.toFixed(1)}°C &nbsp;|&nbsp; 💧 ${item.umidade.toFixed(0)}%</span>
              </div>
              <span class="hist-date">${d}</span>
            </div>
          `;
        }).join("");
      } else {
        listaEl.innerHTML = `
          <div style="background:#fff; border-radius:12px; padding:24px; text-align:center; color:#666;">
            Nenhum registro encontrado no banco de dados. Envie uma leitura pelo ESP8266 para <code>/api/leituras</code>.
          </div>
        `;
      }
    } catch {
      listaEl.innerHTML = `
        <div style="background:#ffebee; color:#c62828; border-radius:12px; padding:20px; text-align:center;">
          Não foi possível conectar ao servidor backend (porta 5000).
        </div>
      `;
    }
  }

  carregarHistorico();

  const btn = document.getElementById("btn-atualizar-historico");
  if (btn) {
    btn.addEventListener("click", carregarHistorico);
  }
}
