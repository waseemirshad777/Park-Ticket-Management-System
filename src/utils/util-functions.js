import {Notify} from 'quasar'

export function successNotify(message) {
  Notify.create({
    message: message,
    type: 'positive',
    position: 'top-right',
    icon: 'check_circle'
  })
}

export function errorNotify(message) {
  Notify.create({
    message: message,
    type: 'negative',
    position: 'top-right',
  })
}

export function warningNotify(message) {
  Notify.create({
    message: message,
    type: 'warning',
    position: 'top-right',
  })
}

export function formatTime(dt) {
  if (!dt) return ''

  return new Date(dt + ' UTC').toLocaleTimeString('en-PK', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  })
}

export function formatDate(dt) {
  if (!dt) return ''

  return new Date(dt + ' UTC').toLocaleDateString('en-PK', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })
}

export function formatDateTime(dt) {
  return new Date(dt).toLocaleString('en-PK', {
    year: 'numeric', month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit'
  })
}

