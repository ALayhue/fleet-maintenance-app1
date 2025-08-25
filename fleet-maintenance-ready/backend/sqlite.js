import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export function initDb() {
  const dbPath = process.env.SQLITE_PATH || path.join(__dirname, "db.sqlite3");
  const db = new Database(dbPath);

  // Enable foreign keys
  db.pragma("foreign_keys = ON");

  // Create tables if not exist
  db.exec(`
    CREATE TABLE IF NOT EXISTS equipment (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      type TEXT NOT NULL CHECK(type IN ('truck', 'trailer')),
      unit_id TEXT NOT NULL UNIQUE,
      vin TEXT,
      plate TEXT,
      status TEXT NOT NULL DEFAULT 'Active',
      mileage INTEGER DEFAULT 0,
      hours INTEGER DEFAULT 0,
      tire_location TEXT,
      tire_amount REAL,
      last_service_date TEXT,
      next_service_date TEXT,
      notes TEXT
    );

    CREATE TABLE IF NOT EXISTS repairs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      equipment_id INTEGER NOT NULL REFERENCES equipment(id) ON DELETE CASCADE,
      date TEXT NOT NULL,
      category TEXT, -- e.g., Oil, Brakes, Tires, Inspection
      description TEXT,
      parts TEXT,
      cost REAL DEFAULT 0,
      shop TEXT,
      driver_name TEXT,
      driver_signature TEXT,
      created_at TEXT DEFAULT (datetime('now'))
    );
  `);

  return db;
}
