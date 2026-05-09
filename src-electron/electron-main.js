import { app, ipcMain, BrowserWindow } from 'electron'
import db from './db.js'
import path from 'node:path'
import os from 'node:os'
import { fileURLToPath } from 'node:url'
import { generateReceiptHTML } from './receiptTemplate.js'

// needed in case process is undefined under Linux
const platform = process.platform || os.platform()

const currentDir = fileURLToPath(new URL('.', import.meta.url))

let mainWindow

async function createWindow() {
  /**
   * Initial window options
   */
  mainWindow = new BrowserWindow({
    icon: path.resolve(currentDir, 'icons/icon.ico'), // tray icon
    show: false,
    useContentSize: true,
    webPreferences: {
      contextIsolation: true,
      // More info: https://v2.quasar.dev/quasar-cli-vite/developing-electron-apps/electron-preload-script
      preload: path.resolve(
        currentDir,
        path.join(
          process.env.QUASAR_ELECTRON_PRELOAD_FOLDER,
          'electron-preload' + process.env.QUASAR_ELECTRON_PRELOAD_EXTENSION,
        ),
      ),
    },
  })

  mainWindow.maximize()
  mainWindow.show()

  if (process.env.DEV) {
    await mainWindow.loadURL(process.env.APP_URL)
  } else {
    await mainWindow.loadFile('index.html')
  }

  if (process.env.DEBUGGING) {
    // if on DEV or Production with debug enabled
    mainWindow.webContents.openDevTools()
  } else {
    // we're on production; no access to devtools pls
    mainWindow.webContents.on('devtools-opened', () => {
      mainWindow.webContents.closeDevTools()
    })
  }

  mainWindow.on('closed', () => {
    mainWindow = null
  })
}

// Dashboard Stats Handler -----------------------------------------------------------------------------------

ipcMain.handle('get-dashboard-stats', () => {
  // 📅 Today stats
  const totalToday = db.prepare(`
    SELECT
      COUNT(*) as count,
      COALESCE(SUM(total_amount), 0) as revenue
    FROM tickets
    WHERE DATE(issued_at) = DATE('now')
    AND status = 'completed'
  `).get()

  // 📊 All-time stats
  const totalAll = db.prepare(`
    SELECT
      COUNT(*) as count,
      COALESCE(SUM(total_amount), 0) as revenue
    FROM tickets
    WHERE status = 'completed'
  `).get()

  // 🧩 By ticket type (today)
  const byType = db.prepare(`
    SELECT
      t.type_name as name,
      COUNT(*) as count,
      COALESCE(SUM(t.total_amount), 0) as revenue,
      tt.color,
      tt.icon
    FROM tickets t
    LEFT JOIN ticket_types tt ON t.ticket_type_id = tt.id
    WHERE DATE(t.issued_at) = DATE('now')
    AND t.status = 'completed'
    GROUP BY t.ticket_type_id
    ORDER BY revenue DESC
  `).all()

  // 🕒 Recent tickets
  const recentTickets = db.prepare(`
    SELECT
      t.*,
      tt.color,
      tt.icon
    FROM tickets t
    LEFT JOIN ticket_types tt ON t.ticket_type_id = tt.id
    ORDER BY t.id DESC
    LIMIT 5
  `).all()

  // ✅ IMPORTANT: sanitize for Electron IPC
  return {
    totalToday: {
      count: Number(totalToday.count),
      revenue: Number(totalToday.revenue)
    },
    totalAll: {
      count: Number(totalAll.count),
      revenue: Number(totalAll.revenue)
    },
    byType: byType.map(r => ({
      name: r.name,
      count: Number(r.count),
      revenue: Number(r.revenue),
      color: r.color,
      icon: r.icon
    })),
    recentTickets: recentTickets.map(r => ({
      ...r,
      id: Number(r.id),
      total_amount: Number(r.total_amount),
      quantity: Number(r.quantity)
    }))
  }
})

// Ticket Types handlers -------------------------------------------------------------------------------------

ipcMain.handle('get-ticket-types', () => {
  return db.prepare(`SELECT * FROM ticket_types ORDER BY id DESC`).all()
})

ipcMain.handle('add-ticket-type', (e, data) => {
  const stmt = db.prepare(`
    INSERT INTO ticket_types
    (name, description, price, category, color, icon, discount_percent, is_active)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `)

  const result = stmt.run(
    data.name,
    data.description,
    data.price,
    data.category,
    data.color,
    data.icon,
    data.discount_percent || 0,
    data.is_active ?? 1,
  )

  return { id: result.lastInsertRowid, ...data }
})

ipcMain.handle('update-ticket-type', (e, data) => {
  db.prepare(
    `
    UPDATE ticket_types SET
      name=?,
      description=?,
      price=?,
      category=?,
      color=?,
      icon=?,
      discount_percent=?,
      is_active=?
    WHERE id=?
  `,
  ).run(
    data.name,
    data.description,
    data.price,
    data.category,
    data.color,
    data.icon,
    data.discount_percent || 0,
    data.is_active ?? 1,
    data.id,
  )

  return data
})

ipcMain.handle('delete-ticket-type', (e, id) => {
  return db.prepare(`DELETE FROM ticket_types WHERE id=?`).run(id)
})

// Issue Ticket Handler -------------------------------------------------------------------------------------

