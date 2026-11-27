# 🌿 Sistema de Monitoramento IoT - Estufa em Miniatura (ESP32 + Dashboard)

Projeto desenvolvido para a disciplina de **Internet das Coisas**. Este sistema conecta uma estufa em miniatura controlada por **Arduino + ESP32** a um servidor local em Python, que recebe telemetrias em JSON, armazena no SQLite e atualiza o dashboard em tempo real via polling automático, sem recarregar a página.

---

## 🏗️ Arquitetura da Solução

```
[ Arduino + Sensores ]
         │ (Leituras de Temperatura, Umidade e Lux)
         ▼
     [ ESP32 ] ──(Wi-Fi / JSON via POST)──▶ [ Servidor Python (FastAPI na porta 5000) ]
                                                            │
                                              ┌─────────────┴─────────────┐
                                              ▼                           ▼
                                    [ Banco SQLite: estufa.db ]   [ Dashboard SPA ]
                                                                  (HTML / CSS / TS)
```

---

## 📁 Estrutura de Arquivos

- `server.py`: Servidor backend em **FastAPI** rodando em `0.0.0.0:5000`. Recebe telemetria do ESP32, valida parâmetros com Pydantic, grava no SQLite e serve os dados e o frontend.
- `server_config.env`: Arquivo de configurações de rede, porta, banco de dados e token opcional.
- `requirements.txt`: Dependências do backend (`fastapi`, `uvicorn`, `pydantic`).
- `simular_esp32.py`: Script para simular o envio contínuo de telemetria do ESP32 via Wi-Fi a cada 3 segundos.
- `test_api.py`: Testes automatizados cobrindo todos os endpoints e validações.
- `services/api.ts`: Cliente TypeScript para sincronização e polling do dashboard com a API.
- `pages/home.ts`, `pages/dashboard.ts`, `pages/clima.ts`, `pages/historico.ts`: Telas do dashboard com dados dinâmicos e status de conexão.
- `router.ts`: Roteador com Route Guard (inicia por padrão em `#login`).

---

## ⚙️ Pré-requisitos

1. **Python 3.10+** instalado no computador.
2. **Node.js** (opcional, apenas para desenvolvimento frontend com Vite).

---

## 🚀 Como Executar o Servidor Local

### 1. Instalar as Dependências do Python
Abra o terminal na pasta do projeto e execute:
```powershell
pip install -r requirements.txt
```

### 2. Iniciar o Servidor FastAPI
Execute o comando:
```powershell
python server.py
```
O servidor inicializará ouvindo em todas as interfaces de rede (`0.0.0.0:5000`) e criará automaticamente o banco de dados `estufa.db`.

> **Como acessar o Dashboard:**
> - No próprio computador: abra o navegador em `http://localhost:5000`
> - Em outro dispositivo na mesma rede Wi-Fi: `http://<IP_DO_SEU_PC>:5000`
> - **Credenciais de teste:**
>   - **E-mail:** `teste@gmail.com`
>   - **Senha:** `123456`

---

## 🌐 Como Descobrir o IP do Computador para o ESP32

Para que o ESP32 envie os dados via Wi-Fi para o computador na rede local:

1. No Windows, abra o PowerShell ou Prompt de Comando e digite:
   ```powershell
   ipconfig
   ```
2. Procure pelo seu adaptador Wi-Fi e anote o **IPv4** (exemplo: `192.168.1.15`).
3. No código do ESP32, aponte a URL de envio para:
   ```
   http://192.168.1.15:5000/api/leituras
   ```

---

## 📡 Endpoints da API

| Método | Endpoint | Descrição |
|---|---|---|
| `POST` | `/api/leituras` | Recebe a telemetria do ESP32 (Retorna `201 Created`) |
| `GET` | `/api/leituras/ultima` | Retorna a leitura mais recente |
| `GET` | `/api/leituras?limite=100` | Retorna o histórico de leituras (padrão 100) |
| `GET` | `/api/health` | Status de integridade do servidor e banco |
| `GET` | `/docs` | Documentação interativa Swagger/OpenAPI |

### Formato do JSON esperado do ESP32
```json
{
  "device_id": "estufa-01",
  "temperatura": 25.5,
  "umidade": 60.0,
  "luminosidade": 800
}
```

---

## 🧪 Exemplos de Testes com `curl`

### 1. Testar se o servidor está online (Health Check)
```bash
curl -X GET http://localhost:5000/api/health
```

### 2. Enviar uma leitura válida simulando o ESP32
```bash
curl -X POST http://localhost:5000/api/leituras \
  -H "Content-Type: application/json" \
  -d "{\"device_id\":\"estufa-01\",\"temperatura\":26.8,\"umidade\":58.0,\"luminosidade\":750}"
```
*Resposta esperada:* HTTP `201 Created` com o ID gerado e timestamp UTC.

### 3. Consultar a última leitura
```bash
curl -X GET http://localhost:5000/api/leituras/ultima
```

### 4. Consultar o histórico
```bash
curl -X GET "http://localhost:5000/api/leituras?limite=5"
```

### 5. Testar envio com dados inválidos (ex.: temperatura impossível de 150°C)
```bash
curl -X POST http://localhost:5000/api/leituras \
  -H "Content-Type: application/json" \
  -d "{\"device_id\":\"estufa-01\",\"temperatura\":150.0,\"umidade\":60.0,\"luminosidade\":800}"
```
*Resposta esperada:* HTTP `422 Unprocessable Entity` (rejeitado pela validação).

---

## 🤖 Simulador Automático do ESP32

Para testar o dashboard atualizando sozinho sem precisar do hardware ligado no momento, execute em outro terminal:
```powershell
python simular_esp32.py
```
O script enviará dados aleatórios realistas a cada 3 segundos, permitindo ver os cards e tabelas do dashboard mudando ao vivo.

---

## ✅ Critérios de Aceite Atendidos

1. **POST com JSON válido** retorna código 201 e é persistido no SQLite.
2. **Dashboard atualiza sem recarregar a página** a cada 3 segundos via polling assíncrono.
3. **Histórico de leituras** consultável via API (`/api/leituras`) e visível na tabela do dashboard.
4. **Layout e identidade visual** idênticos ao Figma mantidos integralmente.
5. **Início obrigatório no Login** com Route Guard ativo.
