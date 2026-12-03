import { deleteAlbum, formatLabels, formats, getFormatPrice } from './api.js'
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

  dialog.querySelector('form').onsubmit = async event => {
    event.preventDefault()

    try {
      await deleteAlbum(album.id)
    } catch {
      dialog.querySelector('[data-error]').textContent = 'No se pudo eliminar el álbum.'
      return
    }

    dialog.close()
    onDelete()
  }
}

export function fillAlbumForm(form, album) {
  for (const field of ['title', 'artist', 'genre', 'year', 'cover_url']) {
    form.elements.namedItem(field).value = album?.[field] ?? ''
  }
  form.elements.tracks.value = album?.tracks.join('\n') ?? ''

  const container = form.querySelector('#format-prices')
  formats.forEach((format, index) => {
    const label = document.createElement('label')
    label.textContent = formatLabels[format]
    const input = document.createElement('input')
    input.type = 'number'
    input.name = format
    input.min = '0'
    input.max = '99999999.99'
    input.step = '0.01'
    const cents = getFormatPrice(album?.prices, index)
    if (cents !== null) input.value = (cents / 100).toFixed(2)
    label.append(input)
    container.append(label)
  })
}

export function readAlbumForm(form) {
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
  album.prices = formats.map(format => {
    const value = values.get(format)
    return value === '' ? null : Math.round(Number(value) * 100)
  })
  if (album.prices.every(price => price === null)) {
    form.elements.namedItem(formats[0]).focus()
    throw new Error('Introduce el precio de al menos un formato.')
  }
  return album
}
