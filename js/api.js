import { sampleAlbums } from './album-data.js'

export const formats = ['Vinyl', 'CD', 'Digital']

const storageKey = 'palmeras-catalog-demo-v2'

let state = { albums: sampleAlbums, cart: [] }

try {
  const saved = JSON.parse(localStorage.getItem(storageKey))
  if (Array.isArray(saved?.albums) && Array.isArray(saved?.cart)) {
    state = saved
  }
} catch {
  // Start with the sample catalog if saved data cannot be read.
}

function save(nextState) {
  localStorage.setItem(storageKey, JSON.stringify(nextState))
  state = nextState
}

export function getAlbums() {
  return state.albums
}

export function getAlbum(id) {
  return state.albums.find(album => album.id === id)
}

export function getCart() {
  return state.cart
}

export function updateAlbum(id, changes) {
  if (!getAlbum(id)) throw new Error('Album unavailable.')

  save({
    ...state,
    albums: state.albums.map(album =>
      album.id === id ? { ...album, ...changes } : album
    ),
  })
}

export function deleteAlbum(id) {
  if (!getAlbum(id)) throw new Error('Album unavailable.')

  save({
    albums: state.albums.filter(album => album.id !== id),
    cart: state.cart.filter(item => item.albumId !== id),
  })
}

export function addCartItem(albumId, formatIndex) {
  const album = getAlbum(albumId)
  if (album?.prices[formatIndex] == null) {
    throw new Error('Choose an available format.')
  }

  const matches = item =>
    item.albumId === albumId && item.formatIndex === formatIndex

  const cart = state.cart.some(matches)
    ? state.cart.map(item =>
        matches(item) ? { ...item, quantity: item.quantity + 1 } : item
      )
    : [...state.cart, { albumId, formatIndex, quantity: 1 }]

  save({ ...state, cart })
}