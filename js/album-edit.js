import { createAlbum, getAlbum, updateAlbum } from './api.js'
import { fillAlbumForm, readAlbumForm, showPriceFields } from './album-form.js'
import { catalogPageUrl, detailUrl, showStatus } from './ui.js'

const params = new URLSearchParams(location.search)
const album = getAlbum(params.get('id'))
const creating = params.get('new') === '1' && !params.has('id')
const page = params.get('page')
const form = document.querySelector('#album-form')
const error = document.querySelector('#form-error')

if (!creating && !album) {
  showStatus('Álbum no disponible.')
} else {
  if (creating) {
    document.title = 'Nuevo álbum · Palmeras en la Mancha Records'
    document.querySelector('h1').textContent = 'Nuevo álbum'
    form.querySelector('[type="submit"]').textContent = 'Crear álbum'
    showPriceFields(form)
  }
  document.querySelector('#cancel-edit').href = creating ? catalogPageUrl(page) : detailUrl(album.id, page)
  fillAlbumForm(form, album)
  form.hidden = false

  form.onsubmit = async event => {
    event.preventDefault()
    error.textContent = ''
    let fields
    try {
      fields = readAlbumForm(form, creating)
    } catch (validationError) {
      error.textContent = validationError.message
      return
    }

    const changes = Object.fromEntries(Object.entries(fields).filter(([key, value]) =>
      JSON.stringify(value) !== JSON.stringify(album?.[key])
    ))
    if (album && !Object.keys(changes).length) {
      location.assign(detailUrl(album.id, page))
      return
    }

    const submit = form.querySelector('[type="submit"]')
    submit.disabled = true
    let savedAlbum = album
    try {
      if (creating) savedAlbum = await createAlbum(fields)
      else await updateAlbum(album.id, changes)
    } catch {
      submit.disabled = false
      error.textContent = 'No se pudo guardar el álbum.'
      return
    }

    const destination = new URL(detailUrl(savedAlbum.id, page))
    destination.searchParams.set('notice', creating ? 'created' : 'saved')
    location.assign(destination)
  }
}
