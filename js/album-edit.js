import { getAlbum, updateAlbum } from './api.js'
import { setupHeader } from './albums.js'
import { detailUrl, fillAlbumForm, readAlbumChanges, showStatus } from './album-form.js'

setupHeader()

const id = new URLSearchParams(location.search).get('id')
const album = getAlbum(id)
const form = document.querySelector('#album-form')
const error = document.querySelector('#form-error')

if (!album) {
  showStatus('Album unavailable.')
} else {
  const backToAlbum = detailUrl(album.id)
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
      error.textContent = 'The changes could not be saved.'
      return
    }

    const destination = new URL(backToAlbum, location.href)
    destination.searchParams.set('notice', 'saved')
    location.assign(destination)
  }
}