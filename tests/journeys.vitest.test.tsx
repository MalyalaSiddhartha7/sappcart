import { configureStore } from '@reduxjs/toolkit'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Provider } from 'react-redux'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import cartReducer from '../src/features/cart/model/cartSlice'
import checkoutReducer from '../src/features/checkout/model/checkoutSlice'
import ordersReducer from '../src/features/orders/model/ordersSlice'
import wishlistReducer from '../src/features/wishlist/model/wishlistSlice'
import { CartPage } from '../src/features/cart/components/CartPage'
import { CheckoutPage } from '../src/features/checkout/pages/CheckoutPage'
import { ProductsPage } from '../src/features/products/pages/ProductsPage'
import { ProductDetailPage } from '../src/features/products/pages/ProductDetailPage'
import { OrderConfirmationPage } from '../src/features/orders/pages/OrderConfirmationPage'
import { OrdersPage } from '../src/features/orders/pages/OrdersPage'
import { ProductImage } from '../src/shared/components/ProductImage'
import { getProduct, getProducts } from '../src/features/products/api/productsApi'
import { loadOrders, ORDERS_STORAGE_KEY, saveOrders } from '../src/features/orders/model/ordersPersistence'
import { store as applicationStore } from '../src/app/store'
import { addToCart } from '../src/features/cart/model/cartSlice'
import { addToWishlist } from '../src/features/wishlist/model/wishlistSlice'
import { addOrder } from '../src/features/orders/model/ordersSlice'

vi.mock('../src/features/products/api/productsApi', () => ({ getProduct: vi.fn(), getProducts: vi.fn() }))

const sampleProduct = {
  id: 41, title: 'Sage ceramic vase', description: 'A hand-finished vase for everyday flowers.', category: 'home-decoration',
  brand: 'Sapp Studio', price: 1100, discountPercentage: 10, rating: 4.8, stock: 3,
  thumbnail: 'https://images.example/vase.jpg', images: ['https://images.example/vase.jpg', 'https://images.example/vase-side.jpg'],
}

function renderJourney(route: string, preloadedState: Record<string, unknown> = {}) {
  const store = createJourneyStore(preloadedState)
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0, staleTime: 60_000 } } })
  const view = render(<Provider store={store}><QueryClientProvider client={queryClient}><MemoryRouter initialEntries={[route]}><Routes>
    <Route path="/products" element={<ProductsPage />} />
    <Route path="/products/:productId" element={<ProductDetailPage />} />
    <Route path="/cart" element={<CartPage />} />
    <Route path="/checkout" element={<CheckoutPage />} />
    <Route path="/orders" element={<OrdersPage />} />
    <Route path="/orders/:orderId/confirmation" element={<OrderConfirmationPage />} />
  </Routes></MemoryRouter></QueryClientProvider></Provider>)
  return { ...view, store, queryClient }
}

function createJourneyStore(preloadedState: Record<string, unknown> = {}) {
  return configureStore({
    reducer: { cart: cartReducer, checkout: checkoutReducer, orders: ordersReducer, wishlist: wishlistReducer },
    preloadedState: {
      cart: { items: [], couponCode: null },
      checkout: { step: 'delivery', address: { fullName: '', email: '', phone: '', address: '', city: '', state: '', pinCode: '' }, paymentStatus: 'idle', paymentAttempt: 0, checkoutKey: null },
      orders: { orders: [] }, wishlist: { productIds: [] },
      ...preloadedState,
    },
  })
}

beforeEach(() => {
  vi.mocked(getProduct).mockReset().mockResolvedValue(sampleProduct)
  vi.mocked(getProducts).mockReset().mockResolvedValue({ products: [sampleProduct], total: 1, skip: 0, limit: 30 })
  localStorage.clear()
})

