import { getAlbum } from './api.js'
import { setupHeader } from './albums.js'
import { showStatus } from './album-form.js'

setupHeader()

const params = new URLSearchParams(location.search)
const albumId = params.get('id')
const album = getAlbum(albumId)

if (!album) {
  showStatus('Álbum no disponible.')
} else {
  const title = document.createElement('h1')
  title.textContent = album.title
  const albumInfo = document.createElement('p')
  albumInfo.textContent = `${album.artist}, ${album.genre} (${album.year})`

  const albumDetail = document.querySelector('#album-detail')
  albumDetail.append(title, albumInfo)

  if (album.tracks.length > 0) {
    const tracksHeading = document.createElement('h2')
    tracksHeading.textContent = 'Canciones'
    const trackList = document.createElement('ol')

    for (const track of album.tracks) {
      const item = document.createElement('li')
      item.textContent = track
      trackList.append(item)
    }

    albumDetail.append(tracksHeading, trackList)
  }

  const editLink = document.createElement('a')
  editLink.href = `./album-edit.html?${new URLSearchParams({ id: album.id })}`
  editLink.textContent = 'Editar álbum'
  albumDetail.append(editLink)

  if (params.get('notice') === 'saved') {
  showStatus('Cambios guardados.')
  params.delete('notice')
  history.replaceState(null, '', `?${params}`)
  }
}