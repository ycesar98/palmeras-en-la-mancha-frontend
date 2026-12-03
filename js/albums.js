import { formatLabels, formats, getAlbum, getAlbums, getFormatPrice } from './api.js'
import { confirmAlbumDelete } from './album-form.js'
import { catalogPageUrl, detailUrl, editUrl, escapeHtml, minimumPrice, showStatus } from './ui.js'

const catalog = document.querySelector('#catalog')
const pagination = document.querySelector('.catalog-pagination')
const params = new URLSearchParams(location.search)
const pageSize = 16

const search = document.querySelector('#site-search')
const filters = {
  artist: document.querySelector('#filter-artist'),
  genre: document.querySelector('#filter-genre'),
  format: document.querySelector('#filter-format'),
}

function normalize(text) {
  return text.trim().toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')
}

function updateFilter(key, value) {
  if (value) params.set(key, value)
  else params.delete(key)
  params.delete('page')
  renderCatalog()
}

search.value = params.get('q') || ''
search.oninput = () => updateFilter('q', search.value)
search.form.onsubmit = event => {
  event.preventDefault()
  updateFilter('q', search.value.trim())
}

function refreshFilterOptions() {
  const albums = getAlbums()
  for (const [key, select] of Object.entries(filters)) {
    select.length = 1
    const values = key === 'format' ? formats :
      [...new Set(albums.map(album => album[key]))].sort((a, b) => a.localeCompare(b, 'es'))
    for (const value of values) {
      select.add(new Option(key === 'format' ? formatLabels[value] : value, value))
    }
    select.value = params.get(key) || ''
    if (!select.value) {
      select.selectedIndex = 0
      params.delete(key)
    }
    select.onchange = () => updateFilter(key, select.value)
  }
}

document.querySelector('#clear-filters').onclick = () => {
  search.value = ''
  for (const [key, select] of Object.entries(filters)) {
    select.value = ''
    params.delete(key)
  }
  updateFilter('q', '')
}

function renderCatalog() {
  const query = normalize(search.value)
  const allAlbums = getAlbums().filter(album => {
    const available = formats.filter((_, index) => getFormatPrice(album.prices, index) !== null)
    const searchable = [album.title, album.artist, ...available, ...available.map(key => formatLabels[key])]
    return (!filters.artist.value || album.artist === filters.artist.value)
      && (!filters.genre.value || album.genre === filters.genre.value)
      && (!filters.format.value || available.includes(filters.format.value))
      && searchable.some(text => normalize(text).includes(query))
  })
  const pageCount = Math.max(1, Math.ceil(allAlbums.length / pageSize))
  const requestedPage = Number(params.get('page'))
  const page = Number.isSafeInteger(requestedPage)
    ? Math.min(Math.max(1, requestedPage), pageCount)
    : 1
  const start = (page - 1) * pageSize
  const albums = allAlbums.slice(start, start + pageSize)

  if (params.has('page') && String(page) !== params.get('page')) {
    if (page === 1) params.delete('page')
    else params.set('page', page)
  }
  history.replaceState(null, '', params.size ? `?${params}` : location.pathname)
  const createUrl = new URL(editUrl(null, page))
  createUrl.searchParams.set('new', '1')
  document.querySelector('#new-album').href = createUrl.href

  pagination.hidden = pageCount === 1
  pagination.innerHTML = Array.from({ length: pageCount }, (_, index) => {
    const number = index + 1
    return `<a href="${escapeHtml(catalogPageUrl(number))}" aria-label="Página ${number}"${number === page ? ' aria-current="page"' : ''}>${number}</a>`
  }).join('')

  catalog.innerHTML = albums.length
    ? albums.map(album => {
        const minPrice = minimumPrice(album.prices)

        return `
        <article class="album-card">
          <a class="album-card__link" href="${detailUrl(album.id, page)}">
            <div class="album-card__cover">
              ${album.cover_url ? `<img src="${escapeHtml(album.cover_url)}" alt="" loading="lazy">` : 'Sin portada'}
            </div>
            <h2>${escapeHtml(album.title)}</h2>
          </a>
          <p class="album-card__artist">${escapeHtml(album.artist)}</p>
          <p class="album-card__meta">${escapeHtml(album.genre)} · ${escapeHtml(album.year)}</p>
          ${minPrice ? `<p class="album-card__price">Desde ${minPrice}</p>` : ''}
          <div class="form-actions album-card__actions">
            <a href="${editUrl(album.id, page)}"
              aria-label="Editar ${escapeHtml(album.title)}">Editar</a>
            <button type="button" data-delete="${escapeHtml(album.id)}"
              aria-label="Eliminar ${escapeHtml(album.title)}">Eliminar</button>
          </div>
        </article>
        `
      }).join('')
    : getAlbums().length ? '<p>No hay álbumes que coincidan con la búsqueda.</p>' : '<p>El catálogo está vacío.</p>'
}

if (params.get('notice') === 'deleted') {
  showStatus('Álbum eliminado.')
  params.delete('notice')
  history.replaceState(null, '', params.size ? `?${params}` : './albums.html')
}

refreshFilterOptions()
renderCatalog()

catalog.onclick = event => {
  const button = event.target.closest('[data-delete]')
  if (!button) return

  const album = getAlbum(button.dataset.delete)
  if (!album) return

  confirmAlbumDelete(album, () => {
    refreshFilterOptions()
    renderCatalog()
    showStatus('Álbum eliminado.')
    const nextAction = catalog.querySelector('a') || document.querySelector('#clear-filters')
    nextAction.focus()
  })
}
