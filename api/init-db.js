import sqlite3 from "sqlite3";
import { config } from "dotenv";
config();

const db = new sqlite3.Database(process.env.DB_PATH || "./scores.db");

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
  console.log("DB initialized.");
});

db.close();
