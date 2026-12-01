import { deleteAlbum } from './api.js'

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

export function confirmAlbumDelete(album, onDelete) {
  const dialog = openDialog('Delete album?', `
    <form>
      <p>Remove <strong>${escapeHtml(album.title)}</strong> from the catalog?</p>
      <p data-error role="alert"></p>
      <div class="flex flex-wrap gap-2">
        <button type="button" data-close autofocus>Cancel</button>
        <button type="submit" class="danger">Delete album</button>
      </div>
    </form>
  `)

  dialog.querySelector('form').onsubmit = event => {
    event.preventDefault()

    try {
      deleteAlbum(album.id)
    } catch {
      dialog.querySelector('[data-error]').textContent = 'The album could not be deleted.'
      return
    }

    dialog.close()
    onDelete()
  }
}

export function fillAlbumForm(form, album) {
  for (const field of ['title', 'artist', 'genre', 'year']) {
    form.elements.namedItem(field).value = album[field]
  }

  form.elements.namedItem('tracks').value = album.tracks.join('\n')
}

export function readAlbumChanges(form, album) {
  const fields = new FormData(form)
  const changes = {}

  for (const field of ['title', 'artist', 'genre']) {
    const value = fields.get(field).trim()

    if (!value) {
      form.elements.namedItem(field).focus()
      throw new Error('Enter a title, artist, and genre.')
    }

    if (value !== album[field]) changes[field] = value
  }

  const year = Number(fields.get('year'))
  if (year !== album.year) changes.year = year

  const tracks = fields.get('tracks').split('\n').map(track => track.trim()).filter(Boolean)
  if (JSON.stringify(tracks) !== JSON.stringify(album.tracks)) {
    changes.tracks = tracks
  }

  return changes
}