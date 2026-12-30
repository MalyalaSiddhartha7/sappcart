import { ArrowRight, Minus, Plus, ShoppingBag, Tag, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { useAppDispatch, useAppSelector } from '../../../app/hooks'
import { selectCartItems } from '../../../app/store'
import { useProductsByIds } from '../../products/hooks/useProductsByIds'
import { applyCoupon, clearCart, decreaseQuantity, increaseQuantity, removeFromCart, removeCoupon, syncItemStock } from '../model/cartSlice'
import { calculateCartTotals, COUPON_CODE, formatPaise, productUnitPricePaise } from '../model/cartCalculations'
import { ProductImage } from '../../../shared/components/ProductImage'

export function CartPage() {
  const dispatch = useAppDispatch()
  const items = useAppSelector(selectCartItems)
  const couponCode = useAppSelector((state) => state.cart.couponCode)
  const [couponInput, setCouponInput] = useState('')
  const [couponError, setCouponError] = useState('')
  const queries = useProductsByIds(items.map((item) => item.productId))
  const products = queries.flatMap((query) => query.data ? [query.data] : [])
  const productById = new Map(products.map((product) => [product.id, product]))
  const totals = calculateCartTotals(items, products, couponCode)
  const isLoading = queries.some((query) => query.isLoading)
  const hasError = queries.some((query) => query.isError)
  useEffect(() => {
    for (const product of products) dispatch(syncItemStock({ productId: product.id, stock: product.stock }))
  }, [dispatch, products])

  function submitCoupon(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (couponInput.trim().toUpperCase() !== COUPON_CODE) { setCouponError('That code didn’t work. Try DEMO10.'); return }
    dispatch(applyCoupon(COUPON_CODE))
    setCouponError('')
  }

  return <main className="commerce-page cart-page"><Link className="back-link" to="/products"><ArrowRight className="back-arrow" size={15} /> Continue shopping</Link><div className="commerce-heading"><div><p className="eyebrow">YOUR LITTLE FINDS</p><h1>Your bag <span>({items.reduce((sum, item) => sum + item.quantity, 0)})</span></h1></div>{items.length > 0 && <button className="subtle-button" onClick={() => dispatch(clearCart())} type="button">Clear bag</button>}</div>
    {items.length === 0 ? <div className="commerce-empty"><span><ShoppingBag /></span><h2>Your bag is taking a little break.</h2><p>Find something lovely to bring home.</p><Link className="button button-dark" to="/products">Explore the shop <ArrowRight size={16} /></Link></div> : <div className="cart-layout"><section className="cart-lines" aria-label="Cart items">{isLoading && <p className="inline-status">Loading your items…</p>}{hasError && <p className="inline-status error-text">Some product details could not be loaded. Refresh to try again.</p>}{items.map((item) => {
      const product = productById.get(item.productId)
      if (!product) return null
      const atStockLimit = item.quantity >= product.stock
      return <article className="cart-line" key={item.productId}><Link to={`/products/${product.id}`} className="cart-line-image"><ProductImage src={product.thumbnail} alt={product.title} loading="lazy" decoding="async" /></Link><div className="cart-line-detail"><Link className="cart-line-title" to={`/products/${product.id}`}>{product.title}</Link><span>{product.brand ?? product.category}</span><span className="cart-line-price">{formatPaise(productUnitPricePaise(product))}{product.discountPercentage > 0 && <del>{formatPaise(Math.round(product.price * 100))}</del>}</span><div className="quantity-control"><button type="button" aria-label={`Decrease ${product.title} quantity`} onClick={() => dispatch(decreaseQuantity(product.id))}><Minus size={13} /></button><span>{item.quantity}</span><button type="button" aria-label={`Increase ${product.title} quantity`} disabled={atStockLimit} onClick={() => dispatch(increaseQuantity({ productId: product.id, stock: product.stock }))}><Plus size={13} /></button></div>{atStockLimit && <small className="stock-hint">Maximum available quantity</small>}</div><div className="cart-line-end"><strong>{formatPaise(productUnitPricePaise(product) * item.quantity)}</strong><button className="remove-button" type="button" aria-label={`Remove ${product.title}`} onClick={() => dispatch(removeFromCart(product.id))}><Trash2 size={16} /></button></div></article>
    })}</section><aside className="order-summary"><h2>Order summary</h2><div className="summary-row"><span>Subtotal</span><strong>{formatPaise(totals.subtotalPaise)}</strong></div>{totals.couponDiscountPaise > 0 && <div className="summary-row discount-row"><span>DEMO10 discount</span><strong>−{formatPaise(totals.couponDiscountPaise)}</strong></div>}<div className="summary-row"><span>Delivery</span><strong>{totals.deliveryPaise ? formatPaise(totals.deliveryPaise) : 'Free'}</strong></div><p className="delivery-note">{totals.qualifiesForFreeDelivery ? 'Your order qualifies for free delivery.' : `Free delivery on ₹999+ after discounts. Add ${formatPaise(Math.max(0, 99_900 - (totals.subtotalPaise - totals.couponDiscountPaise)))} more.`}</p><form className="coupon-form" onSubmit={submitCoupon}><label htmlFor="coupon-code"><Tag size={15} /> Coupon code</label><div><input id="coupon-code" value={couponInput} onChange={(event) => setCouponInput(event.target.value)} placeholder="Enter code" disabled={couponCode === COUPON_CODE} /><button type="submit" disabled={couponCode === COUPON_CODE}>Apply</button></div>{couponError && <small className="error-text" role="alert">{couponError}</small>}{couponCode === COUPON_CODE && <small className="coupon-success">DEMO10 applied · <button type="button" onClick={() => dispatch(removeCoupon())}>Remove</button></small>}</form><div className="summary-total"><span>Total</span><strong>{formatPaise(totals.totalPaise)}</strong></div><p className="cart-note">Shipping and savings are calculated from current product details.</p><Link className="button button-dark cart-checkout-link" to="/checkout">Continue to checkout <ArrowRight size={16} /></Link></aside></div>}
  </main>
}
