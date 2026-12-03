import { formatLabels } from './api.js'
import { escapeHtml, formatPrice, showStatus } from './ui.js'

const params = new URLSearchParams(location.search)

if (params.get('source') === 'api') {
  showApiCatalog()
} else {
  import('./albums.js')
}

async function showApiCatalog() {
  const pageSize = 16
  const catalog = document.querySelector('#catalog')
  const pagination = document.querySelector('.catalog-pagination')
  const sourceLink = document.querySelector('#catalog-source')
  const search = document.querySelector('#site-search')

  document.querySelector('#new-album').hidden = true
  document.querySelector('.catalog-filters').hidden = true
  sourceLink.href = './albums.html'
  sourceLink.textContent = 'Volver a la demo local'

  const query = (params.get('q') || '').trim().slice(0, 200)
  search.value = query
  search.maxLength = 200
  const sourceField = document.createElement('input')
  sourceField.type = 'hidden'
  sourceField.name = 'source'
  sourceField.value = 'api'
  search.form.append(sourceField)

  const requestedPage = Number(params.get('page'))
  const offset = (requestedPage - 1) * pageSize
  let page = requestedPage > 0 && Number.isSafeInteger(offset) && Number.isInteger(requestedPage)
    ? requestedPage : 1

  catalog.setAttribute('aria-busy', 'true')
  showStatus('Cargando álbumes…')

  try {
    const { default: axios } = await import('https://cdn.jsdelivr.net/npm/axios@1.22.0/dist/esm/axios.min.js')
    const client = axios.create({
      baseURL: document.querySelector('meta[name="api-base-url"]').content,
      timeout: 5000,
    })
    const listAlbums = currentPage => client.get('/albums', {
      params: { skip: (currentPage - 1) * pageSize, limit: pageSize, q: query || undefined },
    }).then(response => response.data)

    const firstResult = await listAlbums(page)
    let items = firstResult.items
    const pageCount = Math.max(1, Math.ceil(firstResult.total / pageSize))
    if (page > pageCount) {
      page = pageCount
      const lastPage = await listAlbums(page)
      items = lastPage.items
      history.replaceState(null, '', pageUrl(page, query))
    }

    catalog.innerHTML = items.map(renderApiAlbum).join('')
    pagination.hidden = pageCount === 1
    pagination.innerHTML = [
      page > 1 ? `<a href="${escapeHtml(pageUrl(page - 1, query))}">Anterior</a>` : '',
      `<span>Página ${page} de ${pageCount}</span>`,
      page < pageCount ? `<a href="${escapeHtml(pageUrl(page + 1, query))}">Siguiente</a>` : '',
    ].join('')

    showStatus(items.length ? '' : query ? 'No hay álbumes que coincidan con la búsqueda.' : 'El catálogo de la API está vacío.')
  } catch {
    showStatus('No se pudo cargar el catálogo de la API. Comprueba que el servidor esté en marcha y recarga la página.')
  } finally {
    catalog.removeAttribute('aria-busy')
  }
}

function pageUrl(page, query) {
  const filters = new URLSearchParams({ source: 'api', page })
  if (query) filters.set('q', query)
  return `?${filters}`
}

function renderApiAlbum(album) {
  const formats = album.formats.map(({ format }) => formatLabels[format.name] || format.name)
  const meta = [album.genre.type, album.release_year, ...formats].filter(Boolean).join(' · ')
  const price = album.min_price === null ? null : formatPrice(Math.round(Number(album.min_price) * 100))

  return `
    <article class="album-card">
      <div class="album-card__cover">
        ${album.cover_url ? `<img src="${escapeHtml(album.cover_url)}" alt="" loading="lazy">` : 'Sin portada'}
      </div>
      <h2 class="album-card__title">${escapeHtml(album.title)}</h2>
      <p class="album-card__artist">${escapeHtml(album.artist.name)}</p>
      <p class="album-card__meta">${escapeHtml(meta)}</p>
      ${price ? `<p class="album-card__price">Desde ${price}</p>` : ''}
    </article>
  `
}
