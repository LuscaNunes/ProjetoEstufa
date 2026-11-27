// pages/login.ts – tela de login idêntica ao Figma

interface LoginDeps {
  login: (email: string, password: string) => boolean;
  checkAuth: () => boolean;
}

export function renderLogin({ login, checkAuth }: LoginDeps) {
  const app = document.getElementById("app");
  if (!app) return;
  app.innerHTML = "";

  // Login não usa sidebar – tela cheia centralizada
  app.style.padding = "0";
  app.style.gap = "0";
  app.style.display = "flex";

  const container = document.createElement("div");
  container.className = "login-container";
  container.innerHTML = `
    <div class="login-box">
      <div class="login-brand">
        <img src="./imagens/logo.jpeg" alt="Logo Estufa" class="login-logo-img" onerror="this.style.display='none'" />
        <h2>🌿 Estufa +</h2>
      </div>
      <p>Faça login para acessar o painel</p>
      <form id="login-form">
        <label for="email">E-mail</label>
        <input type="email" id="email" placeholder="seu@email.com" required />
        <label for="password">Senha</label>
        <input type="password" id="password" placeholder="••••••" required />
        <div class="login-error" id="login-error">Credenciais inválidas. Tente novamente.</div>
        <button type="submit">Entrar</button>
      </form>
      <div class="forgot-link">
        <a href="#">Esqueceu a senha?</a>
      </div>
    </div>
  `;

  app.appendChild(container);

  // Form handler
  setTimeout(() => {
    const form = document.getElementById("login-form") as HTMLFormElement;
    if (form) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const email = (document.getElementById("email") as HTMLInputElement).value;
        const password = (document.getElementById("password") as HTMLInputElement).value;
        if (login(email, password)) {
          // Restore app styles
          app.style.padding = "";
          app.style.display = "";
          app.style.gap = "";
          window.location.hash = "#home";
        } else {
          const errorEl = document.getElementById("login-error");
          if (errorEl) errorEl.style.display = "block";
        }
      });
    }
  }, 0);
}