function saveTicketToDB(data) {
  const ticketNumber = 'TKT-' + Date.now()

  const type = db.prepare(`SELECT name FROM ticket_types WHERE id=?`)
    .get(data.ticket_type_id)

  const stmt = db.prepare(`
    INSERT INTO tickets (
      ticket_number,
      ticket_type_id,
      type_name,
      visitor_name,
      quantity,
      unit_price,
      discount_percent,
      discount_amount,
      total_amount,
      payment_method,
      notes,
      status
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `)

  stmt.run(
    ticketNumber,
    data.ticket_type_id,
    type?.name || '',
    data.visitor_name,
    data.quantity,
    data.unit_price,
    data.discount_percent,
    data.discount_amount,
    data.total_amount,
    data.payment_method,
    data.notes,
    data.status || 'pending'
  )

  return {
    ticket_number: ticketNumber,
    type_name: type?.name || '',
    issued_at: new Date().toISOString(),
    status: data.status || 'pending',
    ...data
  }
}

ipcMain.handle('issue-ticket', (e, data) => {
  return saveTicketToDB(data)
})

// Print & Issue Ticket Handler -------------------------------------------------------------------------------------

ipcMain.handle('print-receipt', async (event, { ticketData, settings }) => {
  return new Promise((resolve, reject) => {

    let savedTicket
    try {
      savedTicket = saveTicketToDB({
        ...ticketData,
        status: 'pending'
      })
    } catch (err) {
      return reject(new Error('DB save failed: ' + err.message))
    }

    const html = generateReceiptHTML(savedTicket, settings)

    // 3️⃣  Create invisible receipt window sized for 80mm thermal paper
    const receiptWin = new BrowserWindow({
      width: 302,
      height: 800,
      show: false,
      skipTaskbar: true,
      webPreferences: {
        contextIsolation: true,
      },
    })

    receiptWin.loadURL(
      'data:text/html;charset=utf-8,' + encodeURIComponent(html)
    )

    receiptWin.webContents.on('did-finish-load', () => {
      setTimeout(() => {
        receiptWin.webContents.print(
          {
            silent: false,
            printBackground: true,
            margins: {
              marginType: 'none'
            },
            pageSize: {
              width:  80000,
              height: 297000
            }
          },
          (success, failureReason) => {
            receiptWin.destroy()

            if (!success) {
              if (failureReason === 'Print job canceled') {

                db.prepare(`UPDATE tickets SET status='cancelled' WHERE ticket_number=?`)
                  .run(savedTicket.ticket_number)

                return resolve({ ...savedTicket, status: 'cancelled' })
              }

              return reject(new Error(failureReason || 'Print failed'))
            }

            db.prepare(`UPDATE tickets SET status='completed' WHERE ticket_number=?`)
              .run(savedTicket.ticket_number)

            resolve({ ...savedTicket, status: 'completed' })
          }
        )
      }, 300)
    })

    receiptWin.webContents.on('render-process-gone', (e, details) => {
      receiptWin.destroy()
      reject(new Error('Receipt render process gone: ' + details.reason))
    })
  })
})

// History Handlers -------------------------------------------------------------------------------------

ipcMain.handle('get-tickets', (e, filters) => {
  let query = `
    SELECT
      t.*,
      tt.color,
      tt.icon
    FROM tickets t
    LEFT JOIN ticket_types tt ON t.ticket_type_id = tt.id
    WHERE 1=1
    AND t.status != 'pending'
  `

  const params = []

  if (filters?.search) {
    query += ` AND (t.ticket_number LIKE ? OR t.type_name LIKE ? OR t.visitor_name LIKE ?)`
    params.push(`%${filters.search}%`, `%${filters.search}%`, `%${filters.search}%`)
  }

  if (filters?.date) {
    query += ` AND DATE(t.issued_at) = DATE(?)`
    params.push(filters.date)
  }

  query += ` ORDER BY t.id DESC`

  const rows = db.prepare(query).all(...params)

  // ✅ CRITICAL FIX → convert to plain JSON
  return rows.map(row => ({
    ...row,
    id: Number(row.id),
    quantity: Number(row.quantity),
    unit_price: Number(row.unit_price),
    total_amount: Number(row.total_amount),
    discount_amount: Number(row.discount_amount || 0)
  }))
})

// Settings handlers -------------------------------------------------------------------------------------
ipcMain.handle('get-settings', () => {
  return db.prepare(`SELECT * FROM settings LIMIT 1`).get() || {}
})

ipcMain.handle('save-settings', (e, data) => {
  const existing = db.prepare(`SELECT id FROM settings LIMIT 1`).get()

  if (existing) {
    db.prepare(
      `
      UPDATE settings SET
        park_name=?, park_address=?, park_phone=?,
        currency=?, receipt_footer=?
      WHERE id=?
    `,
    ).run(
      data.park_name,
      data.park_address,
      data.park_phone,
      data.currency,
      data.receipt_footer,
      existing.id,
    )
  } else {
    db.prepare(
      `
      INSERT INTO settings
      (park_name, park_address, park_phone, currency, receipt_footer)
      VALUES (?, ?, ?, ?, ?)
    `,
    ).run(
      data.park_name,
      data.park_address,
      data.park_phone,
      data.currency,
      data.receipt_footer,
    )
  }

  return data
})

app.whenReady().then(createWindow)

app.on('window-all-closed', () => {
  if (platform !== 'darwin') {
    app.quit()
  }
})

app.on('activate', () => {
  if (mainWindow === null) {
    createWindow()
  }
})
