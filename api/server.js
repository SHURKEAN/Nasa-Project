// server.js
import express from "express";
import cors from "cors";
import sqlite3 from "sqlite3";
import { config } from "dotenv";
import { z } from "zod";
import path from "path";
import { fileURLToPath } from "url";

config();

// --- ESM __dirname helper ---
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// --- Config ---
const PORT = parseInt(process.env.PORT || "8080", 10);
const DB_PATH = process.env.DB_PATH || "./scores.db";

// --- App ---
const app = express();
app.use(express.json({ limit: "1mb" }));
app.use(cors()); // dev: allow all origins

// (Optional) Serve your frontend from this same server.
// If you prefer running http-server separately, you can comment these 3 lines out.
const rootDir = path.join(__dirname, "..");
app.use("/login", express.static(path.join(rootDir, "login")));
app.use("/dashboard", express.static(path.join(rootDir, "dashboard")));
app.get("/", (req, res) => res.redirect("/login/index.html"));

// --- DB ---
const db = new sqlite3.Database(DB_PATH);
db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS scores (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      time TEXT NOT NULL,
      score INTEGER NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);
});

// --- Validation ---
const ScoreInput = z.object({
  name: z.string().trim().min(1).max(80),
  time: z.string().trim().min(1).max(50),
  score: z.number().int().min(0).max(1000000)
});

// --- Routes ---
app.get("/health", (req, res) => res.json({ ok: true }));

app.post("/api/scores", (req, res) => {
  const parsed = ScoreInput.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid payload" });

  const { name, time, score } = parsed.data;
  db.run(
    "INSERT INTO scores (name, time, score) VALUES (?, ?, ?)",
    [name, time, score],
    function (err) {
      if (err) return res.status(500).json({ error: "DB insert failed" });
      res.status(201).json({ id: this.lastID, name, time, score });
    }
  );
});

app.get("/api/scores", (req, res) => {
  const limit = Math.min(parseInt(req.query.limit || "50", 10), 500);
  const order = (req.query.order || "desc").toLowerCase() === "asc" ? "ASC" : "DESC";

  db.all(
    `SELECT id, name, time, score, created_at
     FROM scores
     ORDER BY created_at ${order}
     LIMIT ?`,
    [limit],
    (err, rows) => {
      if (err) return res.status(500).json({ error: "DB read failed" });
      res.json({ items: rows });
    }
  );
});

// --- Start ---
app.listen(PORT, () => console.log(`API listening on http://localhost:${PORT}`));
