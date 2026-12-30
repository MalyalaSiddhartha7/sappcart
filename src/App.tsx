import { lazy, Suspense } from 'react'
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom'
import { AppProviders } from './app/providers'
import { Footer } from './shared/components/Footer'
import { Header } from './shared/components/Header'

const HomePage = lazy(() => import('./features/home/pages/HomePage').then((module) => ({ default: module.HomePage })))
const ProductsPage = lazy(() => import('./features/products/pages/ProductsPage').then((module) => ({ default: module.ProductsPage })))
const ProductDetailPage = lazy(() => import('./features/products/pages/ProductDetailPage').then((module) => ({ default: module.ProductDetailPage })))
const CartPage = lazy(() => import('./features/cart/components/CartPage').then((module) => ({ default: module.CartPage })))
const WishlistPage = lazy(() => import('./features/wishlist/pages/WishlistPage').then((module) => ({ default: module.WishlistPage })))
const CheckoutPage = lazy(() => import('./features/checkout/pages/CheckoutPage').then((module) => ({ default: module.CheckoutPage })))
const OrdersPage = lazy(() => import('./features/orders/pages/OrdersPage').then((module) => ({ default: module.OrdersPage })))
const OrderConfirmationPage = lazy(() => import('./features/orders/pages/OrderConfirmationPage').then((module) => ({ default: module.OrderConfirmationPage })))

function NotFound() {
  return <main className="not-found"><p className="eyebrow">A LITTLE DETOUR</p><h1>Nothing here<br /><em>just yet.</em></h1><Link className="button button-dark" to="/">Back to the good stuff</Link></main>
}

function App() {
  return <AppProviders><BrowserRouter><div className="app-shell"><a className="skip-link" href="#main-content">Skip to content</a><Header /><Suspense fallback={<main className="commerce-page" role="status">Preparing your SappCart page…</main>}><div id="main-content" tabIndex={-1}><Routes><Route path="/" element={<HomePage />} /><Route path="/products" element={<ProductsPage />} /><Route path="/products/:productId" element={<ProductDetailPage />} /><Route path="/cart" element={<CartPage />} /><Route path="/wishlist" element={<WishlistPage />} /><Route path="/checkout" element={<CheckoutPage />} /><Route path="/orders" element={<OrdersPage />} /><Route path="/orders/:orderId/confirmation" element={<OrderConfirmationPage />} /><Route path="*" element={<NotFound />} /></Routes></div></Suspense><Footer /></div></BrowserRouter></AppProviders>
}

export default App
