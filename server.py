import os
import sqlite3
import logging
from datetime import datetime, timezone
from typing import Optional, List
from pathlib import Path

from fastapi import FastAPI, HTTPException, status, Query, Header, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse, JSONResponse
from pydantic import BaseModel, Field, field_validator
import uvicorn

# -----------------------------------------------------------------------------
# Configurações & Variáveis de Ambiente
# -----------------------------------------------------------------------------
def load_env_file(filepath: str = "server_config.env"):
    if os.path.exists(filepath):
        with open(filepath, "r", encoding="utf-8") as f:
            for line in f:
                line = line.strip()
                if line and not line.startswith("#") and "=" in line:
                    k, v = line.split("=", 1)
                    os.environ.setdefault(k.strip(), v.strip())

load_env_file()

HOST = os.getenv("HOST", "0.0.0.0")
PORT = int(os.getenv("PORT", "5000"))
DATABASE_PATH = os.getenv("DATABASE_PATH", "estufa.db")
API_TOKEN = os.getenv("API_TOKEN", "").strip() or None
LOG_LEVEL = os.getenv("LOG_LEVEL", "INFO").upper()

# -----------------------------------------------------------------------------
# Logging
# -----------------------------------------------------------------------------
logging.basicConfig(
    level=getattr(logging, LOG_LEVEL, logging.INFO),
    format="[%(asctime)s] [%(levelname)s] %(message)s",
    datefmt="%Y-%m-%d %H:%M:%S",
)
logger = logging.getLogger("estufa_server")

# -----------------------------------------------------------------------------
# Banco de Dados SQLite
# -----------------------------------------------------------------------------
def init_db():
    logger.info(f"Inicializando banco de dados em: {DATABASE_PATH}")
    with sqlite3.connect(DATABASE_PATH) as conn:
        cursor = conn.cursor()
        cursor.execute(
            """
            CREATE TABLE IF NOT EXISTS leituras (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                device_id TEXT NOT NULL,
                temperatura REAL NOT NULL,
                umidade REAL NOT NULL,
                luminosidade REAL NOT NULL,
                umidade_solo REAL DEFAULT 0.0,
                timestamp TEXT NOT NULL
            )
            """
        )
        # Migração automática caso a tabela já existisse sem a coluna umidade_solo
        try:
            cursor.execute("ALTER TABLE leituras ADD COLUMN umidade_solo REAL DEFAULT 0.0")
        except sqlite3.OperationalError:
            pass  # Coluna já existe
        cursor.execute("CREATE INDEX IF NOT EXISTS idx_timestamp ON leituras(timestamp)")

        # Tabela de plantas cadastradas
        cursor.execute(
            """
            CREATE TABLE IF NOT EXISTS plantas (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                nome TEXT NOT NULL,
                especie TEXT NOT NULL,
                local TEXT NOT NULL,
                created_at TEXT NOT NULL
            )
            """
        )
        # Se estiver vazia, adiciona as plantas padrão
        cursor.execute("SELECT COUNT(*) FROM plantas")
        if cursor.fetchone()[0] == 0:
            now_iso = datetime.now(timezone.utc).isoformat()
            cursor.executemany(
                "INSERT INTO plantas (nome, especie, local, created_at) VALUES (?, ?, ?, ?)",
                [
                    ("Rúcula", "Eruca sativa", "Estufa principal", now_iso),
                    ("Tomate", "Solanum lycopersicum", "Estufa 2", now_iso),
                    ("Alface", "Lactuca sativa", "Estufa principal", now_iso)
                ]
            )
        conn.commit()

def get_plantas():
    with sqlite3.connect(DATABASE_PATH) as conn:
        conn.row_factory = sqlite3.Row
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM plantas ORDER BY id DESC")
        return [dict(r) for r in cursor.fetchall()]

def insert_planta(nome: str, especie: str, local: str, created_at: str) -> int:
    with sqlite3.connect(DATABASE_PATH) as conn:
        cursor = conn.cursor()
        cursor.execute(
            "INSERT INTO plantas (nome, especie, local, created_at) VALUES (?, ?, ?, ?)",
            (nome, especie, local, created_at)
        )
        conn.commit()
        return cursor.lastrowid

def delete_planta(planta_id: int) -> bool:
    with sqlite3.connect(DATABASE_PATH) as conn:
        cursor = conn.cursor()
        cursor.execute("DELETE FROM plantas WHERE id = ?", (planta_id,))
        conn.commit()
        return cursor.rowcount > 0

