import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

export interface WishlistState { productIds: number[] }
export const initialWishlistState: WishlistState = { productIds: [] }

const wishlistSlice = createSlice({
  name: 'wishlist',
  initialState: initialWishlistState,
  reducers: {
    addToWishlist(state, action: PayloadAction<number>) {
      if (!state.productIds.includes(action.payload)) state.productIds.push(action.payload)
    },
    removeFromWishlist(state, action: PayloadAction<number>) {
      state.productIds = state.productIds.filter((productId) => productId !== action.payload)
    },
    clearWishlist(state) { state.productIds = [] },
  },
})

export const { addToWishlist, removeFromWishlist, clearWishlist } = wishlistSlice.actions
export default wishlistSlice.reducer
