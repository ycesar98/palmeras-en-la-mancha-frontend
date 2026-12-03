import { deleteAlbum } from './api.js'
import { escapeHtml, openDialog } from './ui.js'

export function confirmAlbumDelete(album, onDelete) {
  const dialog = openDialog('¿Eliminar álbum?', `
    <form>
      <p>¿Eliminar <strong>${escapeHtml(album.title)}</strong> del catálogo?</p>
      <p data-error role="alert"></p>
      <div class="form-actions">
        <button type="button" data-close autofocus>Cancelar</button>
        <button type="submit">Eliminar álbum</button>
      </div>
    </form>
  `)

  dialog.querySelector('form').onsubmit = event => {
    event.preventDefault()

    try {
      deleteAlbum(album.id)
    } catch {
      dialog.querySelector('[data-error]').textContent = 'No se pudo eliminar el álbum.'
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
      throw new Error('Escribe el título, el artista y el género.')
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
