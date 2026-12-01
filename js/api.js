export const formats = ['Vinyl', 'CD', 'Digital']

const storageKey = 'palmeras-catalog-demo'
const sampleAlbums = [
  {
    id: 'sunroom',
    title: 'The Sunroom',
    artist: 'Iris & the Hour',
    genre: 'Indie',
    year: 2024,
    artwork: 'sunroom',
    prices: [2600, 1300, 900],
    tracks: ['Open Curtains', 'Half Past Gold', 'The Sunroom'],
  },
  {
    id: 'orchard',
    title: 'Orchard Static',
    artist: 'Thistle Radio',
    genre: 'Indie',
    year: 2022,
    artwork: 'orchard',
    prices: [2400, null, 800],
    tracks: ['Orchard Static', 'Low Branches', 'Woodsmoke'],
  },
  {
    id: 'atlas',
    title: 'After Hours Atlas',
    artist: 'Milo Traverse',
    genre: 'Jazz',
    year: 2023,
    artwork: 'atlas',
    prices: [2800, 1400, 1000],
    tracks: ['Blue Coordinates', 'Night Bus', 'Daybreak Map'],
  },
]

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