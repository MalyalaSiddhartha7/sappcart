import type { OrderRecord, OrdersState } from './ordersSlice.ts'

export const ORDERS_STORAGE_KEY = 'sappcart.orders.v1'
interface StorageLike { getItem(key: string): string | null; setItem(key: string, value: string): void }

function browserStorage(): StorageLike | undefined {
  try { return typeof localStorage === 'undefined' ? undefined : localStorage } catch { return undefined }
}

function isOrderRecord(value: unknown): value is OrderRecord {
  if (!value || typeof value !== 'object') return false
  const order = value as Partial<OrderRecord>
  const address = order.shippingAddress
  const validAddress = !!address && typeof address === 'object'
    && ['fullName', 'email', 'phone', 'address', 'city', 'state', 'pinCode'].every((field) => typeof (address as unknown as Record<string, unknown>)[field] === 'string')
  const validItems = Array.isArray(order.items) && order.items.every((item) => !!item && Number.isSafeInteger(item.productId) && item.productId > 0
    && typeof item.title === 'string' && typeof item.thumbnail === 'string' && Number.isSafeInteger(item.quantity) && item.quantity > 0
    && Number.isSafeInteger(item.unitPricePaise) && item.unitPricePaise >= 0)
  const validTotals = [order.subtotalPaise, order.couponDiscountPaise, order.deliveryPaise, order.totalPaise].every((amount) => Number.isSafeInteger(amount) && (amount as number) >= 0)
  return typeof order.id === 'string' && typeof order.checkoutKey === 'string' && typeof order.orderDate === 'string'
    && !Number.isNaN(Date.parse(order.orderDate)) && validItems && validAddress && order.paymentStatus === 'success' && order.status === 'confirmed' && validTotals
}

export function loadOrders(storage = browserStorage()): OrdersState {
  if (!storage) return { orders: [] }
  try {
    const parsed: unknown = JSON.parse(storage.getItem(ORDERS_STORAGE_KEY) ?? 'null')
    if (!parsed || typeof parsed !== 'object' || !Array.isArray((parsed as { orders?: unknown }).orders)) return { orders: [] }
    const candidates = (parsed as { orders: unknown[] }).orders.filter(isOrderRecord)
    const seenIds = new Set<string>()
    const seenCheckoutKeys = new Set<string>()
    const orders: OrderRecord[] = []
    for (const order of candidates) {
      if (seenIds.has(order.id) || seenCheckoutKeys.has(order.checkoutKey)) continue
      seenIds.add(order.id)
      seenCheckoutKeys.add(order.checkoutKey)
      orders.push(order)
    }
    return { orders }
  } catch { return { orders: [] } }
}

export function saveOrders(orders: OrdersState, storage = browserStorage()): void {
  try { storage?.setItem(ORDERS_STORAGE_KEY, JSON.stringify({ orders: orders.orders })) } catch { /* Storage may be unavailable or full. */ }
}
