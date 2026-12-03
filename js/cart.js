import { albumSource, isDemo } from './album-source.js'
import { getFormatPrice } from './prices.js'

// The API owns album data. Each browser keeps its own cart, separately from the demo.
async function changeCart(change) {
  const { changeState } = await import('./demo-storage.js')
  return changeState(state => {
    state.apiCart ??= []
    change(state.apiCart)
  })
}

export async function addCartItem(albumId, formatIndex) {
  if (isDemo) return albumSource.addCartItem(albumId, formatIndex)
  const album = await albumSource.getAlbum(albumId)
  if (getFormatPrice(album?.prices, formatIndex) === null) throw new Error('Format unavailable.')
  return changeCart(cart => {
    const item = cart.find(row => row.albumId === albumId && row.formatIndex === formatIndex)
    if (item) item.quantity += 1
    else cart.push({ albumId, formatIndex, quantity: 1 })
  })
}

export async function removeCartItem(albumId, formatIndex) {
  if (isDemo) return albumSource.removeCartItem(albumId, formatIndex)
  return changeCart(cart => {
    const index = cart.findIndex(row => row.albumId === albumId && row.formatIndex === formatIndex)
    if (index >= 0) cart.splice(index, 1)
  })
}

export async function forgetAlbum(albumId) {
  if (isDemo) return
  await changeCart(cart => {
    for (let i = cart.length - 1; i >= 0; i--) {
      if (cart[i].albumId === albumId) cart.splice(i, 1)
    }
  })
}

export async function getCartItems() {
  let rows
  if (isDemo) {
    rows = await albumSource.getCart()
  } else {
    const { getState, refreshState } = await import('./demo-storage.js')
    await refreshState()
    rows = getState().apiCart || []
  }
  const ids = [...new Set(rows.map(row => row.albumId))]
  const albums = new Map(await Promise.all(ids.map(async id => [id, await albumSource.getAlbum(id)])))
  return rows.map(row => ({ ...row, album: albums.get(row.albumId) }))
    .filter(row => getFormatPrice(row.album?.prices, row.formatIndex) !== null)
}
