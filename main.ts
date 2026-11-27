// main.ts - Ponto de entrada da SPA Estufa

import { Router } from "./router.ts";
import { renderLogin } from "./pages/login.ts";
import { renderHome } from "./pages/home.ts";
import { renderDashboard } from "./pages/dashboard.ts";
import { renderIrrigacao } from "./pages/irrigacao.ts";
import { renderHistorico } from "./pages/historico.ts";
import { renderNotificacoes } from "./pages/notificacoes.ts";
import { renderMinhasPlantas } from "./pages/minhas_plantas.ts";
import { renderCadastrarPlanta } from "./pages/cadastrar_planta.ts";
import { renderMudarSenha } from "./pages/mudar_senha.ts";
import { renderClima } from "./pages/clima.ts";

interface AuthState {
  isAuthenticated: boolean;
  email?: string;
}

let auth: AuthState = { isAuthenticated: false };

export function checkAuth(): boolean {
  // Usa sessionStorage para exigir login ao abrir nova aba/sessão
  const stored = sessionStorage.getItem("auth") || localStorage.getItem("auth");
  if (stored) {
    try {
      auth = JSON.parse(stored);
    } catch {
      auth = { isAuthenticated: false };
    }
  }
  return auth.isAuthenticated;
}

export function login(email: string, password: string): boolean {
  if (email === "teste@gmail.com" && password === "123456") {
    auth = { isAuthenticated: true, email };
    sessionStorage.setItem("auth", JSON.stringify(auth));
    localStorage.setItem("auth", JSON.stringify(auth));
    return true;
  }
  return false;
}

export function logout() {
  auth = { isAuthenticated: false };
  sessionStorage.removeItem("auth");
  localStorage.removeItem("auth");
  router.navigate("#login");
}

// Rotas da aplicação
const routes = new Map<string, () => void>([
  ["#login", () => renderLogin({ login, checkAuth })],
  ["#home", () => renderHome()],
  ["#dashboard", () => renderDashboard()],
  ["#irrigacao", () => renderIrrigacao()],
  ["#historico", () => renderHistorico()],
  ["#notificacoes", () => renderNotificacoes()],
  ["#minhas-plantas", () => renderMinhasPlantas()],
  ["#cadastrar-planta", () => renderCadastrarPlanta()],
  ["#mudar-senha", () => renderMudarSenha()],
  ["#clima", () => renderClima()],
]);

// Roteador iniciando por padrão em '#login' com validação de auth ativa
export const router = new Router(routes, "#login", checkAuth);

// Inicialização: se não autenticado ou rota vazia, força para login
if (!checkAuth() || !window.location.hash || window.location.hash === "#") {
  router.navigate("#login");
} else {
  router.handleRoute();
}

export { auth };
