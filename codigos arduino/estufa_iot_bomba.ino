/*
  ESTUFA IoT - Arduino Mega 2560
  - DHT22 no pino A1
  - Sensor de solo HN-888 no pino A0 (AO) e pino 22 (DO)
  - LEDs nos pinos 33 (Verde) e 28 (Vermelho)
  - Cooler / Rele 1 no pino 8
  - Bomba d'agua / Rele 2 no pino 9
  - Envio de telemetria via Serial1 (Pino 18 TX1) para o ESP8266

  Bomba no rele 2: +12V no C (meio), fio positivo da bomba no NA,
  fio negativo da bomba no negativo da fonte de 12V.
*/

#include <DHT.h>

// ===================== PINOS =====================
#define PINO_DHT        A1
#define TIPO_DHT        DHT22

#define PINO_SOLO_AO    A0
#define PINO_SOLO_DO    22
#define LED_VERDE       33
#define LED_VERMELHO    28

#define PINO_COOLER     8      // IN1 do modulo rele
#define PINO_BOMBA      9      // IN2 do modulo rele
#define RELE_LIGADO     LOW
#define RELE_DESLIGADO  HIGH

// ===================== AJUSTES =====================
const float TEMP_LIGAR       = 24.0;
const float TEMP_DESLIGAR    = 23.9;
const float UMID_AR_ALTA     = 85.0;
const float UMID_AR_OK       = 75.0;

// Calibração do sensor de solo (no ar = 1023, na água = ~315)
const int SOLO_SECO_BRUTO    = 1023;
const int SOLO_MOLHADO_BRUTO = 315;
const int SOLO_LIMITE_SECO   = 30; // % abaixo disso indica solo seco

// Bomba d'agua
const int SOLO_LIGAR_ABAIXO   = 30;   // % -> abaixo disso liga a bomba
const int SOLO_DESLIGAR_ACIMA = 45;   // % -> acima disso desliga a bomba
const unsigned long BOMBA_MAX_MS    = 10000UL;   // maximo de funcionamento seguido (8 s)
const unsigned long BOMBA_ESPERA_MS = 20000UL;  // pausa entre irrigacoes
const byte MAX_FALHAS = 3;   // irrigacoes seguidas sem o solo umedecer -> trava a bomba

const unsigned long INTERVALO_MS = 2000UL;
s
DHT dht(PINO_DHT, TIPO_DHT);

float temperatura     = NAN;
float umidadeAr       = NAN;
int   leituraSolo     = 0;
int   soloPct         = 0;
bool  soloDigitalSeco = false;
bool  ventilando      = false;
unsigned long ultimaLeitura = 0;

// Bomba
bool bombaLigada = false;
bool travado     = false;
bool jaIrrigou   = false;
byte falhas      = 0;
unsigned long inicioBomba = 0;
unsigned long fimBomba    = 0;

int lerSoloBruto() {
  long soma = 0;
  for (int i = 0; i < 5; i++) {
    soma += analogRead(PINO_SOLO_AO);
    delay(10);
  }
  return soma / 5;
}

void controlarCooler() {
  if (isnan(temperatura) || isnan(umidadeAr)) return;

  if (!ventilando && (temperatura > TEMP_LIGAR || umidadeAr > UMID_AR_ALTA)) {
    ventilando = true;
  } else if (ventilando && temperatura < TEMP_DESLIGAR && umidadeAr < UMID_AR_OK) {
    ventilando = false;
  }
  digitalWrite(PINO_COOLER, ventilando ? RELE_LIGADO : RELE_DESLIGADO);
}

// ---------- Bomba d'agua ----------
void ligarBomba() {
  digitalWrite(PINO_BOMBA, RELE_LIGADO);
  bombaLigada = true;
  inicioBomba = millis();
  Serial.println(">> Bomba LIGADA");
}

