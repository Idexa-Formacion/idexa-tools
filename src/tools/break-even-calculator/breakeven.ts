export interface BreakEven {
  units: number
  revenue: number
  contribution: number
  contributionRatio: number
}

export function breakEven(fixed: number, price: number, variable: number): BreakEven {
  const contribution = price - variable
  if (contribution <= 0)
    return {
      units: Infinity,
      revenue: Infinity,
      contribution,
      contributionRatio: price ? contribution / price : NaN,
    }
  const units = fixed / contribution
  return { units, revenue: units * price, contribution, contributionRatio: contribution / price }
}

export function profitAt(units: number, fixed: number, price: number, variable: number): number {
  return units * (price - variable) - fixed
}