describe('SappCart user journeys', () => {
  it('discovers API products and adds a product to the wishlist', async () => {
    const user = userEvent.setup()
    const { store } = renderJourney('/products')
    expect(await screen.findByRole('heading', { name: 'Sage ceramic vase' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Add Sage ceramic vase to wishlist' }))
    expect(store.getState().wishlist.productIds).toEqual([41])
    expect(screen.getByRole('button', { name: 'Remove Sage ceramic vase from wishlist' })).toHaveAttribute('aria-pressed', 'true')
    expect(getProducts).toHaveBeenCalledTimes(1)
  })

  it('reuses fresh catalog data when opening a product detail', async () => {
    const user = userEvent.setup()
    renderJourney('/products')
    await user.click(await screen.findByRole('link', { name: 'Sage ceramic vase' }))
    expect(await screen.findByRole('heading', { name: 'Sage ceramic vase' })).toBeInTheDocument()
    expect(getProducts).toHaveBeenCalledTimes(1)
    expect(getProduct).not.toHaveBeenCalled()
  })

  it('shows a product detail and lets a shopper save it and add it to the cart', async () => {
    const user = userEvent.setup()
    const { store } = renderJourney('/products/41')
    expect(await screen.findByRole('heading', { name: 'Sage ceramic vase' })).toBeInTheDocument()
    expect(screen.getAllByText(/A hand-finished vase for everyday flowers\./)).toHaveLength(2)
    await user.click(screen.getByRole('button', { name: /Add to bag/ }))
    await user.click(screen.getByRole('button', { name: 'Save for later' }))
    expect(store.getState().cart.items).toEqual([{ productId: 41, quantity: 1 }])
    expect(store.getState().wishlist.productIds).toEqual([41])
  })

  it('handles malformed product routes without starting an API request', async () => {
    renderJourney('/products/not-a-number')
    expect(await screen.findByRole('heading', { name: 'That product link isn’t valid.' })).toBeInTheDocument()
    expect(getProduct).not.toHaveBeenCalled()
  })

  it('changes cart quantities within stock and exposes checkout', async () => {
    const user = userEvent.setup()
    const { store } = renderJourney('/cart', { cart: { items: [{ productId: 41, quantity: 1 }], couponCode: 'DEMO10' } })
    const row = await screen.findByRole('article')
    expect(within(row).getByText('Sage ceramic vase')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Increase Sage ceramic vase quantity' }))
    expect(store.getState().cart.items[0].quantity).toBe(2)
    expect(screen.getByRole('link', { name: /Continue to checkout/ })).toHaveAttribute('href', '/checkout')
  })

  it('completes checkout with simulated failure, retry, success and order confirmation', async () => {
    const user = userEvent.setup()
    const { store } = renderJourney('/checkout', { cart: { items: [{ productId: 41, quantity: 1 }], couponCode: 'DEMO10' } })
    expect(await screen.findByRole('heading', { name: 'Where should we send it?' })).toBeInTheDocument()
    await user.type(screen.getByLabelText('Full name'), 'Asha Rao')
    await user.type(screen.getByLabelText('Email address'), 'asha@example.com')
    await user.type(screen.getByLabelText('Mobile number'), '9876543210')
    await user.type(screen.getByLabelText('Address'), '12 Garden Lane')
    await user.type(screen.getByLabelText('City'), 'Pune')
    await user.type(screen.getByLabelText('State'), 'Maharashtra')
    await user.type(screen.getByLabelText('PIN code'), '411001')
    await user.click(screen.getByRole('button', { name: 'Continue to review' }))
    expect(await screen.findByRole('heading', { name: 'Review your order' })).toBeInTheDocument()
    expect(screen.getAllByText('DEMO10 discount')).toHaveLength(2)
    await user.click(screen.getByRole('button', { name: 'Continue to payment' }))
    expect(await screen.findByRole('heading', { name: 'Demo payment' })).toBeInTheDocument()
    expect(screen.queryByLabelText(/card number/i)).not.toBeInTheDocument()
    await user.click(screen.getByRole('radio', { name: /Simulate failure/ }))
    await user.click(screen.getByRole('button', { name: /^Pay ₹/ }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Payment didn’t go through')
    expect(store.getState().cart.items).toHaveLength(1)
    await user.click(screen.getByRole('radio', { name: /Simulate success/ }))
    await user.click(screen.getByRole('button', { name: /Retry demo payment/ }))
    expect(await screen.findByRole('heading', { name: /Your order is/ })).toBeInTheDocument()
    expect(store.getState().cart.items).toEqual([])
    expect(store.getState().orders.orders).toHaveLength(1)
    expect(store.getState().orders.orders[0].shippingAddress.pinCode).toBe('411001')
    expect(screen.getByText(store.getState().orders.orders[0].id)).toBeInTheDocument()
  }, 10_000)

  it('restores persisted orders into order history', async () => {
    const order = {
      id: 'SC-RESTORED-41', checkoutKey: 'restored-checkout', orderDate: '2026-12-30T10:00:00.000Z',
      items: [{ productId: 41, title: sampleProduct.title, thumbnail: sampleProduct.thumbnail, quantity: 1, unitPricePaise: 99_000 }],
      shippingAddress: { fullName: 'Asha Rao', email: 'asha@example.com', phone: '9876543210', address: '12 Garden Lane', city: 'Pune', state: 'Maharashtra', pinCode: '411001' },
      paymentStatus: 'success', status: 'confirmed', subtotalPaise: 99_000, couponDiscountPaise: 0, deliveryPaise: 0, totalPaise: 99_000,
    }
    saveOrders({ orders: [order] })
    const restored = loadOrders()
    renderJourney('/orders', { orders: restored })
    expect(await screen.findByText('SC-RESTORED-41')).toBeInTheDocument()
    expect(screen.getByText((_, element) => element?.textContent === 'Delivering to Asha Rao · Pune')).toBeInTheDocument()
    expect(localStorage.getItem(ORDERS_STORAGE_KEY)).toContain('SC-RESTORED-41')
  })

  it('persists cart, wishlist and orders through the application store middleware', () => {
    applicationStore.dispatch(addToCart({ productId: 41, stock: 3 }))
    applicationStore.dispatch(addToWishlist(41))
    const order = {
      id: 'SC-MIDDLEWARE-41', checkoutKey: 'middleware-checkout', orderDate: '2026-12-30T10:00:00.000Z',
      items: [{ productId: 41, title: sampleProduct.title, thumbnail: sampleProduct.thumbnail, quantity: 1, unitPricePaise: 99_000 }],
      shippingAddress: { fullName: 'Asha Rao', email: 'asha@example.com', phone: '9876543210', address: '12 Garden Lane', city: 'Pune', state: 'Maharashtra', pinCode: '411001' },
      paymentStatus: 'success', status: 'confirmed', subtotalPaise: 99_000, couponDiscountPaise: 0, deliveryPaise: 0, totalPaise: 99_000,
    } as const
    applicationStore.dispatch(addOrder(order))
    expect(localStorage.getItem('sappcart.cart.v1')).toContain('"productId":41')
    expect(localStorage.getItem('sappcart.wishlist.v1')).toContain('41')
    expect(loadOrders().orders.some((entry) => entry.id === order.id)).toBe(true)
  })

  it('retries a catalog API error without losing the empty/error states', async () => {
    const user = userEvent.setup()
    vi.mocked(getProducts).mockRejectedValueOnce(new Error('offline')).mockResolvedValueOnce({ products: [sampleProduct], total: 1, skip: 0, limit: 30 })
    renderJourney('/products')
    expect(await screen.findByRole('heading', { name: 'We couldn’t load the collection' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /Try again/ }))
    expect(await screen.findByRole('heading', { name: 'Sage ceramic vase' })).toBeInTheDocument()
  })

  it('uses an accessible product image fallback after a failed image request', () => {
    render(<ProductImage src="https://images.example/missing.jpg" alt="Sage ceramic vase" />)
    const image = screen.getByRole('img', { name: 'Sage ceramic vase' })
    fireEvent.error(image)
    expect(image).toHaveAttribute('src', '/product-placeholder.svg')
  })
})
