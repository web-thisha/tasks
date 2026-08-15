import { DatabaseSync } from 'node:sqlite';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dataDir = path.join(__dirname, '..', 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = path.join(dataDir, 'tasks.db');
export const db = new DatabaseSync(dbPath);

// Enable WAL mode
db.exec('PRAGMA journal_mode = WAL;');

export function initDatabase() {
  // Schema check: ensure createdAt column exists
  try {
    const cols = db.prepare("PRAGMA table_info(tasks)").all();
    const hasCreatedAt = cols.some(c => c.name === 'createdAt');
    if (cols.length > 0 && !hasCreatedAt) {
      db.exec("DROP TABLE IF EXISTS tasks;");
    }
  } catch {
    // Table might not exist yet
  }

  // Create tables if they do not exist
  db.exec(`
    CREATE TABLE IF NOT EXISTS members (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      role TEXT NOT NULL,
      avatar_color TEXT,
      avatar_initials TEXT
    );

    CREATE TABLE IF NOT EXISTS tasks (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      priority TEXT NOT NULL DEFAULT 'medium',
      status TEXT NOT NULL DEFAULT 'pending',
      createdAt TEXT NOT NULL,
      description TEXT DEFAULT '',
      assignee_name TEXT NOT NULL DEFAULT 'Unassigned',
      assignee_avatar TEXT DEFAULT '#64748B',
      due_date TEXT,
      progress INTEGER NOT NULL DEFAULT 0,
      tags TEXT DEFAULT '[]',
      updatedAt TEXT NOT NULL
    );
  `);

  // Clear dummy tasks so the database starts completely clean
  clearTasks();
}

// Generate next unique TSK-xxxx ID
export function getNextTaskId() {
  const stmt = db.prepare('SELECT id FROM tasks');
  const rows = stmt.all();
  let maxNum = 1000;

  for (const row of rows) {
    if (typeof row.id === 'string' && row.id.startsWith('TSK-')) {
      const num = parseInt(row.id.replace('TSK-', ''), 10);
      if (!isNaN(num) && num > maxNum) {
        maxNum = num;
      }
    }
  }

  return `TSK-${maxNum + 1}`;
}

export function clearTasks() {
  db.exec('DELETE FROM tasks;');
}

export function seedDatabase() {
  // Clear existing
  db.exec('DELETE FROM tasks;');
  db.exec('DELETE FROM members;');
}
