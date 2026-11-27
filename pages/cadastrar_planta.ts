// pages/cadastrar_planta.ts – tela de Cadastro de Planta com persistência

import { renderSidebar, renderLayout } from "./sidebar.ts";
import { ApiService } from "../services/api.ts";

export function renderCadastrarPlanta() {
  const app = document.getElementById("app");
  if (!app) return;
  app.innerHTML = "";

  const sidebar = renderSidebar("#cadastrar-planta");
  app.appendChild(sidebar);

  const main = renderLayout("#cadastrar-planta");
  main.innerHTML = `
    <h2 class="page-title">Cadastrar Planta</h2>
    <p class="page-subtitle">Adicione uma nova planta à sua estufa</p>

    <div class="form-card">
      <form id="cadastrar-form">
        <label for="nome">Nome da planta</label>
        <input type="text" id="nome" placeholder="Ex: Rúcula, Morango, Manjericão" required />

        <label for="especie">Espécie (nome científico)</label>
        <input type="text" id="especie" placeholder="Ex: Eruca sativa, Fragaria vesca" required />

        <label for="local">Localização</label>
        <input type="text" id="local" placeholder="Ex: Estufa principal - Canteiro 1" required />

        <div id="cadastro-feedback" style="margin-top: 12px; display: none; font-size: 0.9rem; font-weight: 500;"></div>

        <div class="form-buttons" style="margin-top: 20px;">
          <button type="submit" class="btn-primary" id="btn-salvar">Salvar Planta</button>
          <button type="button" class="btn-secondary" id="cancelar-btn">Cancelar</button>
        </div>
      </form>
    </div>
  `;

  app.appendChild(main);

  // Handlers
  setTimeout(() => {
    const form = document.getElementById("cadastrar-form") as HTMLFormElement;
    const btnSalvar = document.getElementById("btn-salvar") as HTMLButtonElement;
    const feedback = document.getElementById("cadastro-feedback");

    if (form) {
      form.addEventListener("submit", async (e) => {
        e.preventDefault();

        const nomeInput = document.getElementById("nome") as HTMLInputElement;
        const especieInput = document.getElementById("especie") as HTMLInputElement;
        const localInput = document.getElementById("local") as HTMLInputElement;

        const nome = nomeInput?.value?.trim();
        const especie = especieInput?.value?.trim();
        const local = localInput?.value?.trim();

        if (!nome || !especie || !local) {
          alert("Por favor, preencha todos os campos.");
          return;
        }

        try {
          if (btnSalvar) {
            btnSalvar.disabled = true;
            btnSalvar.textContent = "Salvando...";
          }

          if (feedback) {
            feedback.style.display = "block";
            feedback.style.color = "#2e7d32";
            feedback.textContent = "Salvando planta no banco de dados...";
          }

          await ApiService.cadastrarPlanta({ nome, especie, local });

          if (feedback) {
            feedback.textContent = "✅ Planta cadastrada com sucesso!";
          }

          setTimeout(() => {
            window.location.hash = "#minhas-plantas";
          }, 400);

        } catch (err) {
          console.error("Erro ao salvar planta:", err);
          if (feedback) {
            feedback.style.display = "block";
            feedback.style.color = "#d32f2f";
            feedback.textContent = "Erro ao salvar planta. Tente novamente.";
          }
          if (btnSalvar) {
            btnSalvar.disabled = false;
            btnSalvar.textContent = "Salvar Planta";
          }
        }
      });
    }

    const cancelBtn = document.getElementById("cancelar-btn");
    if (cancelBtn) {
      cancelBtn.addEventListener("click", () => {
        window.location.hash = "#minhas-plantas";
      });
    }
  }, 0);
}
