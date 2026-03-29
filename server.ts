import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import fs from "fs";

const app = express();
const PORT = 3000;

app.use(express.json());

const DB_FILE = path.join(process.cwd(), "db.json");

// Default Database Structure
const defaultDb = {
  configs: [
    { config_key: "system_active", config_value: "true", description: "Is the bell system active?" },
    { config_key: "holiday_mode", config_value: "false", description: "Is holiday mode active?" },
    { config_key: "exam_mode", config_value: "false", description: "Is exam mode active?" },
    { config_key: "esp32_ssid", config_value: "College_WiFi", description: "ESP32 WiFi SSID" },
    { config_key: "default_bell_duration", config_value: "5", description: "Default bell duration in seconds" },
  ],
  bells: [
    { id: "1", label: "First Period", hour: 8, minute: 30, duration: 5, days: ["Mon", "Tue", "Wed", "Thu", "Fri"], is_enabled: true, schedule_type: "normal", sort_order: 1 },
    { id: "2", label: "Second Period", hour: 9, minute: 30, duration: 5, days: ["Mon", "Tue", "Wed", "Thu", "Fri"], is_enabled: true, schedule_type: "normal", sort_order: 2 },
    { id: "3", label: "Break", hour: 10, minute: 30, duration: 10, days: ["Mon", "Tue", "Wed", "Thu", "Fri"], is_enabled: true, schedule_type: "normal", sort_order: 3 },
    { id: "4", label: "Exam Start", hour: 9, minute: 0, duration: 10, days: ["Mon", "Tue", "Wed", "Thu", "Fri"], is_enabled: true, schedule_type: "exam", sort_order: 1 },
  ],
  holidays: [],
  logs: [],
  system: {
    manualRing: null // { duration: number, expiresAt: number }
  }
};

// Load or Initialize DB
let db = { ...defaultDb };
try {
  if (fs.existsSync(DB_FILE)) {
    const data = fs.readFileSync(DB_FILE, "utf-8");
    db = JSON.parse(data);
    // Ensure system object exists
    if (!db.system) db.system = { manualRing: null };
  } else {
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
  }
} catch (error) {
  console.error("Error loading DB:", error);
}

const saveDb = () => {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
  } catch (error) {
    console.error("Error saving DB:", error);
  }
};

// --- API Endpoints ---

// Configs
app.get("/api/configs", (req, res) => res.json(db.configs));
app.post("/api/configs", (req, res) => {
  const { key, value } = req.body;
  const index = db.configs.findIndex((c) => c.config_key === key);
  if (index > -1) {
    db.configs[index].config_value = String(value);
  } else {
    db.configs.push({ config_key: key, config_value: String(value), description: "" });
  }
  saveDb();
  res.json(db.configs);
});

// Bells
app.get("/api/bells", (req, res) => res.json(db.bells));
app.post("/api/bells", (req, res) => {
  const newBell = { ...req.body, id: Date.now().toString() };
  db.bells.push(newBell);
  saveDb();
  res.json(newBell);
});
app.put("/api/bells/:id", (req, res) => {
  const index = db.bells.findIndex((b) => b.id === req.params.id);
  if (index > -1) {
    db.bells[index] = { ...db.bells[index], ...req.body };
    saveDb();
    res.json(db.bells[index]);
  } else {
    res.status(404).json({ error: "Not found" });
  }
});
app.delete("/api/bells/:id", (req, res) => {
  db.bells = db.bells.filter((b) => b.id !== req.params.id);
  saveDb();
  res.json({ success: true });
});

// Holidays
app.get("/api/holidays", (req, res) => res.json(db.holidays));
app.post("/api/holidays", (req, res) => {
  const newHoliday = { ...req.body, id: Date.now().toString() };
  db.holidays.push(newHoliday);
  saveDb();
  res.json(newHoliday);
});
app.delete("/api/holidays/:id", (req, res) => {
  db.holidays = db.holidays.filter((h) => h.id !== req.params.id);
  saveDb();
  res.json({ success: true });
});

