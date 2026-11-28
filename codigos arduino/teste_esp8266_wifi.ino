#include <ESP8266WiFi.h>
#include <ESP8266HTTPClient.h>
#include <WiFiClient.h>
#include <SoftwareSerial.h>

// ================= CONFIGURAÇÕES =================
const char* WIFI_SSID     = "LUCAS_NOTEBOOK 2164";    // Nome da sua rede ou Hotspot
const char* WIFI_PASSWORD = "12345678"; 
const char* SERVER_URL    = "http://192.168.137.1:5000/api/leituras"; 

// SoftwareSerial no pino D1 (RX) para receber do pino 18 do Mega
SoftwareSerial megaSerial(D1, D2); // RX = D1, TX = D2

void conectarWiFi() {
  Serial.println("\n--- ESTUFA IoT (ESP8266) ---");
  Serial.print("[ESP8266] Conectando a rede: ");
  Serial.println(WIFI_SSID);

  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);

  int tentativas = 0;
  while (WiFi.status() != WL_CONNECTED && tentativas < 30) {
    delay(500);
    Serial.print(".");
    tentativas++;
    yield(); // Evita reset do watchdog do ESP8266
  }

  if (WiFi.status() == WL_CONNECTED) {
    Serial.println("\n[ESP8266] >>> Conectado com sucesso!");
    Serial.print("[ESP8266] IP do ESP: ");
    Serial.println(WiFi.localIP());
    Serial.println("[ESP8266] Aguardando leituras (Temp, Umid, Solo) no pino D1...\n");
  } else {
    Serial.println("\n[ESP8266] ERRO: Nao conectou ao Wi-Fi. Verifique nome e senha.");
  }
}

void setup() {
  Serial.begin(9600);
  megaSerial.begin(9600);
  delay(1000);
  conectarWiFi();
}

void loop() {
  if (WiFi.status() != WL_CONNECTED) {
    delay(2000);
    conectarWiFi();
    return;
  }

  // Escuta dados vindos do Arduino Mega
  if (megaSerial.available()) {
    String linha = megaSerial.readStringUntil('\n');
    linha.trim();

    if (linha.length() > 0) {
      Serial.print("[MEGA -> ESP] ");
      Serial.println(linha);
    }

    // Formato esperado: TEMP:24.5;UMID:65.0;SOLO:55
    if (linha.startsWith("TEMP:") && linha.indexOf(";UMID:") != -1) {
      int idxUmid = linha.indexOf(";UMID:");
      int idxSolo = linha.indexOf(";SOLO:");

      float temp = linha.substring(5, idxUmid).toFloat();
      float umid = 0;
      float solo = 0;

      if (idxSolo != -1) {
        umid = linha.substring(idxUmid + 6, idxSolo).toFloat();
        solo = linha.substring(idxSolo + 6).toFloat();
      } else {
        umid = linha.substring(idxUmid + 6).toFloat();
      }

      Serial.print(">> Enviando HTTP: Temp=");
      Serial.print(temp, 1);
      Serial.print(" | Umid=");
      Serial.print(umid, 1);
      Serial.print(" | Solo=");
      Serial.println(solo, 0);

      enviarParaServidor(temp, umid, solo);
    }
  }
}

void enviarParaServidor(float temp, float umid, float solo) {
  WiFiClient client;
  HTTPClient http;

  if (http.begin(client, SERVER_URL)) {
    http.addHeader("Content-Type", "application/json");

    // Monta o JSON com temperatura, umidade do ar e umidade do solo
    String payload = "{\"device_id\":\"estufa-01\",\"temperatura\":" + String(temp, 1) + 
                     ",\"umidade\":" + String(umid, 1) + 
                     ",\"umidade_solo\":" + String(solo, 1) + "}";

    int httpCode = http.POST(payload);

    if (httpCode == HTTP_CODE_CREATED || httpCode == HTTP_CODE_OK) {
      Serial.println(">>> SUCESSO: Gravado no Dashboard! (HTTP 201)\n");
    } else {
      Serial.print(">>> FALHA HTTP: Codigo ");
      Serial.println(httpCode);
    }
    http.end();
  } else {
    Serial.println(">>> ERRO: Falha ao iniciar conexao HTTP com o servidor.");
  }
}
