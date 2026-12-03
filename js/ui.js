const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }

export function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, character => entities[character])
}

export function detailUrl(id) {
  return `./album-detail.html?${new URLSearchParams({ id })}`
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
