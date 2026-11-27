// pages/sidebar.ts – sidebar compartilhado idêntico ao Figma

export function renderSidebar(activeHash: string): HTMLElement {
  const sidebar = document.createElement("aside");
  sidebar.className = "sidebar";

  // Logo
  const logo = document.createElement("div");
  logo.className = "sidebar-logo";
  logo.innerHTML = `<img src="./imagens/logo.jpeg" alt="Logo" class="sidebar-logo-img" onerror="this.style.display='none'" /> <span>Estufa</span><span class="plus"> +</span>`;
  sidebar.appendChild(logo);

  // Search
  const search = document.createElement("div");
  search.className = "sidebar-search";
  search.innerHTML = `
    <span class="search-icon">🔍</span>
    <input type="text" placeholder="Pesquisar" />
  `;
  sidebar.appendChild(search);

  // Menu items
  const menuItems = [
    { hash: "#dashboard", label: "Dashboard", icon: "📊" },
    { hash: "#cadastrar-planta", label: "Cadastrar Planta", icon: "📝" },
    { hash: "#minhas-plantas", label: "Minhas Plantas", icon: "🌱" },
    { hash: "#irrigacao", label: "Irrigação", icon: "💧" },
    { hash: "#clima", label: "Clima", icon: "🌤️" },
    { hash: "#historico", label: "Histórico", icon: "📋" },
    { hash: "#notificacoes", label: "Notificações", icon: "🔔" },
    { hash: "#home", label: "Home", icon: "🏠" },
  ];

  const ul = document.createElement("ul");
  ul.className = "sidebar-menu";
  menuItems.forEach((item) => {
    const li = document.createElement("li");
    const a = document.createElement("a");
    a.href = item.hash;
    a.innerHTML = `<span class="menu-icon">${item.icon}</span>${item.label}`;
    if (item.hash === activeHash) a.classList.add("active");
    li.appendChild(a);
    ul.appendChild(li);
  });
  sidebar.appendChild(ul);

  // Footer
  const footer = document.createElement("div");
  footer.className = "sidebar-footer";
  footer.innerHTML = `
    <div class="sidebar-user">
      <div class="avatar">👤</div>
      <div class="user-info">
        <span class="user-name">Usuário Teste</span>
        <span class="user-role">Usuário</span>
      </div>
    </div>
    <a href="#mudar-senha"><span>⚙️</span> Configurações</a>
    <a href="#" class="logout" id="sidebar-logout"><span>🚪</span> Sair</a>
  `;
  sidebar.appendChild(footer);

  // Logout handler
  setTimeout(() => {
    const logoutBtn = document.getElementById("sidebar-logout");
    if (logoutBtn) {
      logoutBtn.addEventListener("click", (e) => {
        e.preventDefault();
        localStorage.removeItem("auth");
        window.location.hash = "#login";
        window.location.reload();
      });
    }
  }, 0);

  return sidebar;
}

/** Helper: creates the standard layout (sidebar + main content area) */
export function renderLayout(activeHash: string): HTMLElement {
  const mainContent = document.createElement("div");
  mainContent.className = "main-content";
  return mainContent;
}
