import urllib.request
import json
import random
import time
import sys

URL = "http://127.0.0.1:5000/api/leituras"

def enviar_telemetria():
    print("=" * 60)
    print(" Simulador de Envio ESP8266 (DHT22: Temperatura e Umidade)")
    print(f" Destino: {URL}")
    print(" Pressione Ctrl+C para encerrar")
    print("=" * 60)

    contador = 1
    while True:
        payload = {
            "device_id": "estufa-01",
            "temperatura": round(random.uniform(23.5, 31.0), 1),
            "umidade": round(random.uniform(50.0, 78.0), 1)
        }

        data_bytes = json.dumps(payload).encode("utf-8")
        req = urllib.request.Request(
            URL,
            data=data_bytes,
            headers={"Content-Type": "application/json"},
            method="POST"
        )

        try:
            with urllib.request.urlopen(req) as resp:
                res_body = json.loads(resp.read().decode("utf-8"))
                print(f"[{contador}] HTTP {resp.status} -> Enviado: Temp={payload['temperatura']}°C, Umid={payload['umidade']}% | ID Banco: #{res_body['id']}")
                contador += 1
        except Exception as e:
            print(f"[ERRO] Falha ao enviar para o servidor: {e}")

        time.sleep(2.5)

if __name__ == "__main__":
    enviar_telemetria()
