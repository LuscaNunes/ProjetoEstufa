// pages/nav.ts – shared navigation bar component

import { logout } from "../main.ts";

export function renderNav(activeHash: string) {
  const nav = document.createElement("nav");
  const links = [
    { hash: "#home", label: "Home" },
    { hash: "#dashboard", label: "Dashboard" },
    { hash: "#irrigacao", label: "Irrigação" },
    { hash: "#historico", label: "Histórico" },
    { hash: "#notificacoes", label: "Notificações" },
    { hash: "#minhas-plantas", label: "Minhas Plantas" },
    { hash: "#cadastrar-planta", label: "Cadastrar Planta" },
    { hash: "#mudar-senha", label: "Mudar Senha" },
  ];

  links.forEach((link) => {
    const a = document.createElement("a");
    a.href = link.hash;
    a.textContent = link.label;
    if (link.hash === activeHash) a.classList.add("active");
    nav.appendChild(a);
  });

  const logoutBtn = document.createElement("button");
  logoutBtn.textContent = "Logout";
  logoutBtn.addEventListener("click", () => {
    logout();
  });
  nav.appendChild(logoutBtn);

  return nav;
}
