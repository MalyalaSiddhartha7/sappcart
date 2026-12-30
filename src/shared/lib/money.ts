export function discountedUnitPricePaise(price: number, discountPercentage: number): number {
  const basePaise = Math.round(price * 100)
  return Math.round(basePaise * (1 - discountPercentage / 100))
}

export function formatPaise(amountPaise: number): string {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(amountPaise / 100)
}
