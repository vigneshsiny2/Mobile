import * as SQLite from 'expo-sqlite';

const db = SQLite.openDatabaseSync('student.db');

export type User = {
  id?: number;
  username: string;
  phone?: string;
  password: string;
  created_at?: string;
};

export async function initAuthDb() {
  try {
    console.log('[auth] initAuthDb');
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE NOT NULL,
        phone TEXT,
        password TEXT NOT NULL,
        created_at TEXT NOT NULL
      );
    `);
  } catch (err) {
    console.error('[auth] initAuthDb error', err);
    throw err;
  }
}

export async function createUser(username: string, phone: string | undefined, password: string) {
  try {
    console.log('[auth] createUser', username);
    const rows = await db.getAllAsync<{ id: number }[]>(`SELECT id FROM users WHERE username = ? LIMIT 1`, [username]);
    if (rows && rows.length > 0) {
      throw new Error('UserExists');
    }

    await db.runAsync(
      `INSERT INTO users (username, phone, password, created_at) VALUES (?, ?, ?, ?)`,
      [username, phone ?? '', password, new Date().toISOString()]
    );

    const created = await db.getAllAsync<{ id: number; username: string; phone: string; created_at: string }[]>(
      `SELECT id, username, phone, created_at FROM users WHERE username = ? LIMIT 1`,
      [username]
    );

    return created?.[0] ?? null;
  } catch (err) {
    console.error('[auth] createUser error', err);
    throw err;
  }
}

export async function authenticateUser(username: string, password: string) {
  try {
    console.log('[auth] authenticateUser', username);
    const rows = await db.getAllAsync<{ id: number; username: string; phone: string; password: string }[]>(
      `SELECT id, username, phone, password FROM users WHERE username = ? LIMIT 1`,
      [username]
    );

    const user = rows?.[0];
    if (!user) return null;
    if (user.password !== password) return null;

    return { id: user.id, username: user.username, phone: user.phone };
  } catch (err) {
    console.error('[auth] authenticateUser error', err);
    throw err;
  }
}