def insert_leitura(device_id: str, temperatura: float, umidade: float, luminosidade: float, umidade_solo: float, timestamp: str) -> int:
    with sqlite3.connect(DATABASE_PATH) as conn:
        cursor = conn.cursor()
        cursor.execute(
            """
            INSERT INTO leituras (device_id, temperatura, umidade, luminosidade, umidade_solo, timestamp)
            VALUES (?, ?, ?, ?, ?, ?)
            """,
            (device_id, temperatura, umidade, luminosidade, umidade_solo, timestamp)
        )
        conn.commit()
        return cursor.lastrowid

def get_ultima_leitura():
    with sqlite3.connect(DATABASE_PATH) as conn:
        conn.row_factory = sqlite3.Row
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM leituras ORDER BY id DESC LIMIT 1")
        row = cursor.fetchone()
        return dict(row) if row else None

def get_historico_leituras(limite: int = 100):
    with sqlite3.connect(DATABASE_PATH) as conn:
        conn.row_factory = sqlite3.Row
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM leituras ORDER BY id DESC LIMIT ?", (limite,))
        rows = cursor.fetchall()
        return [dict(r) for r in rows]

# -----------------------------------------------------------------------------
# Schemas Pydantic & Validações
# -----------------------------------------------------------------------------
class LeituraCreate(BaseModel):
    device_id: str = Field(default="estufa-esp8266", min_length=1, max_length=50, description="Identificador do dispositivo")
    temperatura: float = Field(..., description="Temperatura em Celsius (-20°C a 80°C)")
    umidade: float = Field(..., description="Umidade relativa em porcentagem (0% a 100%)")
    luminosidade: Optional[float] = Field(default=0.0, description="Luminosidade em Lux (opcional)")
    umidade_solo: Optional[float] = Field(default=0.0, description="Umidade do solo em porcentagem (0% a 100%)")

    @field_validator("temperatura")
    @classmethod
    def validar_temperatura(cls, v: float):
        if not (-20.0 <= v <= 80.0):
            raise ValueError("Temperatura fora da faixa plausível (-20°C a 80°C)")
        return round(v, 2)

    @field_validator("umidade")
    @classmethod
    def validar_umidade(cls, v: float):
        if not (0.0 <= v <= 100.0):
            raise ValueError("Umidade fora da faixa plausível (0% a 100%)")
        return round(v, 2)

    @field_validator("luminosidade")
    @classmethod
    def validar_luminosidade(cls, v: Optional[float]):
        if v is None:
            return 0.0
        if not (0.0 <= v <= 100000.0):
            raise ValueError("Luminosidade fora da faixa plausível (0 a 100.000 Lux)")
        return round(v, 2)

    @field_validator("umidade_solo")
    @classmethod
    def validar_umidade_solo(cls, v: Optional[float]):
        if v is None:
            return 0.0
        if not (0.0 <= v <= 100.0):
            raise ValueError("Umidade do solo fora da faixa plausível (0% a 100%)")
        return round(v, 2)

class LeituraResponse(BaseModel):
    id: int
    device_id: str
    temperatura: float
    umidade: float
    luminosidade: float
    umidade_solo: Optional[float] = 0.0
    timestamp: str

class PlantaCreate(BaseModel):
    nome: str = Field(..., min_length=1, max_length=100)
    especie: str = Field(..., min_length=1, max_length=100)
    local: str = Field(..., min_length=1, max_length=100)

class PlantaResponse(BaseModel):
    id: int
    nome: str
    especie: str
    local: str
    created_at: str

# -----------------------------------------------------------------------------
# FastAPI App
# -----------------------------------------------------------------------------
app = FastAPI(
    title="Servidor Estufa IoT",
    description="API para recebimento de telemetria do ESP32 e alimentação do Dashboard",
    version="1.0.0"
)

# CORS liberado para o dashboard poder consumir mesmo se rodar via Vite (5173) ou direto no servidor (5000)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

def verificar_token(authorization: Optional[str] = Header(None)):
    if API_TOKEN:
        if not authorization or authorization.replace("Bearer ", "").strip() != API_TOKEN:
            logger.warning("Tentativa de acesso não autorizada com token inválido.")
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Token inválido ou ausente")

# -----------------------------------------------------------------------------
# Endpoints da API
# -----------------------------------------------------------------------------
@app.on_event("startup")
def startup_event():
    init_db()
    logger.info(f"Servidor iniciado com sucesso em http://{HOST}:{PORT}")

@app.get("/api/health", tags=["Status"])
def health_check():
    return {
        "status": "online",
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "database": os.path.exists(DATABASE_PATH)
    }

