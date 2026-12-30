import test from 'node:test'
import assert from 'node:assert/strict'
import { addressSchema } from '../src/features/checkout/model/addressSchema.ts'
import checkoutReducer, { beginPayment, goToCheckoutStep, initialCheckoutState, paymentFailed, paymentSucceeded, saveAddress, startCheckout } from '../src/features/checkout/model/checkoutSlice.ts'
import ordersReducer, { addOrder, createOrderId, initialOrdersState } from '../src/features/orders/model/ordersSlice.ts'
import { loadOrders, ORDERS_STORAGE_KEY, saveOrders } from '../src/features/orders/model/ordersPersistence.ts'

const validAddress = {
  fullName: 'Asha Rao', email: 'asha@example.com', phone: '9876543210', address: '12 Garden Lane',
  city: 'Pune', state: 'Maharashtra', pinCode: '411001',
}

const orderRecord = (overrides = {}) => ({
  id: 'SC-ORDER-001', checkoutKey: 'checkout-session-1', orderDate: '2026-12-30T10:00:00.000Z',
  items: [{ productId: 1, title: 'Vase', thumbnail: '/vase.jpg', quantity: 2, unitPricePaise: 5000 }],
  shippingAddress: validAddress, paymentStatus: 'success', status: 'confirmed', subtotalPaise: 10_000,
  couponDiscountPaise: 0, deliveryPaise: 4_900, totalPaise: 14_900, ...overrides,
})

test('address schema accepts valid details and reports field-level Indian phone and PIN errors', () => {
  assert.equal(addressSchema.safeParse(validAddress).success, true)
  const result = addressSchema.safeParse({ ...validAddress, phone: '12345', pinCode: '012345', email: 'wrong' })
  assert.equal(result.success, false)
  if (!result.success) {
    const fields = new Set(result.error.issues.map((issue) => issue.path[0]))
    assert.equal(fields.has('phone'), true)
    assert.equal(fields.has('pinCode'), true)
    assert.equal(fields.has('email'), true)
  }
})

test('checkout address and step data remain available when navigating between steps', () => {
  let state = checkoutReducer(initialCheckoutState, startCheckout('session-1'))
  state = checkoutReducer(state, saveAddress(validAddress))
  assert.equal(state.step, 'review')
  assert.deepEqual(state.address, validAddress)
  state = checkoutReducer(state, goToCheckoutStep('delivery'))
  state = checkoutReducer(state, goToCheckoutStep('payment'))
  assert.equal(state.step, 'payment')
  assert.deepEqual(state.address, validAddress)
})

test('payment failure preserves checkout and supports retry to success', () => {
  let state = checkoutReducer(initialCheckoutState, startCheckout('retry-session'))
  state = checkoutReducer(state, saveAddress(validAddress))
  state = checkoutReducer(state, beginPayment())
  state = checkoutReducer(state, paymentFailed())
  assert.equal(state.paymentStatus, 'failure')
  assert.deepEqual(state.address, validAddress)
  assert.equal(state.paymentAttempt, 1)
  state = checkoutReducer(state, beginPayment())
  state = checkoutReducer(state, paymentSucceeded())
  assert.equal(state.paymentStatus, 'success')
  assert.equal(state.paymentAttempt, 2)
  assert.deepEqual(state.address, validAddress)
})

test('payment transitions prevent duplicate in-flight starts and ignore completion without pending state', () => {
  let state = checkoutReducer(initialCheckoutState, beginPayment())
  state = checkoutReducer(state, beginPayment())
  assert.equal(state.paymentAttempt, 1)
  state = checkoutReducer(state, paymentSucceeded())
  state = checkoutReducer(state, beginPayment())
  assert.equal(state.paymentAttempt, 1)
  assert.equal(state.paymentStatus, 'success')
})

test('orders generate distinct IDs and ignore duplicate checkout submissions', () => {
  assert.notEqual(createOrderId(), createOrderId())
  const order = orderRecord()
  let state = ordersReducer(initialOrdersState, addOrder(order))
  state = ordersReducer(state, addOrder({ ...order, id: 'SC-DUPLICATE-ID' }))
  state = ordersReducer(state, addOrder({ ...order, checkoutKey: 'other-session' }))
  assert.equal(state.orders.length, 1)
  assert.equal(state.orders[0].id, order.id)
})

test('order history persists and restores complete placed order data', () => {
  const values = new Map()
  const storage = { getItem: (key) => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) }
  const state = { orders: [orderRecord()] }
  saveOrders(state, storage)
  assert.deepEqual(loadOrders(storage), state)
  assert.equal(JSON.parse(values.get(ORDERS_STORAGE_KEY)).orders[0].totalPaise, 14_900)
})

test('order persistence discards malformed records and tolerates corrupt JSON', () => {
  const values = new Map([[ORDERS_STORAGE_KEY, JSON.stringify({ orders: [orderRecord(), { id: 'bad' }] })]])
  const storage = { getItem: (key) => values.get(key) ?? null, setItem: () => {} }
  assert.equal(loadOrders(storage).orders.length, 1)
  values.set(ORDERS_STORAGE_KEY, '{broken')
  assert.deepEqual(loadOrders(storage), { orders: [] })
})
