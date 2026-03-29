import { BookOpen, Cpu, FileJson, Terminal, Wifi } from "lucide-react";

export default function SetupGuide() {
  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
      <div className="flex items-center gap-4 mb-8">
        <div className="w-14 h-14 bg-indigo-100 text-indigo-600 rounded-2xl flex items-center justify-center shadow-sm">
          <BookOpen className="w-7 h-7" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-neutral-900 tracking-tight">Hardware Setup Guide</h1>
          <p className="text-neutral-500 mt-1 text-lg">Instructions for installing and configuring the ESP32 bell controller.</p>
        </div>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-neutral-200 overflow-hidden">
        
        {/* Section 1: Hardware Requirements */}
        <section className="p-8 border-b border-neutral-100">
          <div className="flex items-center gap-3 mb-6">
            <Cpu className="w-6 h-6 text-indigo-500" />
            <h2 className="text-2xl font-semibold text-neutral-800">1. Hardware Requirements</h2>
          </div>
          <ul className="list-disc list-inside space-y-3 text-neutral-600 ml-2">
            <li>ESP32 Development Board (e.g., NodeMCU-32S)</li>
            <li>5V Relay Module (1-channel or 2-channel)</li>
            <li>AC Electric Bell (220V/110V depending on region)</li>
            <li>Jumper Wires (Female-to-Female)</li>
            <li>5V Power Supply for ESP32</li>
            <li><span className="font-semibold text-red-600">Warning:</span> Working with AC mains voltage is dangerous. Ensure power is disconnected before wiring.</li>
          </ul>
        </section>

        {/* Section 2: Wiring Diagram */}
        <section className="p-8 border-b border-neutral-100 bg-neutral-50">
          <div className="flex items-center gap-3 mb-6">
            <Wifi className="w-6 h-6 text-blue-500" />
            <h2 className="text-2xl font-semibold text-neutral-800">2. Wiring Connections</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-2xl border border-neutral-200 shadow-sm">
              <h3 className="font-semibold text-neutral-900 mb-4">ESP32 to Relay</h3>
              <ul className="space-y-2 text-sm text-neutral-600">
                <li className="flex justify-between border-b pb-2"><span>ESP32 5V/VIN</span> <span>&rarr; Relay VCC</span></li>
                <li className="flex justify-between border-b pb-2"><span>ESP32 GND</span> <span>&rarr; Relay GND</span></li>
                <li className="flex justify-between pb-2"><span>ESP32 GPIO 4</span> <span>&rarr; Relay IN</span></li>
              </ul>
            </div>
            <div className="bg-white p-6 rounded-2xl border border-neutral-200 shadow-sm">
              <h3 className="font-semibold text-neutral-900 mb-4">Relay to AC Bell</h3>
              <ul className="space-y-2 text-sm text-neutral-600">
                <li className="flex justify-between border-b pb-2"><span>AC Live (L)</span> <span>&rarr; Relay COM</span></li>
                <li className="flex justify-between border-b pb-2"><span>Relay NO</span> <span>&rarr; Bell Terminal 1</span></li>
                <li className="flex justify-between pb-2"><span>AC Neutral (N)</span> <span>&rarr; Bell Terminal 2</span></li>
              </ul>
            </div>
          </div>
        </section>

        {/* Section 3: Firmware Flashing */}
        <section className="p-8 border-b border-neutral-100">
          <div className="flex items-center gap-3 mb-6">
            <Terminal className="w-6 h-6 text-green-500" />
            <h2 className="text-2xl font-semibold text-neutral-800">3. Firmware Flashing</h2>
          </div>
          <div className="space-y-4 text-neutral-600">
            <p>Upload the following Arduino sketch to your ESP32. Make sure to install the required libraries (WiFi, HTTPClient, ArduinoJson).</p>
            <div className="bg-neutral-900 rounded-xl p-4 overflow-x-auto">
              <pre className="text-sm text-green-400 font-mono">
{`#include <WiFi.h>
#include <HTTPClient.h>
#include <ArduinoJson.h>

const char* ssid = "YOUR_WIFI_SSID";
const char* password = "YOUR_WIFI_PASSWORD";
const char* api_url = "https://YOUR_APP_URL/api/bell/status";

const int RELAY_PIN = 4;

void setup() {
  Serial.begin(115200);
  pinMode(RELAY_PIN, OUTPUT);
  digitalWrite(RELAY_PIN, LOW); // Active HIGH relay assumed
  
  WiFi.begin(ssid, password);
  Serial.print("Connecting to WiFi");
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.println("\\nWiFi connected");
}

void loop() {
  if (WiFi.status() == WL_CONNECTED) {
    HTTPClient http;
    http.begin(api_url);
    int httpCode = http.GET();

    if (httpCode > 0) {
      String payload = http.getString();
      
      StaticJsonDocument<200> doc;
      DeserializationError error = deserializeJson(doc, payload);
      
      if (!error) {
        bool system_active = doc["system_active"];
        bool ring_now = doc["ring_now"];
        int duration = doc["duration"];

        if (system_active && ring_now) {
          Serial.println("Ringing bell!");
          digitalWrite(RELAY_PIN, HIGH);
          delay(duration * 1000);
          digitalWrite(RELAY_PIN, LOW);
          Serial.println("Bell stopped.");
        }
      }
    }
    http.end();
  }
  
  delay(2000); // Poll every 2 seconds
}`}
              </pre>
            </div>
          </div>
        </section>

        {/* Section 4: API Integration */}
        <section className="p-8">
          <div className="flex items-center gap-3 mb-6">
            <FileJson className="w-6 h-6 text-orange-500" />
            <h2 className="text-2xl font-semibold text-neutral-800">4. API Integration</h2>
          </div>
          <p className="text-neutral-600 mb-4">
            The ESP32 should poll the backend API to check for active bells. The endpoint returns the current state and any pending manual rings.
          </p>
          <div className="bg-neutral-50 p-4 rounded-xl border border-neutral-200">
            <p className="font-mono text-sm text-neutral-800 font-semibold mb-2">GET /api/bell/status</p>
            <pre className="text-xs text-neutral-600 font-mono bg-white p-3 rounded-lg border border-neutral-100">
{`{
  "ring_now": true,
  "duration": 5,
  "system_active": true
}`}
            </pre>
          </div>
        </section>

      </div>
    </div>
  );
}
