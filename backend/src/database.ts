import sqlite3 from 'sqlite3';
import { open, Database } from 'sqlite';

let db: Database | null = null;

export async function getDatabase(): Promise<Database> {
  if (db) return db;
  
  db = await open({
    filename: './challenge_scorer.db',
    driver: sqlite3.Database
  });
  
  return db;
}

export async function initializeDatabase() {
  const database = await getDatabase();
  
  await database.exec(`
    CREATE TABLE IF NOT EXISTS submissions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL,
      challenge_type TEXT NOT NULL,
      score REAL NOT NULL,
      feedback TEXT NOT NULL,
      file_data TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
    
    CREATE INDEX IF NOT EXISTS idx_score ON submissions(score DESC);
    CREATE INDEX IF NOT EXISTS idx_username ON submissions(username);
  `);
}