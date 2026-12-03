import { getAlbum } from './api.js'
import { editUrl, minimumPrice, showStatus } from './ui.js'

const params = new URLSearchParams(location.search)
const albumId = params.get('id')
const album = getAlbum(albumId)
const page = params.get('page')

if (page) {
  document.querySelector('#back-to-catalog').href = `./albums.html?${new URLSearchParams({ page })}`
}

if (!album) {
  showStatus('Álbum no disponible.')
} else {
  document.querySelector('#album-title').textContent = album.title
  document.querySelector('#album-artist').textContent = album.artist
  document.querySelector('#album-meta').textContent = `${album.genre} · ${album.year}`
  document.querySelector('#edit-album').href = editUrl(album.id, page)

  if (album.cover_url) {
    const cover = document.querySelector('#album-cover')
    cover.src = album.cover_url
    cover.hidden = false
  }

  const minPrice = minimumPrice(album.prices)
  if (minPrice) {
    const price = document.querySelector('#album-price')
    price.textContent = `Desde ${minPrice}`
    price.hidden = false
  }

  if (album.tracks.length > 0) {
    const trackList = document.querySelector('#track-list')

    for (const track of album.tracks) {
      const item = document.createElement('li')
      item.textContent = track
      trackList.append(item)
    }

    document.querySelector('#album-tracks').hidden = false
  }

  document.querySelector('#album-detail').hidden = false

  if (params.get('notice') === 'saved') {
    showStatus('Cambios guardados.')
    params.delete('notice')
    history.replaceState(null, '', `?${params}`)
  }
}
