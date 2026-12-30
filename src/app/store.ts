import { configureStore, type Middleware } from '@reduxjs/toolkit'
import checkoutReducer from '../features/checkout/model/checkoutSlice'
import cartReducer from '../features/cart/model/cartSlice'
import { loadCart, loadWishlist, saveCart, saveWishlist } from '../features/cart/model/persistence'
import ordersReducer from '../features/orders/model/ordersSlice'
import { loadOrders, saveOrders } from '../features/orders/model/ordersPersistence'
import uiReducer from '../features/ui/uiSlice'
import wishlistReducer from '../features/wishlist/model/wishlistSlice'

const persistenceMiddleware: Middleware = (api) => (next) => (action) => {
  const result = next(action)
  if (typeof action === 'object' && action !== null && 'type' in action && typeof action.type === 'string') {
    const state = api.getState() as RootState
    if (action.type.startsWith('cart/')) saveCart(state.cart)
    if (action.type.startsWith('wishlist/')) saveWishlist(state.wishlist)
    if (action.type.startsWith('orders/')) saveOrders(state.orders)
  }
  return result
}

export const store = configureStore({
  reducer: { ui: uiReducer, cart: cartReducer, wishlist: wishlistReducer, checkout: checkoutReducer, orders: ordersReducer },
  preloadedState: { cart: loadCart(), wishlist: loadWishlist(), orders: loadOrders() },
  middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(persistenceMiddleware),
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch

export const selectCartItems = (state: RootState) => state.cart.items
export const selectCartItemCount = (state: RootState) => state.cart.items.reduce((sum, item) => sum + item.quantity, 0)
export const selectWishlistProductIds = (state: RootState) => state.wishlist.productIds