@app.post(
    "/api/leituras",
    status_code=status.HTTP_201_CREATED,
    response_model=LeituraResponse,
    tags=["Leituras"]
)
def criar_leitura(leitura: LeituraCreate, token_auth=Depends(verificar_token)):
    now_iso = datetime.now(timezone.utc).isoformat()
    try:
        new_id = insert_leitura(
            device_id=leitura.device_id,
            temperatura=leitura.temperatura,
            umidade=leitura.umidade,
            luminosidade=leitura.luminosidade,
            umidade_solo=leitura.umidade_solo or 0.0,
            timestamp=now_iso
        )
        logger.info(
            f"Leitura recebida [ID {new_id}] do dispositivo '{leitura.device_id}': "
            f"Temp={leitura.temperatura}°C, Umid={leitura.umidade}%, Solo={leitura.umidade_solo}%, Lux={leitura.luminosidade}"
        )
        return {
            "id": new_id,
            "device_id": leitura.device_id,
            "temperatura": leitura.temperatura,
            "umidade": leitura.umidade,
            "luminosidade": leitura.luminosidade,
            "umidade_solo": leitura.umidade_solo or 0.0,
            "timestamp": now_iso
        }
    except Exception as e:
        logger.error(f"Erro ao salvar leitura no banco: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Erro interno ao salvar leitura"
        )

@app.get("/api/leituras/ultima", response_model=Optional[LeituraResponse], tags=["Leituras"])
def obter_ultima_leitura():
    ultima = get_ultima_leitura()
    if not ultima:
        return JSONResponse(status_code=status.HTTP_200_OK, content=None)
    return ultima

@app.get("/api/leituras", response_model=List[LeituraResponse], tags=["Leituras"])
def listar_leituras(limite: int = Query(default=100, ge=1, le=500)):
    return get_historico_leituras(limite)

# -----------------------------------------------------------------------------
# Endpoints de Plantas
# -----------------------------------------------------------------------------
@app.get("/api/plantas", response_model=List[PlantaResponse], tags=["Plantas"])
def listar_plantas():
    return get_plantas()

@app.post("/api/plantas", response_model=PlantaResponse, status_code=status.HTTP_201_CREATED, tags=["Plantas"])
def cadastrar_planta(planta: PlantaCreate):
    now_iso = datetime.now(timezone.utc).isoformat()
    new_id = insert_planta(
        nome=planta.nome.strip(),
        especie=planta.especie.strip(),
        local=planta.local.strip(),
        created_at=now_iso
    )
    logger.info(f"Nova planta cadastrada [ID {new_id}]: {planta.nome} ({planta.especie}) - {planta.local}")
    return {
        "id": new_id,
        "nome": planta.nome.strip(),
        "especie": planta.especie.strip(),
        "local": planta.local.strip(),
        "created_at": now_iso
    }

@app.delete("/api/plantas/{planta_id}", tags=["Plantas"])
def remover_planta(planta_id: int):
    sucesso = delete_planta(planta_id)
    if not sucesso:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Planta não encontrada")
    logger.info(f"Planta [ID {planta_id}] removida com sucesso.")
    return {"message": "Planta removida com sucesso", "id": planta_id}

# -----------------------------------------------------------------------------
# Servir Dashboard Estático (Frontend)
# -----------------------------------------------------------------------------
# Se a pasta dist existir (build de produção), serve dela; senão serve da raiz do projeto
BASE_DIR = Path(__file__).resolve().parent
DIST_DIR = BASE_DIR / "dist"

if DIST_DIR.exists() and (DIST_DIR / "index.html").exists():
    logger.info(f"Servindo frontend a partir da pasta de build: {DIST_DIR}")
    app.mount("/assets", StaticFiles(directory=str(DIST_DIR / "assets")), name="assets")
    
    # Monta a pasta de imagens (seja no dist ou na raiz)
    img_dir = DIST_DIR / "imagens" if (DIST_DIR / "imagens").exists() else BASE_DIR / "imagens"
    if img_dir.exists():
        app.mount("/imagens", StaticFiles(directory=str(img_dir)), name="imagens")
    
    @app.get("/", include_in_schema=False)
    def serve_spa():
        return FileResponse(
            str(DIST_DIR / "index.html"),
            headers={
                "Cache-Control": "no-cache, no-store, must-revalidate",
                "Pragma": "no-cache",
                "Expires": "0"
            }
        )
else:
    # Servir arquivos locais de desenvolvimento
    if (BASE_DIR / "imagens").exists():
        app.mount("/imagens", StaticFiles(directory=str(BASE_DIR / "imagens")), name="imagens")

    @app.get("/", include_in_schema=False)
    def serve_root():
        index_file = BASE_DIR / "index.html"
        if index_file.exists():
            return FileResponse(
                str(index_file),
                headers={
                    "Cache-Control": "no-cache, no-store, must-revalidate",
                    "Pragma": "no-cache",
                    "Expires": "0"
                }
            )
        return {"message": "Servidor da Estufa rodando. Construa o frontend com 'npm run build' ou inicie o Vite."}

if __name__ == "__main__":
    uvicorn.run("server:app", host=HOST, port=PORT, reload=True)
