import { albumSource, isDemo } from './album-source.js'
import { confirmAlbumDelete } from './album-form.js'
import { catalogCard, catalogPageUrl, editUrl, escapeHtml, showStatus } from './ui.js'

const sourceLink = document.querySelector('#catalog-source')
if (isDemo) {
  sourceLink.href = './albums.html'
  sourceLink.textContent = 'Ver catálogo conectado'
  await import('./albums.js')
} else {
  await startCatalog()
}

async function startCatalog() {
  const catalog = document.querySelector('#catalog')
  const pagination = document.querySelector('.catalog-pagination')
  const search = document.querySelector('#site-search')
  const params = new URLSearchParams(location.search)
  const pageSize = 16
  const filters = Object.fromEntries(['artist', 'genre', 'format'].map(key =>
    [key, document.querySelector('#filter-' + key)]
  ))
  let items = []
  let requestNumber = 0
  let timer
  search.maxLength = 200
  search.value = (params.get('q') || '').slice(0, 200)
  showStatus('Cargando álbumes…')
  try {
    const { artists, genres, editions } = await albumSource.getLookups()
    const options = { artist: artists, genre: genres, format: editions }
    for (const [key, select] of Object.entries(filters)) {
      for (const record of options[key]) {
        const name = record.name ?? record.type
        select.add(new Option(name === 'Vinyl' ? 'Vinilo' : name, record.id))
      }
      select.value = params.get(key) || ''
      if (!select.value) select.selectedIndex = 0
      select.onchange = () => render(1)
    }
  } catch {
    showStatus('No se pudieron cargar los filtros. Recarga la página para volver a intentarlo.')
    return
  }

  async function render(page) {
    clearTimeout(timer)
    const current = ++requestNumber
    const filtersForApi = {}
    for (const [key, select] of Object.entries(filters)) {
      if (select.value) {
        filtersForApi[key + '_id'] = select.value
        params.set(key, select.value)
      } else params.delete(key)
    }
    const q = search.value.trim()
    if (q) params.set('q', q)
    else params.delete('q')
    if (page > 1) params.set('page', page)
    else params.delete('page')
    history.replaceState(null, '', params.size ? '?' + params : location.pathname)
    catalog.setAttribute('aria-busy', 'true')
    showStatus('Cargando álbumes…')
    try {
      const result = await albumSource.listAlbums({
        ...filtersForApi, q: q.toLowerCase() === 'vinilo' ? 'Vinyl' : q || undefined,
        skip: (page - 1) * pageSize, limit: pageSize,
      })
      if (current !== requestNumber) return
      const pages = Math.max(1, Math.ceil(result.total / pageSize))
      if (page > pages) return render(pages)
      items = result.items
      catalog.innerHTML = items.map(album => catalogCard(album, page)).join('')
      pagination.hidden = pages === 1
      pagination.innerHTML = Array.from({ length: pages }, (_, i) => {
        const number = i + 1
        return '<a href="' + escapeHtml(catalogPageUrl(number)) + '" aria-label="Página ' +
          number + '"' + (number === page ? ' aria-current="page"' : '') + '>' + number + '</a>'
      }).join('')
      const newUrl = new URL(editUrl(null, page))
      newUrl.searchParams.set('new', '1')
      document.querySelector('#new-album').href = newUrl.href
      showStatus(items.length ? '' : 'No hay álbumes que coincidan con la búsqueda.')
    } catch {
      if (current !== requestNumber) return
      items = []
      catalog.replaceChildren()
      pagination.hidden = true
      showStatus('No se pudo cargar el catálogo. Comprueba la conexión con el servidor.')
    } finally {
      if (current === requestNumber) catalog.removeAttribute('aria-busy')
    }
  }
  search.oninput = () => {
    clearTimeout(timer)
    timer = setTimeout(() => render(1), 180)
  }
  search.form.onsubmit = event => { event.preventDefault(); render(1) }
  document.querySelector('#clear-filters').onclick = () => {
    search.value = ''
    Object.values(filters).forEach(select => { select.value = '' })
    render(1)
  }
  catalog.onclick = event => {
    const id = event.target.closest('[data-delete]')?.dataset.delete
    const album = items.find(item => item.id === id)
    if (album) confirmAlbumDelete(album, async () => {
      await render(Number(params.get('page')) || 1)
      if (!document.querySelector('#status').textContent) showStatus('Álbum eliminado.')
      const nextAction = catalog.querySelector('a') || search
      nextAction.focus()
    })
  }
  const page = Number(params.get('page'))
  await render(page > 0 && Number.isSafeInteger(page * pageSize) ? page : 1)
}
