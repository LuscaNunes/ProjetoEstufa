import urllib.request
import urllib.parse
import json
import time

BASE_URL = "http://127.0.0.1:5000"

def request(path, method="GET", data=None):
    url = f"{BASE_URL}{path}"
    headers = {"Content-Type": "application/json"}
    body = json.dumps(data).encode("utf-8") if data else None
    req = urllib.request.Request(url, data=body, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req) as resp:
            return resp.status, json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as e:
        return e.code, e.read().decode("utf-8")

def run():
    print("Testando endpoints em", BASE_URL)
    # 1. Health
    s, b = request("/api/health")
    print("1. Health:", s, b)
    assert s == 200

    # 2. POST leitura valida do ESP8266 (apenas temperatura e umidade)
    leitura = {
        "device_id": "estufa-01",
        "temperatura": 26.4,
        "umidade": 62.0
    }
    s, b = request("/api/leituras", method="POST", data=leitura)
    print("2. POST Leitura ESP8266:", s, b)
    assert s == 201
    assert b["temperatura"] == 26.4
    assert b["umidade"] == 62.0

    # 3. GET ultima
    s, b = request("/api/leituras/ultima")
    print("3. GET Ultima:", s, b)
    assert s == 200
    assert b["device_id"] == "estufa-01"

    # 4. GET historico
    s, b = request("/api/leituras?limite=10")
    print("4. GET Historico:", s, f"Total={len(b)}")
    assert s == 200
    assert len(b) >= 1

    # 5. POST invalido (temperatura fora da faixa)
    invalido = {
        "device_id": "estufa-01",
        "temperatura": 150.0,
        "umidade": 60.0
    }
    s, b = request("/api/leituras", method="POST", data=invalido)
    print("5. POST Invalido (esperado 422):", s)
    assert s == 422

    print("\n>>> TODOS OS TESTES PASSARAM COM SUCESSO! <<<")

if __name__ == "__main__":
    run()
