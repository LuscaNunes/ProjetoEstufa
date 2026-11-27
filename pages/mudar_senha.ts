// pages/mudar_senha.ts – tela de Mudança de Senha com sidebar

import { renderSidebar, renderLayout } from "./sidebar.ts";

export function renderMudarSenha() {
  const app = document.getElementById("app");
  if (!app) return;
  app.innerHTML = "";

  const sidebar = renderSidebar("#mudar-senha");
  app.appendChild(sidebar);

  const main = renderLayout("#mudar-senha");
  main.innerHTML = `
    <h2 class="page-title">Configurações</h2>
    <p class="page-subtitle">Altere sua senha de acesso</p>

    <div class="form-card">
      <form id="senha-form">
        <label for="senha-atual">Senha atual</label>
        <input type="password" id="senha-atual" placeholder="••••••" required />

        <label for="nova-senha">Nova senha</label>
        <input type="password" id="nova-senha" placeholder="••••••" required />

        <label for="confirma-senha">Confirmar nova senha</label>
        <input type="password" id="confirma-senha" placeholder="••••••" required />

        <div class="form-buttons">
          <button type="submit" class="btn-primary">Salvar</button>
        </div>
      </form>
    </div>
  `;

  app.appendChild(main);

  setTimeout(() => {
    const form = document.getElementById("senha-form") as HTMLFormElement;
    if (form) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        alert("Senha alterada com sucesso!");
        window.location.hash = "#home";
      });
    }
  }, 0);
}
