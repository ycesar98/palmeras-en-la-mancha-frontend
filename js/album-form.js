import { forgetAlbum } from './cart.js'
import { albumSource } from './album-source.js'
import { formatLabels, formats } from './prices.js'
import { escapeHtml, openDialog } from './ui.js'

export function confirmAlbumDelete(album, onDelete) {
  const dialog = openDialog('¿Eliminar álbum?', `
    <form class="delete-confirmation">
      <p>¿Eliminar <strong>${escapeHtml(album.title)}</strong> del catálogo?</p>
      <p data-error role="alert"></p>
      <div class="form-actions">
        <button class="album-action album-action--secondary" type="button" data-close autofocus>Cancelar</button>
        <button class="album-action album-action--danger" type="submit">Eliminar álbum</button>
      </div>
    </form>
  `)

  const form = dialog.querySelector('form')
  const submit = form.querySelector('[type="submit"]')
  form.onsubmit = async event => {
    event.preventDefault()
    if (submit.disabled) return
    submit.disabled = true

    try {
      await albumSource.deleteAlbum(album.id)
    } catch {
      submit.disabled = false
      dialog.querySelector('[data-error]').textContent = 'No se pudo eliminar el álbum.'
      return
    }

    dialog.close()
    await onDelete()
    try {
      await forgetAlbum(album.id)
    } catch {
      document.querySelector('#status').textContent = 'Álbum eliminado. No se pudo actualizar el carrito local.'
    }
  }
}

export function fillAlbumForm(form, album) {
  for (const field of ['title', 'artist', 'genre', 'year', 'cover_url']) {
    form.elements.namedItem(field).value = album?.[field] ?? ''
  }
  form.elements.tracks.value = album?.tracks.join('\n') ?? ''
}

export function showPriceFields(form) {
  const fieldset = form.querySelector('#album-prices')
  const container = form.querySelector('#format-prices')
  for (const format of formats) {
    const label = document.createElement('label')
    label.textContent = formatLabels[format]
    const input = document.createElement('input')
    input.type = 'number'
    input.name = format
    input.min = '0'
    input.max = '99999999.99'
    input.step = '0.01'
    label.append(input)
    container.append(label)
  }
  fieldset.hidden = false
  fieldset.disabled = false
}

export function readAlbumForm(form, includePrices) {
  const values = new FormData(form)
  const album = {}
  for (const field of ['title', 'artist', 'genre']) {
    album[field] = values.get(field).trim()
    if (!album[field]) {
      form.elements.namedItem(field).focus()
      throw new Error('Escribe el título, el artista y el género.')
    }
  }
  album.year = Number(values.get('year'))
  album.cover_url = values.get('cover_url').trim()
  album.tracks = values.get('tracks').split('\n').map(track => track.trim()).filter(Boolean)
  if (!includePrices) return album

  album.prices = formats.map(format => {
    const value = values.get(format)
    return value === '' ? null : Math.round(Number(value) * 100)
  })
  return album
}
