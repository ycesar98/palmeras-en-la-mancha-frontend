export const formats = ['Vinyl', 'CD', 'Digital']

// Prices are stored in cents, in the same order as formats.
export function getFormatPrice(prices, index) {
  if (!Number.isInteger(index) || index < 0 || index >= formats.length) return null
  const cents = prices?.[index]
  return Number.isSafeInteger(cents) && cents >= 0 ? cents : null
}

export function cheapestFormatIndex(prices) {
  let cheapestIndex = -1
  let lowestPrice = Infinity

  for (const index of formats.keys()) {
    const cents = getFormatPrice(prices, index)
    if (cents !== null && cents < lowestPrice) {
      lowestPrice = cents
      cheapestIndex = index
    }
  }

  return cheapestIndex
}

export const formatLabels = { Vinyl: 'Vinilo', CD: 'CD', Digital: 'Digital' }
