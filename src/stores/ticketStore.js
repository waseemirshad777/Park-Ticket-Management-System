import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useTicketStore = defineStore('ticket', () => {
  const ticketTypes = ref([])
  const settings = ref({
    park_name: 'Fun Planet Park',
    park_address: 'Faisalabad Road, Samundri',
    park_phone: '0300-0000000',
    currency: 'PKR',
    receipt_footer: 'Thank you for visiting! Come again.',
  })

  const activeTicketTypes = computed(() => ticketTypes.value.filter((t) => t.is_active === 1))

  async function loadTicketTypes() {
    try {
      ticketTypes.value = await window.electronAPI.getTicketTypes()
    } catch (e) {
      console.error('Load failed', e)
    }
  }

  async function loadSettings() {
    const s = await window.electronAPI.getSettings()
    settings.value = { ...settings.value, ...s }
  }

  async function addTicketType(data) {
    const newType = await window.electronAPI.addTicketType(data)
    ticketTypes.value.push(newType)
    return newType
  }

  async function updateTicketType(data) {
    const updated = await window.electronAPI.updateTicketType(data)
    const idx = ticketTypes.value.findIndex((t) => t.id === data.id)
    if (idx !== -1) ticketTypes.value[idx] = updated
    return updated
  }

  async function deleteTicketType(id) {
    await window.electronAPI.deleteTicketType(id)
    ticketTypes.value = ticketTypes.value.filter((t) => t.id !== id)
  }

  async function saveSettings(newSettings) {
    await window.electronAPI.saveSettings(newSettings)
    settings.value = { ...settings.value, ...newSettings }
  }

  return {
    ticketTypes,
    settings,
    activeTicketTypes,
    loadTicketTypes,
    loadSettings,
    addTicketType,
    updateTicketType,
    deleteTicketType,
    saveSettings,
  }
})
