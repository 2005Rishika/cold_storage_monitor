#include <ESP8266WiFi.h>

void setup() {
  Serial.begin(9600);
  // WiFi is disconnected since ThingSpeak is removed. 
  // Add it back here if you plan to send data to your local Web Dashboard!
  WiFi.disconnect(); 
}

void loop() {
  // Check if data is available from the Arduino over serial
  if (Serial.available() > 0) {
    String data = Serial.readStringUntil('\n'); // Read the line "Humidity,Temp,Ammonia"
    
    int comma1 = data.indexOf(',');
    if (comma1 != -1) {
      int comma2 = data.indexOf(',', comma1 + 1);
      
      if (comma2 != -1) {
        // Parse out the three sensor values
        float humidity = data.substring(0, comma1).toFloat();
        float temperature = data.substring(comma1 + 1, comma2).toFloat();
        float ammonia = data.substring(comma2 + 1).toFloat();
        
        // Print it back directly for debugging
        Serial.println("--- New Data Received ---");
        Serial.print("Temperature: "); Serial.print(temperature); Serial.println(" °C");
        Serial.print("Humidity: "); Serial.print(humidity); Serial.println(" %");
        Serial.print("Ammonia: "); Serial.print(ammonia); Serial.println(" (raw)");
        
        // TODO: Add HTTP POST/WebSocket logic here later if you
        // want to send this live to your HTML dashboard!
      }
    }
  }
}
