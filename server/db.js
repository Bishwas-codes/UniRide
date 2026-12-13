import { DatabaseSync } from 'node:sqlite';
import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = path.join(__dirname, 'uniride.db');

export const db = new DatabaseSync(DB_PATH);

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password, storedHash) {
  if (!storedHash || !storedHash.includes(':')) return false;
  const [salt, key] = storedHash.split(':');
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(key, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

export function initSchema() {
  db.exec(`
    PRAGMA journal_mode = WAL;

    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      data_json TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS universities (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      name_lower TEXT UNIQUE NOT NULL,
      admin_id TEXT UNIQUE NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS checkpoints (
      id TEXT PRIMARY KEY,
      university_id TEXT NOT NULL,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      description TEXT
    );

    CREATE TABLE IF NOT EXISTS pools (
      id TEXT PRIMARY KEY,
      host_id TEXT NOT NULL,
      status TEXT NOT NULL,
      data_json TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS drivers (
      id TEXT PRIMARY KEY,
      data_json TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS tickets (
      id TEXT PRIMARY KEY,
      data_json TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS lost_items (
      id TEXT PRIMARY KEY,
      data_json TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS allowed_domains (
      domain TEXT PRIMARY KEY,
      added_by TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS otp_codes (
      id TEXT PRIMARY KEY,
      phone_key TEXT NOT NULL,
      user_id TEXT NOT NULL,
      purpose TEXT NOT NULL,
      code TEXT NOT NULL,
      expires_at INTEGER NOT NULL,
      used INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS notifications (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      data_json TEXT NOT NULL,
      timestamp TEXT NOT NULL
    );
  `);

  // Safe migration if checkpoints existed without university_id
  const cols = db.prepare('PRAGMA table_info(checkpoints)').all();
  if (!cols.some((c) => c.name === 'university_id')) {
    db.exec(`DROP TABLE checkpoints;`);
    db.exec(`
      CREATE TABLE checkpoints (
        id TEXT PRIMARY KEY,
        university_id TEXT NOT NULL,
        name TEXT NOT NULL,
        category TEXT NOT NULL,
        description TEXT
      );
    `);
  }
}

export function ensurePrimaryAdmin() {
  const adminEmail = 'bishwasdas123@gmail.com';
  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(adminEmail);
  if (!existing) {
    const adminUser = {
      id: 'admin-bishwas',
      name: 'Bishwas Das',
      email: adminEmail,
      rollNo: 'ADMIN-01',
      phone: '+91 84748 45027',
      department: 'Platform Administration',
      year: 'Admin',
      gender: 'Male',
      hostel: 'Admin Control Center',
      avatar: 'https://api.dicebear.com/7.x/initials/svg?seed=Bishwas%20Das',
      isVerifiedStudent: true,
      role: 'admin',
    };
    db.prepare('INSERT INTO users (id, email, password_hash, data_json, created_at) VALUES (?, ?, ?, ?, ?)')
      .run(adminUser.id, adminEmail, hashPassword('8474845027@Sb'), JSON.stringify(adminUser), new Date().toISOString());
  }
}

export function ensureDefaultDomain() {
  const domainCount = db.prepare('SELECT COUNT(*) as cnt FROM allowed_domains').get().cnt;
  if (domainCount === 0) {
    db.prepare('INSERT INTO allowed_domains (domain, added_by, created_at) VALUES (?, ?, ?)')
      .run('@tezu.ac.in', 'bishwasdas123@gmail.com', new Date().toISOString());
  }
}

initSchema();
ensurePrimaryAdmin();
ensureDefaultDomain();
