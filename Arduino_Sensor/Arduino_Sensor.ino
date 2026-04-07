#include <DHT.h>
#include <LiquidCrystal_I2C.h>
#include <Wire.h>

#define DHTPIN 3 // DHT11 connected to Pin 3
#define DHTTYPE DHT11

LiquidCrystal_I2C lcd(0x27, 16, 2);
DHT dht(DHTPIN, DHTTYPE);

const int MQ_PIN = A0; // MQ Sensor for Ammonia (change pin if necessary)
const int LED_RED = 8;
const int LED_GREEN = 7;

void setup() {
  Serial.begin(9600);
  pinMode(MQ_PIN, INPUT);
  pinMode(LED_RED, OUTPUT);
  pinMode(LED_GREEN, OUTPUT);

  digitalWrite(LED_RED, LOW);
  digitalWrite(LED_GREEN, LOW);

  dht.begin();
  lcd.begin();
  lcd.backlight();

  lcd.setCursor(2, 0);
  lcd.print("Cold Storage");
  lcd.setCursor(1, 1);
  lcd.print("Monitor System");
  delay(3000);
  lcd.clear();
}

void loop() {
  float h = dht.readHumidity();
  float t = dht.readTemperature();
  int ammonia = analogRead(MQ_PIN);

  // 1. Send data precisely as "Humidity,Temperature,Ammonia\n" via Serial to
  // NodeMCU
  Serial.print(h);
  Serial.print(",");
  Serial.print(t);
  Serial.print(",");
  Serial.println(ammonia);

  // 2. Local Display Status check: Danger if Temp > 8°C or Ammonia is high
  // Note: we use 400 as a placeholder raw danger threshold for Ammonia, adjust
  // as needed!
  if (t > 8 || ammonia > 400) {
    digitalWrite(LED_RED, HIGH);
    digitalWrite(LED_GREEN, LOW);

    lcd.setCursor(0, 0);
    lcd.print("T:");
    lcd.print(t, 1);
    lcd.print("C ");
    lcd.print("H:");
    lcd.print(h, 0);
    lcd.print("% ");

    lcd.setCursor(0, 1);
    lcd.print("NH3:");
    lcd.print(ammonia);
    lcd.print(" DANGER!");
  } else {
    digitalWrite(LED_GREEN, HIGH);
    digitalWrite(LED_RED, LOW);

    lcd.setCursor(0, 0);
    lcd.print("T:");
    lcd.print(t, 1);
    lcd.print("C ");
    lcd.print("H:");
    lcd.print(h, 0);
    lcd.print("% ");

    lcd.setCursor(0, 1);
    lcd.print("NH3:");
    lcd.print(ammonia);
    lcd.print(" SAFE   ");
  }

  delay(3000); // 3 seconds delay before next reading
}
