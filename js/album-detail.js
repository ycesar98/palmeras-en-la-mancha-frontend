import { albumSource, recommendationsFor } from './album-source.js'
import { addCartItem } from './cart.js'
import { cheapestFormatIndex, formatLabels, formats, getFormatPrice } from './prices.js'
import { albumCard, catalogPageUrl, editUrl, formatPrice, showStatus } from './ui.js'

const params = new URLSearchParams(location.search)
const page = params.get('page')
document.querySelector('#back-to-catalog').href = catalogPageUrl(page)

showStatus('Cargando álbum…')
try {
  const album = await albumSource.getAlbum(params.get('id'))
  showStatus(album ? '' : 'Álbum no disponible.')
  if (album) renderAlbum(album)
} catch {
  showStatus('No se pudo cargar el álbum. Comprueba la conexión con el servidor.')
}

function renderAlbum(album) {
  document.querySelector('#album-title').textContent = album.title
  document.querySelector('#album-artist').textContent = album.artist
  document.querySelector('#album-meta').textContent = [album.genre, album.year].filter(Boolean).join(' · ')
  const editLink = document.querySelector('#edit-album')
  editLink.href = editUrl(album.id, page)

  if (album.cover_url) {
    const cover = document.querySelector('#album-cover')
    cover.src = album.cover_url
    cover.hidden = false
  }

  showFormatPrices(album)
  showRecommendations(album, page)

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

  if (['created', 'saved'].includes(params.get('notice'))) {
    showStatus(params.get('notice') === 'created' ? 'Álbum creado.' : 'Cambios guardados.')
    params.delete('notice')
    history.replaceState(null, '', `?${params}`)
  }
}

async function showRecommendations(album, page) {
  const grid = document.querySelector('#recommended-albums')
  document.querySelector('#recommendations').hidden = false
  let recommendations
  try {
    recommendations = await recommendationsFor(album)
  } catch {
    grid.textContent = 'No se pudieron cargar las recomendaciones.'
    return
  }
  if (recommendations.length) {
    grid.innerHTML = recommendations.map(other => albumCard(other, page)).join('')
  } else {
    grid.textContent = 'Todavía no hay otros álbumes de este género.'
  }
}

function showFormatPrices({ id, prices }) {
  const selector = document.querySelector('#album-formats')
  const price = document.querySelector('#album-price')
  const cheapestIndex = cheapestFormatIndex(prices)
  const addButton = document.querySelector('#add-to-cart')
  const feedback = document.querySelector('#cart-feedback')
  addButton.disabled = cheapestIndex === -1
  addButton.onclick = async () => {
    const selected = selector.querySelector('input:checked')
    try {
      await addCartItem(id, formats.indexOf(selected?.value))
      feedback.textContent = 'Añadido al carrito.'
    } catch {
      feedback.textContent = 'No se pudo añadir al carrito.'
    }
  }
  price.textContent = cheapestIndex === -1
    ? 'Formatos no disponibles.'
    : formatPrice(prices[cheapestIndex])

  for (const option of selector.querySelectorAll('input')) {
    const index = formats.indexOf(option.value)
    const cents = getFormatPrice(prices, index)
    option.disabled = cents === null
    if (option.disabled) continue

    option.checked = index === cheapestIndex
    option.addEventListener('change', () => {
      feedback.textContent = ''
      price.textContent = formatPrice(cents)
    })
  }
}
