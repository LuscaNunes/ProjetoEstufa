// pages/notificacoes.ts – tela de Notificações com sidebar

import { renderSidebar, renderLayout } from "./sidebar.ts";

export function renderNotificacoes() {
  const app = document.getElementById("app");
  if (!app) return;
  app.innerHTML = "";

  const sidebar = renderSidebar("#notificacoes");
  app.appendChild(sidebar);

  const main = renderLayout("#notificacoes");
  main.innerHTML = `
    <h2 class="page-title">Notificações</h2>
    <p class="page-subtitle">Alertas e avisos do sistema</p>

    <div class="notification-list">
      <div class="notification-item">
        <span class="notif-icon">⚠️</span>
        <div class="notif-content">
          <div class="notif-title">Temperatura elevada detectada</div>
          <div class="notif-time">Há 2 horas</div>
        </div>
      </div>
      <div class="notification-item">
        <span class="notif-icon">💧</span>
        <div class="notif-content">
          <div class="notif-title">Irrigação automática concluída</div>
          <div class="notif-time">Há 3 horas</div>
        </div>
      </div>
      <div class="notification-item">
        <span class="notif-icon">✅</span>
        <div class="notif-content">
          <div class="notif-title">Sistema calibrado com sucesso</div>
          <div class="notif-time">Ontem</div>
        </div>
      </div>
      <div class="notification-item">
        <span class="notif-icon">🔔</span>
        <div class="notif-content">
          <div class="notif-title">Nova atualização disponível</div>
          <div class="notif-time">2 dias atrás</div>
        </div>
      </div>
    </div>
  `;

  app.appendChild(main);
}
