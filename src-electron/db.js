import Database from 'better-sqlite3'
import { app } from 'electron'
import path from 'node:path'

// Store DB in user app data folder
const dbPath = path.join(app.getPath('userData'), 'park.db')

const db = new Database(dbPath)

// ─────────────────────────────────────────────────────────────────────────────
// VERSIONED MIGRATION SYSTEM
//
// HOW IT WORKS:
//   - SQLite tracks a `user_version` number (starts at 0 on a new DB).
//   - Each entry in the `migrations` array runs ONLY ONCE, in order.
//   - To add a new schema change in the future, append a new object to the
//     array. It will automatically run on every user's machine the next time
//     they launch the app — whether fresh install or upgrade.
//
// HOW TO ADD A MIGRATION:
//   1. Add a new object at the END of the `migrations` array below.
//   2. Give it the next version number (last version + 1).
//   3. Write your SQL in the `up` function.
//   4. Never edit or remove a previous migration — only append new ones.
// ─────────────────────────────────────────────────────────────────────────────

const migrations = [
  {
    version: 1,
    description: 'Initial schema: ticket_types, tickets, settings tables',
    up: (db) => {
      db.prepare(`
        CREATE TABLE IF NOT EXISTS ticket_types (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT NOT NULL,
          description TEXT,
          price INTEGER NOT NULL,
          category TEXT,
          color TEXT,
          icon TEXT,
          discount_percent INTEGER DEFAULT 0,
          is_active INTEGER DEFAULT 1,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `).run()

      db.prepare(`
        CREATE TABLE IF NOT EXISTS tickets (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          ticket_number TEXT UNIQUE,
          ticket_type_id INTEGER,
          type_name TEXT,
          visitor_name TEXT,
          quantity INTEGER,
          unit_price REAL,
          discount_percent REAL,
          discount_amount REAL,
          total_amount REAL,
          payment_method TEXT,
          notes TEXT,
          status TEXT DEFAULT 'pending',
          issued_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `).run()

      db.prepare(`
        CREATE TABLE IF NOT EXISTS settings (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          park_name TEXT,
          park_address TEXT,
          park_phone TEXT,
          currency TEXT,
          receipt_footer TEXT
        )
      `).run()
    }
  },

  // ── EXAMPLE: Add a new column in the future ────────────────────────────────
  // {
  //   version: 2,
  //   description: 'Add email column to tickets table',
  //   up: (db) => {
  //     db.prepare(`ALTER TABLE tickets ADD COLUMN email TEXT`).run()
  //   }
  // },
  // ──────────────────────────────────────────────────────────────────────────
]

// Run all pending migrations inside a single atomic transaction
function runMigrations(db) {
  const currentVersion = db.pragma('user_version', { simple: true })

  const pending = migrations.filter(m => m.version > currentVersion)

  if (pending.length === 0) {
    console.log(`✅ DB is up to date (version ${currentVersion})`)
    return
  }

  console.log(`🔄 Running ${pending.length} migration(s) from version ${currentVersion}...`)

  for (const migration of pending) {
    // Wrap each migration in a transaction so a failure won't corrupt the DB
    const runMigration = db.transaction(() => {
      migration.up(db)
      db.pragma(`user_version = ${migration.version}`)
    })

    try {
      runMigration()
      console.log(`  ✅ Migration v${migration.version}: ${migration.description}`)
    } catch (err) {
      console.error(`  ❌ Migration v${migration.version} failed:`, err)
      throw err // Stop the app from launching with a broken schema
    }
  }

  const newVersion = db.pragma('user_version', { simple: true })
  console.log(`✅ DB migrations complete (version ${newVersion})`)
}

runMigrations(db)

export default db
