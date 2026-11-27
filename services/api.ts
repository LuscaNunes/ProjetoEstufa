// services/api.ts – Serviço de comunicação com o backend FastAPI

export interface Leitura {
  id: number;
  device_id: string;
  temperatura: number;
  umidade: number;
  luminosidade: number;
  umidade_solo?: number;
  timestamp: string;
}

export interface Planta {
  id?: number;
  nome: string;
  especie: string;
  local: string;
  created_at?: string;
}

// Em desenvolvimento ou produção, aponta para a porta 5000 do servidor local
const API_BASE_URL = window.location.port === "5173"
  ? `http://${window.location.hostname}:5000/api`
  : "/api";

export class ApiService {
  /**
   * Obtém a leitura mais recente enviada pelo ESP32
   */
  static async getUltimaLeitura(): Promise<Leitura | null> {
    try {
      const response = await fetch(`${API_BASE_URL}/leituras/ultima`, {
        headers: { "Accept": "application/json" }
      });
      if (!response.ok) {
        throw new Error(`Erro na API (${response.status})`);
      }
      const data = await response.json();
      return data;
    } catch (error) {
      console.warn("[API] Falha ao buscar última leitura:", error);
      throw error;
    }
  }

  /**
   * Obtém o histórico de leituras (para gráficos ou logs)
   */
  static async getHistorico(limite: number = 20): Promise<Leitura[]> {
    try {
      const response = await fetch(`${API_BASE_URL}/leituras?limite=${limite}`, {
        headers: { "Accept": "application/json" }
      });
      if (!response.ok) {
        throw new Error(`Erro na API (${response.status})`);
      }
      return await response.json();
    } catch (error) {
      console.warn("[API] Falha ao buscar histórico:", error);
      throw error;
    }
  }

  /**
   * Verifica a conectividade do servidor
   */
  static async checkHealth(): Promise<boolean> {
    try {
      const response = await fetch(`${API_BASE_URL}/health`);
      return response.ok;
    } catch {
      return false;
    }
  }

  /**
   * Obtém a lista de plantas cadastradas (via API com fallback local)
   */
  static async getPlantas(): Promise<Planta[]> {
    try {
      const response = await fetch(`${API_BASE_URL}/plantas`, {
        headers: { "Accept": "application/json" }
      });
      if (response.ok) {
        const data: Planta[] = await response.json();
        localStorage.setItem("estufa_plantas", JSON.stringify(data));
        return data;
      }
    } catch (err) {
      console.warn("[API] Falha ao buscar plantas da API, usando cache local:", err);
    }

    // Fallback LocalStorage
    const salvo = localStorage.getItem("estufa_plantas");
    if (salvo) {
      try { return JSON.parse(salvo); } catch { /* ignore */ }
    }
    return [
      { id: 1, nome: "Rúcula", especie: "Eruca sativa", local: "Estufa principal" },
      { id: 2, nome: "Tomate", especie: "Solanum lycopersicum", local: "Estufa 2" },
      { id: 3, nome: "Alface", especie: "Lactuca sativa", local: "Estufa principal" }
    ];
  }

  /**
   * Cadastra uma nova planta
   */
  static async cadastrarPlanta(planta: Planta): Promise<Planta> {
    try {
      const response = await fetch(`${API_BASE_URL}/plantas`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json"
        },
        body: JSON.stringify(planta)
      });
      if (response.ok) {
        const nova = await response.json();
        // Atualiza cache local
        const plantas = await ApiService.getPlantas();
        return nova;
      }
    } catch (err) {
      console.warn("[API] Falha ao cadastrar planta na API, gravando localmente:", err);
    }

    // Fallback offline: salva no LocalStorage
    const salvo = localStorage.getItem("estufa_plantas");
    const lista: Planta[] = salvo ? JSON.parse(salvo) : [];
    const novaPlanta: Planta = {
      ...planta,
      id: Date.now(),
      created_at: new Date().toISOString()
    };
    lista.unshift(novaPlanta);
    localStorage.setItem("estufa_plantas", JSON.stringify(lista));
    return novaPlanta;
  }

  /**
   * Deleta uma planta por ID
   */
  static async deletarPlanta(id: number): Promise<boolean> {
    try {
      const response = await fetch(`${API_BASE_URL}/plantas/${id}`, {
        method: "DELETE"
      });
      if (response.ok) {
        // Atualiza cache local
        const salvo = localStorage.getItem("estufa_plantas");
        if (salvo) {
          const lista: Planta[] = JSON.parse(salvo);
          const filtrada = lista.filter(p => p.id !== id);
          localStorage.setItem("estufa_plantas", JSON.stringify(filtrada));
        }
        return true;
      }
    } catch (err) {
      console.warn("[API] Falha ao deletar via API:", err);
    }

    // Fallback local
    const salvo = localStorage.getItem("estufa_plantas");
    if (salvo) {
      const lista: Planta[] = JSON.parse(salvo);
      const filtrada = lista.filter(p => p.id !== id);
      localStorage.setItem("estufa_plantas", JSON.stringify(filtrada));
    }
    return true;
  }
}
