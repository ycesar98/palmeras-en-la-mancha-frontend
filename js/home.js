import { getAlbum } from './api.js'
import { albumCard } from './ui.js'

const featuredAlbumIds = ['1', '2', '3', '4']
const grid = document.querySelector('#best-sellers-grid')
const albums = featuredAlbumIds.map(getAlbum).filter(Boolean)

if (albums.length) {
  grid.innerHTML = albums.map(album => albumCard(album)).join('')
} else {
  grid.closest('.best-sellers').hidden = true
}
