import { getAlbum, updateAlbum } from './api.js'
import { fillAlbumForm, readAlbumChanges } from './album-form.js'
import { detailUrl, showStatus } from './ui.js'

const params = new URLSearchParams(location.search)
const id = params.get('id')
const album = getAlbum(id)
const form = document.querySelector('#album-form')
const error = document.querySelector('#form-error')

if (!album) {
  showStatus('Álbum no disponible.')
} else {
  const backToAlbum = detailUrl(album.id, params.get('page'))
  document.querySelector('#cancel-edit').href = backToAlbum
  fillAlbumForm(form, album)
  form.hidden = false

  form.onsubmit = event => {
    event.preventDefault()
    error.textContent = ''

    let changes
    try {
      changes = readAlbumChanges(form, album)
    } catch (validationError) {
      error.textContent = validationError.message
      return
    }

    if (!Object.keys(changes).length) {
      location.assign(backToAlbum)
      return
    }

    try {
      updateAlbum(album.id, changes)
    } catch {
      error.textContent = 'No se pudieron guardar los cambios.'
      return
    }

    const destination = new URL(backToAlbum, location.href)
    destination.searchParams.set('notice', 'saved')
    location.assign(destination)
  }
}
