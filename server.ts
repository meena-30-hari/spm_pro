import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("spm_corporate.db");

// Initialize Database
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE,
    password TEXT,
    name TEXT
  );

  CREATE TABLE IF NOT EXISTS admins (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE,
    password TEXT
  );

  CREATE TABLE IF NOT EXISTS complaints (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    name TEXT,
    phone TEXT,
    city TEXT,
    area TEXT,
    address TEXT,
    issue TEXT,
    photo_url TEXT,
    gps_location TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    status TEXT DEFAULT 'Pending',
    FOREIGN KEY(user_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS shutdowns (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    area_name TEXT,
    shutdown_date TEXT,
    start_time TEXT,
    end_time TEXT,
    reason TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS water_flow (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    area_name TEXT,
    flow_status TEXT,
    date TEXT,
    time TEXT,
    remarks TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

// Migration: Add user_id to complaints if it doesn't exist
try {
  db.prepare("ALTER TABLE complaints ADD COLUMN user_id INTEGER").run();
} catch (e) {
  // Column likely already exists
}

// Ensure Demo Admin exists
const admin = db.prepare("SELECT * FROM admins WHERE username = ?").get("admin");
if (!admin) {
  console.log("Creating demo admin user...");
  db.prepare("INSERT INTO admins (username, password) VALUES (?, ?)").run("admin", "admin123");
} else {
  console.log("Demo admin user already exists.");
}

// Ensure Demo User exists
const user = db.prepare("SELECT * FROM users WHERE username = ?").get("user");
if (!user) {
  console.log("Creating demo user...");
  db.prepare("INSERT INTO users (username, password, name) VALUES (?, ?, ?)").run("user", "user123", "Demo User");
} else {
  console.log("Demo user already exists.");
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '50mb' }));
  app.use(express.urlencoded({ extended: true, limit: '50mb' }));

  const PORT = 3000;

  // API Routes
  app.post("/api/user/login", (req, res) => {
    try {
      const { username, password } = req.body;
      console.log(`User login attempt: ${username}`);
      const user = db.prepare("SELECT * FROM users WHERE username = ? AND password = ?").get(username, password);
      if (user) {
        console.log(`User login success: ${username}`);
        res.json({ success: true, user: { id: user.id, username: user.username, name: user.name } });
      } else {
        console.log(`User login failed: ${username}`);
        res.status(401).json({ success: false, message: "Invalid credentials" });
      }
    } catch (err) {
      console.error('User login error:', err);
      res.status(500).json({ success: false, message: "Internal server error" });
    }
  });

  app.post("/api/admin/login", (req, res) => {
    try {
      const { username, password } = req.body;
      console.log(`Admin login attempt: ${username}`);
      const admin = db.prepare("SELECT * FROM admins WHERE username = ? AND password = ?").get(username, password);
      if (admin) {
        console.log(`Admin login success: ${username}`);
        res.json({ success: true, user: { username } });
      } else {
        console.log(`Admin login failed: ${username}`);
        res.status(401).json({ success: false, message: "Invalid credentials" });
      }
    } catch (err) {
      console.error('Admin login error:', err);
      res.status(500).json({ success: false, message: "Internal server error" });
    }
  });

  app.get("/api/user/complaints/:userId", (req, res) => {
    try {
      const complaints = db.prepare("SELECT * FROM complaints WHERE user_id = ? ORDER BY created_at DESC").all(req.params.userId);
      res.json(complaints);
    } catch (err) {
      res.status(500).json({ success: false, message: "Internal server error" });
    }
  });

  app.get("/api/complaints", (req, res) => {
    try {
      const complaints = db.prepare("SELECT * FROM complaints ORDER BY created_at DESC").all();
      res.json(complaints);
    } catch (err) {
      res.status(500).json({ success: false, message: "Internal server error" });
    }
  });

  app.post("/api/complaints", (req, res) => {
    try {
      const { user_id, name, phone, city, area, address, issue, photo_url, gps_location } = req.body;
      
      // Simple Spam Detection
      const recentComplaints = db.prepare("SELECT count(*) as count FROM complaints WHERE phone = ? AND created_at > datetime('now', '-5 minutes')").get(phone) as { count: number };
      if (recentComplaints.count > 2) {
        return res.status(429).json({ success: false, message: "Spam detected. Please wait before submitting again." });
      }

      const result = db.prepare(`
        INSERT INTO complaints (user_id, name, phone, city, area, address, issue, photo_url, gps_location)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(user_id || null, name, phone, city, area, address, issue, photo_url, gps_location);
      
      res.json({ success: true, id: result.lastInsertRowid });
    } catch (err) {
      res.status(500).json({ success: false, message: "Internal server error" });
    }
  });

  app.patch("/api/complaints/:id", (req, res) => {
    try {
      const { id } = req.params;
      const { status } = req.body;
      db.prepare("UPDATE complaints SET status = ? WHERE id = ?").run(status, id);
      res.json({ success: true });
    } catch (err) {
      res.status(500).json({ success: false, message: "Internal server error" });
    }
  });

  app.get("/api/shutdowns", (req, res) => {
    try {
      const shutdowns = db.prepare("SELECT * FROM shutdowns ORDER BY shutdown_date DESC").all();
      res.json(shutdowns);
    } catch (err) {
      res.status(500).json({ success: false, message: "Internal server error" });
    }
  });

  app.post("/api/shutdowns", (req, res) => {
    try {
      const { area_name, shutdown_date, start_time, end_time, reason } = req.body;
      db.prepare(`
        INSERT INTO shutdowns (area_name, shutdown_date, start_time, end_time, reason)
        VALUES (?, ?, ?, ?, ?)
      `).run(area_name, shutdown_date, start_time, end_time, reason);
      res.json({ success: true });
    } catch (err) {
      res.status(500).json({ success: false, message: "Internal server error" });
    }
  });

  app.delete("/api/shutdowns/:id", (req, res) => {
    try {
      db.prepare("DELETE FROM shutdowns WHERE id = ?").run(req.params.id);
      res.json({ success: true });
    } catch (err) {
      res.status(500).json({ success: false, message: "Internal server error" });
    }
  });

  app.get("/api/water-flow", (req, res) => {
    try {
      const flow = db.prepare("SELECT * FROM water_flow ORDER BY date DESC, time DESC").all();
      res.json(flow);
    } catch (err) {
      res.status(500).json({ success: false, message: "Internal server error" });
    }
  });

  app.post("/api/water-flow", (req, res) => {
    try {
      const { area_name, flow_status, date, time, remarks } = req.body;
      db.prepare(`
        INSERT INTO water_flow (area_name, flow_status, date, time, remarks)
        VALUES (?, ?, ?, ?, ?)
      `).run(area_name, flow_status, date, time, remarks);
      res.json({ success: true });
    } catch (err) {
      res.status(500).json({ success: false, message: "Internal server error" });
    }
  });

  app.delete("/api/water-flow/:id", (req, res) => {
    try {
      db.prepare("DELETE FROM water_flow WHERE id = ?").run(req.params.id);
      res.json({ success: true });
    } catch (err) {
      res.status(500).json({ success: false, message: "Internal server error" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
