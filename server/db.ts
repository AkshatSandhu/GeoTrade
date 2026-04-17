import Database from 'better-sqlite3';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dbPath = path.join(__dirname, '..', 'geo_trade_history.sqlite');

const db = new Database(dbPath);

// Initialize tables
db.exec(`
  CREATE TABLE IF NOT EXISTS intel_history (
    id TEXT PRIMARY KEY,
    type TEXT NOT NULL,
    assetClass TEXT,
    data TEXT NOT NULL,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

export function insertIntelRecord(id: string, type: 'news' | 'prediction' | 'recommendation', assetClass: string, data: any) {
  try {
    const stmt = db.prepare('INSERT OR IGNORE INTO intel_history (id, type, assetClass, data) VALUES (?, ?, ?, ?)');
    stmt.run(id, type, assetClass, JSON.stringify(data));
  } catch (error) {
    console.error("Failed to insert db record:", error);
  }
}

export function getIntelHistory(limit = 100) {
  try {
    const stmt = db.prepare('SELECT * FROM intel_history ORDER BY timestamp DESC LIMIT ?');
    return stmt.all(limit).map((row: any) => ({
      ...row,
      data: JSON.parse(row.data)
    }));
  } catch (error) {
    console.error("Failed to fetch history:", error);
    return [];
  }
}

export default db;