// Logs
app.get("/api/logs", (req, res) => res.json(db.logs));
app.post("/api/logs", (req, res) => {
  const newLog = { ...req.body, id: Date.now().toString() };
  db.logs.push(newLog);
  saveDb();
  res.json(newLog);
});
app.delete("/api/logs", (req, res) => {
  db.logs = [];
  saveDb();
  res.json({ success: true });
});
app.delete("/api/logs/old", (req, res) => {
  const twoMonthsAgo = new Date();
  twoMonthsAgo.setMonth(twoMonthsAgo.getMonth() - 2);
  db.logs = db.logs.filter((l) => new Date(l.rang_at) >= twoMonthsAgo);
  saveDb();
  res.json({ success: true });
});

// System
app.post("/api/system/ring", (req, res) => {
  const duration = req.body.duration || 5;
  db.system.manualRing = {
    duration,
    expiresAt: Date.now() + 10000 // ESP32 has 10 seconds to pick this up
  };
  
  // Log it
  const newLog = {
    id: Date.now().toString(),
    bell_label: "Manual Ring",
    rang_at: new Date().toISOString(),
    trigger_type: "manual",
    duration: duration,
  };
  db.logs.push(newLog);
  saveDb();
  
  res.json({ success: true, log: newLog });
});

// Scheduled Bell Checker
setInterval(() => {
  const systemActive = db.configs.find(c => c.config_key === "system_active")?.config_value === "true";
  if (!systemActive) return;

  const holidayMode = db.configs.find(c => c.config_key === "holiday_mode")?.config_value === "true";
  const examMode = db.configs.find(c => c.config_key === "exam_mode")?.config_value === "true";

  const now = new Date();
  const currentHour = now.getHours();
  const currentMinute = now.getMinutes();
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const currentDay = days[now.getDay()];

  // Check if today is a holiday
  const todayStr = now.toISOString().split('T')[0];
  const isHoliday = db.holidays.some(h => h.date === todayStr);

  if (holidayMode || isHoliday) return;

  const activeScheduleType = examMode ? "exam" : "normal";

  const bellToRing = db.bells.find(b => 
    b.is_enabled &&
    b.schedule_type === activeScheduleType &&
    b.days.includes(currentDay) &&
    b.hour === currentHour &&
    b.minute === currentMinute
  );

  if (bellToRing) {
    // Check if we already rang this bell in the current minute
    const alreadyRang = db.logs.some(l => {
      const logTime = new Date(l.rang_at);
      return logTime.getHours() === currentHour && 
             logTime.getMinutes() === currentMinute &&
             logTime.getDate() === now.getDate() &&
             l.bell_label === bellToRing.label;
    });

    if (!alreadyRang) {
      db.system.manualRing = {
        duration: bellToRing.duration,
        expiresAt: Date.now() + 60000 // Valid for 60 seconds
      };
      
      db.logs.push({
        id: Date.now().toString(),
        bell_label: bellToRing.label,
        rang_at: new Date().toISOString(),
        trigger_type: activeScheduleType,
        duration: bellToRing.duration,
      });
      saveDb();
    }
  }
}, 10000); // Check every 10 seconds

// ESP32 Endpoint
app.get("/api/bell/status", (req, res) => {
  const systemActive = db.configs.find(c => c.config_key === "system_active")?.config_value === "true";
  
  let ringNow = false;
  let duration = 0;
  
  if (systemActive && db.system.manualRing) {
    if (Date.now() < db.system.manualRing.expiresAt) {
      ringNow = true;
      duration = db.system.manualRing.duration;
      // Clear it so it doesn't ring multiple times
      db.system.manualRing = null;
      saveDb();
    } else {
      db.system.manualRing = null;
      saveDb();
    }
  }
  
  res.json({
    ring_now: ringNow,
    duration: duration,
    system_active: systemActive
  });
});

async function startServer() {
  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