void desligarBomba() {
  digitalWrite(PINO_BOMBA, RELE_DESLIGADO);
  bombaLigada = false;
  jaIrrigou = true;
  fimBomba = millis();
  Serial.println(">> Bomba DESLIGADA");
}

// Roda a cada volta do loop: a bomba nunca passa do tempo maximo
void verificarTempoBomba() {
  if (bombaLigada && (millis() - inicioBomba > BOMBA_MAX_MS)) {
    desligarBomba();
    falhas++;
    Serial.println("Tempo maximo da bomba atingido sem umedecer o solo.");
    if (falhas >= MAX_FALHAS) travado = true;
  }
}

void controlarBomba() {
  if (travado) return;

  if (!bombaLigada) {
    bool passouEspera = !jaIrrigou || (millis() - fimBomba > BOMBA_ESPERA_MS);
    if (soloPct < SOLO_LIGAR_ABAIXO && passouEspera) {
      ligarBomba();
    }
  } else if (soloPct > SOLO_DESLIGAR_ACIMA) {
    desligarBomba();
    falhas = 0;   // o solo umedeceu: tudo certo
  }
}

void atualizarLeds() {
  bool seco = (soloPct < SOLO_LIMITE_SECO);
  digitalWrite(LED_VERMELHO, seco ? HIGH : LOW);
  digitalWrite(LED_VERDE,    seco ? LOW  : HIGH);
}

void setup() {
  Serial.begin(9600);   // Monitor serial do PC
  Serial1.begin(9600);  // Comunicação serial com o ESP8266 (Pino 18 TX1)

  // Reles: nivel definido ANTES do pinMode (evita pulso ao ligar)
  digitalWrite(PINO_COOLER, RELE_DESLIGADO);
  digitalWrite(PINO_BOMBA,  RELE_DESLIGADO);
  pinMode(PINO_COOLER, OUTPUT);
  pinMode(PINO_BOMBA,  OUTPUT);

  pinMode(PINO_SOLO_AO, INPUT);
  pinMode(PINO_SOLO_DO, INPUT);
  pinMode(LED_VERDE, OUTPUT);
  pinMode(LED_VERMELHO, OUTPUT);

  dht.begin();
  Serial.println("Estufa Iniciada! Transmitindo dados ao ESP8266...");
}

void loop() {
  verificarTempoBomba();   // protecao: confere o tempo da bomba a cada volta

  unsigned long agora = millis();
  if (agora - ultimaLeitura >= INTERVALO_MS) {
    ultimaLeitura = agora;

    umidadeAr   = dht.readHumidity();
    temperatura = dht.readTemperature();
    leituraSolo = lerSoloBruto();

    soloPct = map(leituraSolo, SOLO_SECO_BRUTO, SOLO_MOLHADO_BRUTO, 0, 100);
    soloPct = constrain(soloPct, 0, 100);
    soloDigitalSeco = (digitalRead(PINO_SOLO_DO) == HIGH);

    controlarCooler();
    controlarBomba();
    atualizarLeds();

    // 1) Imprime no monitor serial do Arduino
    Serial.print("Temp: "); Serial.print(temperatura, 1);
    Serial.print(" C | Ar: "); Serial.print(umidadeAr, 1);
    Serial.print(" % | Solo: "); Serial.print(soloPct);
    Serial.print("% | Cooler: "); Serial.print(ventilando ? "ON" : "OFF");
    Serial.print(" | Bomba: "); Serial.println(bombaLigada ? "ON" : "OFF");
    if (travado) {
      Serial.println("BOMBA TRAVADA: verifique sensor, bomba e reservatorio. Aperte RESET.");
    }

    // 2) Envia o pacote completo para o ESP8266 via Serial1 (Pino 18)
    if (!isnan(temperatura) && !isnan(umidadeAr)) {
      String pacote = "TEMP:" + String(temperatura, 1) +
                      ";UMID:" + String(umidadeAr, 1) +
                      ";SOLO:" + String(soloPct);
      Serial1.println(pacote);
    }
  }
}
