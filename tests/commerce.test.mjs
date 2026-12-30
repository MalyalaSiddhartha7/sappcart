import test from 'node:test'
import assert from 'node:assert/strict'
import cartReducer, { addToCart, applyCoupon, clearCart, decreaseQuantity, increaseQuantity, removeFromCart } from '../src/features/cart/model/cartSlice.ts'
import { calculateCartTotals, formatPaise, productUnitPricePaise } from '../src/features/cart/model/cartCalculations.ts'
import { loadCart, loadWishlist, saveCart, saveWishlist, CART_STORAGE_KEY, WISHLIST_STORAGE_KEY } from '../src/features/cart/model/persistence.ts'
import wishlistReducer, { addToWishlist, clearWishlist, removeFromWishlist } from '../src/features/wishlist/model/wishlistSlice.ts'

const product = (overrides = {}) => ({
  id: 7, title: 'Everyday vase', description: 'A useful thing.', category: 'home-decoration', price: 10.25,
  discountPercentage: 0, rating: 4.5, stock: 5, thumbnail: '/vase.jpg', images: ['/vase.jpg'], ...overrides,
})

test('cart supports add, bounded quantity changes, remove and clear', () => {
  let state = cartReducer(undefined, addToCart({ productId: 7, stock: 2 }))
  state = cartReducer(state, addToCart({ productId: 7, stock: 2 }))
  state = cartReducer(state, addToCart({ productId: 7, stock: 2 }))
  assert.deepEqual(state.items, [{ productId: 7, quantity: 2 }])
  state = cartReducer(state, increaseQuantity({ productId: 7, stock: 1 }))
  assert.equal(state.items[0].quantity, 1)
  state = cartReducer(state, decreaseQuantity(7))
  assert.deepEqual(state.items, [])
  state = cartReducer(state, addToCart({ productId: 7, stock: 4 }))
  state = cartReducer(state, removeFromCart(7))
  assert.deepEqual(state.items, [])
  state = cartReducer(state, addToCart({ productId: 7, stock: 4 }))
  state = cartReducer(state, applyCoupon('demo10'))
  state = cartReducer(state, clearCart())
  assert.deepEqual(state, { items: [], couponCode: null })
})

test('wishlist adds once, removes and clears saved product ids', () => {
  let state = wishlistReducer(undefined, addToWishlist(7))
  state = wishlistReducer(state, addToWishlist(7))
  state = wishlistReducer(state, addToWishlist(8))
  assert.deepEqual(state.productIds, [7, 8])
  state = wishlistReducer(state, removeFromWishlist(7))
  assert.deepEqual(state.productIds, [8])
  state = wishlistReducer(state, clearWishlist())
  assert.deepEqual(state.productIds, [])
})

test('money uses integer paise for product discounts, coupon and delivery', () => {
  const discounted = product({ price: 1000, discountPercentage: 10, stock: 4 })
  assert.equal(productUnitPricePaise(discounted), 90_000)
  const totals = calculateCartTotals([{ productId: 7, quantity: 2 }], [discounted], 'DEMO10')
  assert.deepEqual(totals, { subtotalPaise: 180_000, couponDiscountPaise: 18_000, deliveryPaise: 0, totalPaise: 162_000, qualifiesForFreeDelivery: true })
  assert.equal(formatPaise(10_025), '₹100.25')
})

test('delivery costs 49 rupees below the discounted free delivery threshold', () => {
  const item = product({ price: 1100, discountPercentage: 10, stock: 3 })
  const totals = calculateCartTotals([{ productId: 7, quantity: 1 }], [item], null)
  assert.equal(totals.subtotalPaise, 99_000)
  assert.equal(totals.deliveryPaise, 4_900)
  assert.equal(totals.totalPaise, 103_900)
})

test('calculation caps stale persisted quantity to current product stock', () => {
  const totals = calculateCartTotals([{ productId: 7, quantity: 90 }], [product({ stock: 2 })], null)
  assert.equal(totals.subtotalPaise, 2_050)
})

test('cart and wishlist persist and restore only normalized ids and quantities', () => {
  const data = new Map()
  const storage = { getItem: (key) => data.get(key) ?? null, setItem: (key, value) => data.set(key, value) }
  const cart = { items: [{ productId: 7, quantity: 3 }], couponCode: 'DEMO10' }
  const wishlist = { productIds: [7, 9] }
  saveCart(cart, storage)
  saveWishlist(wishlist, storage)
  assert.deepEqual(loadCart(storage), cart)
  assert.deepEqual(loadWishlist(storage), wishlist)
  assert.equal(JSON.parse(data.get(CART_STORAGE_KEY)).subtotalPaise, undefined)
  assert.deepEqual(JSON.parse(data.get(WISHLIST_STORAGE_KEY)), wishlist)
})

test('persistence safely drops malformed state and duplicate wishlist ids', () => {
  const data = new Map([
    [CART_STORAGE_KEY, JSON.stringify({ items: [{ productId: 7, quantity: -2 }, { productId: 8, quantity: 2.5 }, { productId: 9, quantity: 2 }, { productId: 9, quantity: 3 }], couponCode: 'unknown' })],
    [WISHLIST_STORAGE_KEY, JSON.stringify({ productIds: [2, 2, -1, 'bad', 4] })],
  ])
  const storage = { getItem: (key) => data.get(key) ?? null, setItem: () => {} }
  assert.deepEqual(loadCart(storage), { items: [{ productId: 9, quantity: 5 }], couponCode: null })
  assert.deepEqual(loadWishlist(storage), { productIds: [2, 4] })
})
