import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import type { ShippingAddress } from '../../checkout/model/addressSchema.ts'

export interface OrderItem { productId: number; title: string; thumbnail: string; quantity: number; unitPricePaise: number }
export interface OrderRecord {
  id: string
  checkoutKey: string
  orderDate: string
  items: OrderItem[]
  shippingAddress: ShippingAddress
  paymentStatus: 'success'
  status: 'confirmed'
  subtotalPaise: number
  couponDiscountPaise: number
  deliveryPaise: number
  totalPaise: number
}
export interface OrdersState { orders: OrderRecord[] }
export const initialOrdersState: OrdersState = { orders: [] }

const ordersSlice = createSlice({
  name: 'orders',
  initialState: initialOrdersState,
  reducers: {
    addOrder(state, action: PayloadAction<OrderRecord>) {
      if (state.orders.some((order) => order.checkoutKey === action.payload.checkoutKey || order.id === action.payload.id)) return
      state.orders.unshift(action.payload)
    },
  },
})

export function createOrderId(): string {
  const randomId = globalThis.crypto?.randomUUID?.()
  return randomId ? `SC-${randomId.toUpperCase()}` : `SC-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 10).toUpperCase()}`
}

export const { addOrder } = ordersSlice.actions
export default ordersSlice.reducer
