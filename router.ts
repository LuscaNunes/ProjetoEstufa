// router.ts – roteador SPA com suporte a Route Guard (proteção de rotas)

export class Router {
  private routes: Map<string, () => void>;
  private defaultRoute: string;
  private checkAuth?: () => boolean;

  constructor(
    routes: Map<string, () => void>,
    defaultRoute: string = "#login",
    checkAuth?: () => boolean
  ) {
    this.routes = routes;
    this.defaultRoute = defaultRoute;
    this.checkAuth = checkAuth;
    window.addEventListener("hashchange", () => this.handleRoute());
  }

  /** Navega programaticamente */
  public navigate(hash: string) {
    window.location.hash = hash;
    this.handleRoute();
  }

  public handleRoute() {
    let hash = window.location.hash;
    
    // Se estiver sem hash ou apenas '#', vai para a rota padrão (#login)
    if (!hash || hash === "#") {
      hash = this.defaultRoute;
      window.location.hash = hash;
      return;
    }

    // Guarda de rotas: se não estiver autenticado e não estiver no login, redireciona
    if (this.checkAuth && !this.checkAuth() && hash !== "#login") {
      window.location.hash = "#login";
      return;
    }

    const handler = this.routes.get(hash);
    const appDiv = document.getElementById("app");
    if (!appDiv) return;
    
    // Limpa estilos inline herdados de telas anteriores (ex: login em tela cheia)
    appDiv.removeAttribute("style");
    appDiv.innerHTML = "";

    if (handler) {
      handler();
    } else {
      const fallback = this.routes.get(this.defaultRoute);
      if (fallback) fallback();
    }
  }
}
