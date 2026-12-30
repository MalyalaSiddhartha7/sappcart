import type { CartLine } from './cartSlice.ts'
import type { Product } from '../../products/types.ts'
import { discountedUnitPricePaise } from '../../../shared/lib/money.ts'
export { formatPaise } from '../../../shared/lib/money.ts'

export interface CartTotals { subtotalPaise: number; couponDiscountPaise: number; deliveryPaise: number; totalPaise: number; qualifiesForFreeDelivery: boolean }
export const COUPON_CODE = 'DEMO10'
export const FREE_DELIVERY_THRESHOLD_PAISE = 99_900
export const DELIVERY_FEE_PAISE = 4_900

export function productUnitPricePaise(product: Product): number {
  return discountedUnitPricePaise(product.price, product.discountPercentage)
}

export function calculateCartTotals(items: CartLine[], products: Product[], couponCode: string | null): CartTotals {
  const productById = new Map(products.map((product) => [product.id, product]))
  const subtotalPaise = items.reduce((sum, item) => {
    const product = productById.get(item.productId)
    if (!product) return sum
    const quantity = Math.min(Math.max(0, Math.floor(item.quantity)), Math.max(0, product.stock))
    return sum + productUnitPricePaise(product) * quantity
  }, 0)
  const couponDiscountPaise = couponCode?.toUpperCase() === COUPON_CODE ? Math.round(subtotalPaise * 0.1) : 0
  const discountedSubtotalPaise = subtotalPaise - couponDiscountPaise
  const qualifiesForFreeDelivery = discountedSubtotalPaise >= FREE_DELIVERY_THRESHOLD_PAISE
  const deliveryPaise = subtotalPaise === 0 || qualifiesForFreeDelivery ? 0 : DELIVERY_FEE_PAISE
  return { subtotalPaise, couponDiscountPaise, deliveryPaise, totalPaise: discountedSubtotalPaise + deliveryPaise, qualifiesForFreeDelivery }
}

