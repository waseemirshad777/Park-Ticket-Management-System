# Park Ticket Management Desktop APP (park-ticket-management)
refund, keys, receipt design, discount issue
Park ticket management app

## Install the dependencies

```bash
yarn
# or
npm install
```

### Start the app in development mode (hot-code reloading, error reporting, etc.)

```bash
quasar dev
```

### Lint the files

```bash
yarn lint
# or
npm run lint
```

### Format the files

```bash
yarn format
# or
npm run format
```

### Build the app for production

```bash
quasar build
```

### Customize the configuration

See [Configuring quasar.config.js](https://v2.quasar.dev/quasar-cli-vite/quasar-config-js).


<!-- Old Database'
import { app } from 'electron'
import path from 'node:path'

// Store DB in user app data folder
const dbPath = path.join(app.getPath('userData'), 'park.db')

const db = new Database(dbPath)


// Ticket Types Table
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

// Issue Ticket Table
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

// Settings Table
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

// 🔧 Migration: Add status column if it doesn't exist
// try {
//   const columns = db.pragma(`table_info(tickets)`)
//   const hasStatus = columns.some(col => col.name === 'status')
//   if (!hasStatus) {
//     db.prepare(`ALTER TABLE tickets ADD COLUMN status TEXT DEFAULT 'pending'`).run()
//     console.log('✅ Migration: Added status column to tickets table')
//   }
// } catch (err) {
//   console.error('Migration error:', err)
// }

export default db -->
