const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }

export function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, character => entities[character])
}

const pageRoot = new URL('../pages/', import.meta.url)
const currency = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' })

function albumPageUrl(filename, id, page) {
  const url = new URL(filename, pageRoot)
  url.searchParams.set('id', id)
  if (page) url.searchParams.set('page', page)
  return url.href
}

export function detailUrl(id, page) {
  return albumPageUrl('album-detail.html', id, page)
}

export function editUrl(id, page) {
  return albumPageUrl('album-edit.html', id, page)
}

export function minimumPrice(prices) {
  const availablePrices = prices.filter(Number.isFinite)
  return availablePrices.length ? currency.format(Math.min(...availablePrices) / 100) : null
}

export function showStatus(message) {
  document.querySelector('#status').textContent = message
}

export function openDialog(title, body) {
  const dialog = document.querySelector('#dialog')
  dialog.innerHTML = `<h2 id="dialog-title">${escapeHtml(title)}</h2>${body}`
  dialog.querySelector('[data-close]').onclick = () => dialog.close()
  dialog.showModal()
  return dialog
}
