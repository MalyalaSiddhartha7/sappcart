import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

export interface CartLine { productId: number; quantity: number }
export interface CartState { items: CartLine[]; couponCode: string | null }
export interface StockPayload { productId: number; stock: number }

export const initialCartState: CartState = { items: [], couponCode: null }

const cartSlice = createSlice({
  name: 'cart',
  initialState: initialCartState,
  reducers: {
    addToCart(state, action: PayloadAction<StockPayload>) {
      const { productId, stock } = action.payload
      if (stock <= 0) return
      const existing = state.items.find((item) => item.productId === productId)
      if (existing) existing.quantity = Math.min(stock, existing.quantity + 1)
      else state.items.push({ productId, quantity: 1 })
    },
    increaseQuantity(state, action: PayloadAction<StockPayload>) {
      const item = state.items.find((entry) => entry.productId === action.payload.productId)
      if (!item) return
      if (action.payload.stock <= 0) state.items = state.items.filter((entry) => entry.productId !== action.payload.productId)
      else item.quantity = Math.min(action.payload.stock, item.quantity + 1)
    },
    syncItemStock(state, action: PayloadAction<StockPayload>) {
      const item = state.items.find((entry) => entry.productId === action.payload.productId)
      if (!item) return
      if (action.payload.stock <= 0) state.items = state.items.filter((entry) => entry.productId !== action.payload.productId)
      else item.quantity = Math.min(item.quantity, action.payload.stock)
    },
    decreaseQuantity(state, action: PayloadAction<number>) {
      const item = state.items.find((entry) => entry.productId === action.payload)
      if (!item) return
      if (item.quantity <= 1) state.items = state.items.filter((entry) => entry.productId !== action.payload)
      else item.quantity -= 1
    },
    removeFromCart(state, action: PayloadAction<number>) {
      state.items = state.items.filter((entry) => entry.productId !== action.payload)
    },
    clearCart(state) { state.items = []; state.couponCode = null },
    applyCoupon(state, action: PayloadAction<string>) { state.couponCode = action.payload.trim().toUpperCase() },
    removeCoupon(state) { state.couponCode = null },
  },
})

export const { addToCart, increaseQuantity, syncItemStock, decreaseQuantity, removeFromCart, clearCart, applyCoupon, removeCoupon } = cartSlice.actions
export default cartSlice.reducer
