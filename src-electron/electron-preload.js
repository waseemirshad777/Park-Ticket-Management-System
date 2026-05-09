/**
 * This file is used specifically for security reasons.
 * Here you can access Nodejs stuff and inject functionality into
 * the renderer thread (accessible there through the "window" object)
 *
 * WARNING!
 * If you import anything from node_modules, then make sure that the package is specified
 * in package.json > dependencies and NOT in devDependencies
 *
 * Example (injects window.myAPI.doAThing() into renderer thread):
 *
 *   import { contextBridge } from 'electron'
 *
 *   contextBridge.exposeInMainWorld('myAPI', {
 *     doAThing: () => {}
 *   })
 *
 * WARNING!
 * If accessing Node functionality (like importing @electron/remote) then in your
 * electron-main.js you will need to set the following when you instantiate BrowserWindow:
 *
 * mainWindow = new BrowserWindow({
 *   // ...
 *   webPreferences: {
 *     // ...
 *     sandbox: false // <-- to be able to import @electron/remote in preload script
 *   }
 * }
 */


import { contextBridge, ipcRenderer } from 'electron'

contextBridge.exposeInMainWorld('electronAPI', {
  getTicketTypes: () => ipcRenderer.invoke('get-ticket-types'),
  addTicketType: (data) => ipcRenderer.invoke('add-ticket-type', data),
  updateTicketType: (data) => ipcRenderer.invoke('update-ticket-type', data),
  deleteTicketType: (id) => ipcRenderer.invoke('delete-ticket-type', id),

  getDashboardStats: () => ipcRenderer.invoke('get-dashboard-stats'),
  issueTicket: (data) => ipcRenderer.invoke('issue-ticket', data),
  printReceipt: (payload) => ipcRenderer.invoke('print-receipt', payload),
  getTickets: (filters) => ipcRenderer.invoke('get-tickets', filters),

  // ADD THIS
  getSettings: () => ipcRenderer.invoke('get-settings'),
  saveSettings: (data) => ipcRenderer.invoke('save-settings', data)
})
