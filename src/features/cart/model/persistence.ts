import type { CartState } from './cartSlice.ts'
import type { WishlistState } from '../../wishlist/model/wishlistSlice.ts'

export interface StorageLike { getItem(key: string): string | null; setItem(key: string, value: string): void }
export const CART_STORAGE_KEY = 'sappcart.cart.v1'
export const WISHLIST_STORAGE_KEY = 'sappcart.wishlist.v1'

function browserStorage(): StorageLike | undefined {
  try { return typeof localStorage === 'undefined' ? undefined : localStorage } catch { return undefined }
}

export function loadCart(storage = browserStorage()): CartState {
  if (!storage) return { items: [], couponCode: null }
  try {
    const parsed: unknown = JSON.parse(storage.getItem(CART_STORAGE_KEY) ?? 'null')
    if (!parsed || typeof parsed !== 'object') return { items: [], couponCode: null }
    const data = parsed as { items?: unknown; couponCode?: unknown }
    const normalizedItems = Array.isArray(data.items) ? data.items.flatMap((item): CartState['items'] => {
      if (!item || typeof item !== 'object') return []
      const line = item as { productId?: unknown; quantity?: unknown }
      if (!Number.isSafeInteger(line.productId) || !Number.isSafeInteger(line.quantity) || (line.productId as number) <= 0 || (line.quantity as number) <= 0) return []
      return [{ productId: line.productId as number, quantity: Math.min(line.quantity as number, 99) }]
    }) : []
    const quantityByProduct = new Map<number, number>()
    for (const item of normalizedItems) quantityByProduct.set(item.productId, Math.min(99, (quantityByProduct.get(item.productId) ?? 0) + item.quantity))
    const items = [...quantityByProduct].map(([productId, quantity]) => ({ productId, quantity }))
    const couponCode = typeof data.couponCode === 'string' && data.couponCode.trim().toUpperCase() === 'DEMO10' ? 'DEMO10' : null
    return { items, couponCode }
  } catch { return { items: [], couponCode: null } }
}

export function loadWishlist(storage = browserStorage()): WishlistState {
  if (!storage) return { productIds: [] }
  try {
    const parsed: unknown = JSON.parse(storage.getItem(WISHLIST_STORAGE_KEY) ?? 'null')
    if (!parsed || typeof parsed !== 'object' || !Array.isArray((parsed as { productIds?: unknown }).productIds)) return { productIds: [] }
    const productIds = (parsed as { productIds: unknown[] }).productIds.filter((id): id is number => Number.isSafeInteger(id) && (id as number) > 0)
    return { productIds: [...new Set(productIds)] }
  } catch { return { productIds: [] } }
}

export function saveCart(cart: CartState, storage = browserStorage()): void {
  try { storage?.setItem(CART_STORAGE_KEY, JSON.stringify({ items: cart.items, couponCode: cart.couponCode })) } catch { /* Storage may be unavailable or full. */ }
}

export function saveWishlist(wishlist: WishlistState, storage = browserStorage()): void {
  try { storage?.setItem(WISHLIST_STORAGE_KEY, JSON.stringify({ productIds: wishlist.productIds })) } catch { /* Storage may be unavailable or full. */ }
}
