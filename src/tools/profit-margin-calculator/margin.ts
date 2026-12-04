export interface MarginResult {
  profit: number
  margin: number
  markup: number
}

/** Margen sobre precio de venta y markup sobre coste. */
export function fromCostAndPrice(cost: number, price: number): MarginResult {
  const profit = price - cost
  return {
    profit,
    margin: price ? (profit / price) * 100 : NaN,
    markup: cost ? (profit / cost) * 100 : NaN,
  }
}

/** Precio necesario para obtener un margen sobre venta (no confundir con el markup). */
export function priceForMargin(cost: number, marginPct: number): number {
  if (marginPct >= 100) return NaN
  return cost / (1 - marginPct / 100)
}

export function priceForMarkup(cost: number, markupPct: number): number {
  return cost * (1 + markupPct / 100)
}
