import { changeState, getState, refreshState } from './demo-storage.js'

import { getFormatPrice } from './prices.js'
export { formats, formatLabels, getFormatPrice, cheapestFormatIndex } from './prices.js'

export function getAlbums() {
  return getState().albums
}

export function getAlbum(id) {
  return getAlbums().find(album => album.id === id)
}

export async function getCart() {
  await refreshState()
  return getState().cart
}

export function createAlbum(fields) {
  return changeState(state => {
    const album = { ...fields, id: crypto.randomUUID() }
    state.albums.unshift(album)
    return album
  })
}

export function updateAlbum(id, changes) {
  return changeState(state => {
    const index = state.albums.findIndex(album => album.id === id)
    if (index === -1) throw new Error('Album unavailable.')
    state.albums[index] = { ...state.albums[index], ...changes }
    if (changes.prices) {
      state.cart = state.cart.filter(item =>
        item.albumId !== id || getFormatPrice(changes.prices, item.formatIndex) !== null
      )
    }
  })
}

export function deleteAlbum(id) {
  return changeState(state => {
    const index = state.albums.findIndex(album => album.id === id)
    if (index === -1) throw new Error('Album unavailable.')
    state.albums.splice(index, 1)
    state.cart = state.cart.filter(item => item.albumId !== id)
  })
}

export function addCartItem(albumId, formatIndex) {
  return changeState(state => {
    const album = state.albums.find(album => album.id === albumId)
    if (getFormatPrice(album?.prices, formatIndex) === null) {
      throw new Error('Choose an available format.')
    }
    const item = state.cart.find(item =>
      item.albumId === albumId && item.formatIndex === formatIndex
    )
    if (item) item.quantity += 1
    else state.cart.push({ albumId, formatIndex, quantity: 1 })
  })
}

export function removeCartItem(albumId, formatIndex) {
  return changeState(state => {
    state.cart = state.cart.filter(item =>
      item.albumId !== albumId || item.formatIndex !== formatIndex
    )
  })
}
