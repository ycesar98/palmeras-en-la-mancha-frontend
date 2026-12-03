import { albumSource, isDemo } from './album-source.js'
import { albumCard, catalogPageUrl } from './ui.js'

const grid = document.querySelector('#best-sellers-grid')
document.querySelector('.best-sellers__link').href = catalogPageUrl()
const status = document.querySelector('#featured-status')
status.textContent = 'Cargando álbumes…'
try {
  const albums = isDemo
    ? albumSource.getAlbums().slice(0, 4)
    : (await albumSource.listAlbums({ limit: 4 })).items
  grid.innerHTML = albums.map(album => albumCard(album)).join('')
  status.textContent = albums.length ? '' : 'El catálogo está vacío.'
} catch {
  status.textContent = 'No se pudieron cargar los álbumes destacados.'
}
