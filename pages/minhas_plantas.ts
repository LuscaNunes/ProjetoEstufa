// pages/minhas_plantas.ts – tela de Minhas Plantas com carregamento dinâmico e remoção

import { renderSidebar, renderLayout } from "./sidebar.ts";
import { ApiService, Planta } from "../services/api.ts";

function getIconePlanta(nome: string): string {
  const n = nome.toLowerCase();
  if (n.includes("rúcula") || n.includes("rucula")) return "🌿";
  if (n.includes("tomate")) return "🍅";
  if (n.includes("alface")) return "🥬";
  if (n.includes("morango")) return "🍓";
  if (n.includes("pimenta")) return "🌶️";
  if (n.includes("cenoura")) return "🥕";
  if (n.includes("manjericão") || n.includes("manjericao")) return "🌱";
  return "🌱";
}

export async function renderMinhasPlantas() {
  const app = document.getElementById("app");
  if (!app) return;
  app.innerHTML = "";

  const sidebar = renderSidebar("#minhas-plantas");
  app.appendChild(sidebar);

  const main = renderLayout("#minhas-plantas");
  main.innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 20px; flex-wrap: wrap; gap: 12px;">
      <div>
        <h2 class="page-title" style="margin-bottom:4px;">Minhas Plantas</h2>
        <p class="page-subtitle" style="margin-bottom:0;">Plantas cadastradas na sua estufa inteligente</p>
      </div>
      <a href="#cadastrar-planta" class="btn-primary" style="display: inline-flex; align-items: center; gap: 8px; text-decoration: none; padding: 10px 18px; border-radius: 10px; font-weight: 600; font-size: 0.9rem;">
        <span>+</span> Cadastrar Nova Planta
      </a>
    </div>

    <div class="plant-list" id="lista-plantas-container">
      <div style="grid-column: 1 / -1; padding: 40px; text-align: center; color: #888;">
        Carregando plantas...
      </div>
    </div>
  `;

  app.appendChild(main);

  // Busca e renderiza as plantas cadastradas
  async function carregarLista() {
    const container = document.getElementById("lista-plantas-container");
    if (!container) return;

    try {
      const plantas = await ApiService.getPlantas();

      if (!plantas || plantas.length === 0) {
        container.innerHTML = `
          <div style="grid-column: 1 / -1; background: #fff; border-radius: 16px; padding: 40px; text-align: center; box-shadow: 0 2px 8px rgba(0,0,0,0.05);">
            <span style="font-size: 3rem;">🌱</span>
            <h3 style="margin: 16px 0 8px 0; color: #333;">Nenhuma planta cadastrada</h3>
            <p style="color: #777; margin-bottom: 20px;">Adicione a primeira planta para monitorar no sistema.</p>
            <a href="#cadastrar-planta" class="btn-primary" style="display: inline-block; text-decoration: none; padding: 10px 20px; border-radius: 10px;">
              Cadastrar Agora
            </a>
          </div>
        `;
        return;
      }

      container.innerHTML = plantas.map((planta: Planta) => {
        const icone = getIconePlanta(planta.nome);
        return `
          <div class="plant-item" style="position: relative;">
            <div style="display: flex; justify-content: space-between; align-items: flex-start;">
              <span class="plant-name" style="font-size: 1.1rem;">${icone} ${planta.nome}</span>
              ${planta.id ? `
                <button class="btn-deletar-planta" data-id="${planta.id}" title="Excluir planta" style="background: transparent; border: none; cursor: pointer; color: #d32f2f; font-size: 1rem; padding: 4px; border-radius: 6px; transition: background 0.2s;">
                  🗑️
                </button>
              ` : ''}
            </div>
            <span class="plant-species" style="color: #666;">${planta.especie}</span>
            <span class="plant-location" style="display: flex; align-items: center; gap: 4px; color: #888;">
              📍 ${planta.local}
            </span>
          </div>
        `;
      }).join("");

      // Adiciona listener para botões de deletar
      document.querySelectorAll(".btn-deletar-planta").forEach((btn) => {
        btn.addEventListener("click", async (e) => {
          e.stopPropagation();
          const target = e.currentTarget as HTMLElement;
          const id = Number(target.getAttribute("data-id"));
          if (!id) return;

          if (confirm("Deseja realmente remover esta planta do cadastro?")) {
            await ApiService.deletarPlanta(id);
            carregarLista();
          }
        });
      });

    } catch (err) {
      console.error("Erro ao carregar plantas:", err);
      container.innerHTML = `
        <div style="grid-column: 1 / -1; padding: 20px; text-align: center; color: #d32f2f;">
          Falha ao carregar lista de plantas.
        </div>
      `;
    }
  }

  carregarLista();
}
