import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowLeft, ArrowRight, Check, CreditCard, MapPin, PackageCheck, ShieldCheck } from 'lucide-react'
import { useEffect, useRef, useState, type InputHTMLAttributes } from 'react'
import { useForm } from 'react-hook-form'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '../../../app/hooks'
import { clearCart, syncItemStock } from '../../cart/model/cartSlice'
import { calculateCartTotals, formatPaise, productUnitPricePaise } from '../../cart/model/cartCalculations'
import { selectCartItems } from '../../../app/store'
import { useProductsByIds } from '../../products/hooks/useProductsByIds'
import { addOrder, createOrderId } from '../../orders/model/ordersSlice'
import { addressSchema, type ShippingAddress } from '../model/addressSchema'
import { beginPayment, goToCheckoutStep, paymentFailed, paymentSucceeded, resetCheckout, saveAddress, startCheckout, type CheckoutStep } from '../model/checkoutSlice'
import { OrderTotals } from '../components/OrderTotals'
import { ProductImage } from '../../../shared/components/ProductImage'

const steps: { id: CheckoutStep; title: string; icon: typeof MapPin }[] = [
  { id: 'delivery', title: 'Delivery Address', icon: MapPin },
  { id: 'review', title: 'Order Review', icon: PackageCheck },
  { id: 'payment', title: 'Payment', icon: CreditCard },
]

function uniqueCheckoutKey(): string {
  return globalThis.crypto?.randomUUID?.() ?? `checkout-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}

function Field({ name, label, register, error, type = 'text', placeholder, inputMode }: {
  name: keyof ShippingAddress
  label: string
  register: ReturnType<typeof useForm<ShippingAddress>>['register']
  error?: string
  type?: string
  placeholder?: string
  inputMode?: InputHTMLAttributes<HTMLInputElement>['inputMode']
}) {
  return <div className="checkout-field"><label htmlFor={name}>{label}</label><input id={name} type={type} inputMode={inputMode} autoComplete={name === 'pinCode' ? 'postal-code' : name === 'fullName' ? 'name' : name === 'email' ? 'email' : name === 'phone' ? 'tel' : 'off'} aria-invalid={Boolean(error)} aria-describedby={error ? `${name}-error` : undefined} placeholder={placeholder} {...register(name)} />{error && <span className="field-error" id={`${name}-error`} role="alert">{error}</span>}</div>
}

export function CheckoutPage() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const items = useAppSelector(selectCartItems)
  const checkout = useAppSelector((state) => state.checkout)
  const couponCode = useAppSelector((state) => state.cart.couponCode)
  const productsQuery = useProductsByIds(items.map((item) => item.productId))
  const products = productsQuery.flatMap((query) => query.data ? [query.data] : [])
  const totals = calculateCartTotals(items, products, couponCode)
  const [demoOutcome, setDemoOutcome] = useState<'success' | 'failure'>('success')
  const paymentInFlight = useRef(false)
  const [orderBeingPlaced, setOrderBeingPlaced] = useState(false)
  const form = useForm<ShippingAddress>({ resolver: zodResolver(addressSchema), defaultValues: checkout.address, mode: 'onTouched' })
  const { register, handleSubmit, formState: { errors } } = form
  const isLoading = productsQuery.some((query) => query.isLoading)
  const hasError = productsQuery.some((query) => query.isError)
  const allProductsReady = products.length === items.length && !isLoading && !hasError && items.every((item) => {
    const product = products.find((entry) => entry.id === item.productId)
    return !!product && product.stock > 0 && item.quantity <= product.stock
  })

  useEffect(() => {
    if (!checkout.checkoutKey) dispatch(startCheckout(uniqueCheckoutKey()))
  }, [checkout.checkoutKey, dispatch])

  useEffect(() => {
    for (const product of products) dispatch(syncItemStock({ productId: product.id, stock: product.stock }))
  }, [dispatch, products])

  if (items.length === 0 && !orderBeingPlaced) return <Navigate to="/cart" replace />

  const submitAddress = handleSubmit((address) => dispatch(saveAddress(address)))
  const beginReviewPayment = () => dispatch(goToCheckoutStep('payment'))

  async function submitDemoPayment() {
    if (paymentInFlight.current || !allProductsReady || !checkout.checkoutKey || checkout.paymentStatus === 'pending' || checkout.paymentStatus === 'success') return
    paymentInFlight.current = true
    dispatch(beginPayment())
    await new Promise((resolve) => window.setTimeout(resolve, 700))
    if (demoOutcome === 'failure') { dispatch(paymentFailed()); paymentInFlight.current = false; return }
    dispatch(paymentSucceeded())
    const productById = new Map(products.map((product) => [product.id, product]))
    const orderItems = items.flatMap((item) => {
      const product = productById.get(item.productId)
      return product ? [{ productId: product.id, title: product.title, thumbnail: product.thumbnail, quantity: Math.min(item.quantity, product.stock), unitPricePaise: productUnitPricePaise(product) }] : []
    })
    const order = {
      id: createOrderId(), checkoutKey: checkout.checkoutKey, orderDate: new Date().toISOString(), items: orderItems,
      shippingAddress: checkout.address, paymentStatus: 'success', status: 'confirmed',
      subtotalPaise: totals.subtotalPaise, couponDiscountPaise: totals.couponDiscountPaise,
      deliveryPaise: totals.deliveryPaise, totalPaise: totals.totalPaise,
    } as const
    dispatch(addOrder(order))
    setOrderBeingPlaced(true)
    dispatch(clearCart())
    dispatch(resetCheckout())
    navigate(`/orders/${order.id}/confirmation`, { replace: true })
  }

  const currentIndex = steps.findIndex((step) => step.id === checkout.step)
  const paymentPending = checkout.paymentStatus === 'pending'
  const completedStep = checkout.paymentStatus === 'success'

  return <main className="checkout-page"><Link className="back-link" to="/cart"><ArrowLeft size={15} /> Back to your bag</Link><div className="checkout-title"><p className="eyebrow">A FEW LAST DETAILS</p><h1>Checkout</h1><p>A smooth, simple finish to your SappCart finds.</p></div>
    <nav className="checkout-progress" aria-label="Checkout progress">{steps.map((step, index) => { const Icon = step.icon; const complete = index < currentIndex || completedStep; const active = step.id === checkout.step && !completedStep; return <button className={`progress-step ${active ? 'active' : ''} ${complete ? 'complete' : ''}`} type="button" key={step.id} aria-current={active ? 'step' : undefined} disabled={index > currentIndex || paymentPending || completedStep} onClick={() => dispatch(goToCheckoutStep(step.id))}><span className="progress-icon">{complete ? <Check size={15} /> : <Icon size={15} />}</span><span>{step.title}</span></button> })}</nav>
    <div className="checkout-layout"><section className="checkout-main">
      {checkout.step === 'delivery' && <form className="checkout-card address-card" onSubmit={(event) => void submitAddress(event)} noValidate><div className="checkout-card-heading"><span className="step-kicker">STEP 01</span><h2>Where should we send it?</h2><p>Add your delivery details below.</p></div><div className="address-fields"><Field name="fullName" label="Full name" placeholder="Your name" register={register} error={errors.fullName?.message} /><Field name="email" label="Email address" type="email" placeholder="you@example.com" register={register} error={errors.email?.message} /><Field name="phone" label="Mobile number" type="tel" placeholder="10-digit mobile number" register={register} error={errors.phone?.message} /><Field name="address" label="Address" placeholder="House, street, landmark" register={register} error={errors.address?.message} /><Field name="city" label="City" placeholder="City" register={register} error={errors.city?.message} /><Field name="state" label="State" placeholder="State" register={register} error={errors.state?.message} /><Field name="pinCode" label="PIN code" inputMode="numeric" placeholder="6-digit PIN code" register={register} error={errors.pinCode?.message} /></div><button className="button button-dark checkout-next" type="submit">Continue to review <ArrowRight size={16} /></button></form>}
      {checkout.step === 'review' && <section className="checkout-card"><div className="checkout-card-heading"><span className="step-kicker">STEP 02</span><h2>Review your order</h2><p>Everything look just right?</p></div><div className="review-address"><MapPin size={17} /><div><strong>{checkout.address.fullName}</strong><p>{checkout.address.address}, {checkout.address.city}, {checkout.address.state} {checkout.address.pinCode}</p><p>{checkout.address.phone} · {checkout.address.email}</p></div><button type="button" onClick={() => dispatch(goToCheckoutStep('delivery'))}>Edit</button></div><div className="review-products">{isLoading && <p className="inline-status">Loading current product details…</p>}{hasError && <div className="checkout-error" role="alert">We couldn’t load your product details. Please retry.</div>}{!isLoading && !hasError && !allProductsReady && <div className="checkout-error" role="alert">One or more items are no longer available in the requested quantity. Your bag has been updated to current stock.</div>}{items.map((item) => { const product = products.find((entry) => entry.id === item.productId); return product ? <article className="review-item" key={item.productId}><ProductImage src={product.thumbnail} alt="" loading="lazy" decoding="async" /><div><strong>{product.title}</strong><span>Quantity {item.quantity}</span></div><b>{formatPaise(productUnitPricePaise(product) * item.quantity)}</b></article> : null })}</div><OrderTotals totals={totals} couponCode={couponCode} /><button className="button button-dark checkout-next" type="button" disabled={!allProductsReady} onClick={beginReviewPayment}>Continue to payment <ArrowRight size={16} /></button></section>}
      {checkout.step === 'payment' && <section className="checkout-card payment-card"><div className="checkout-card-heading"><span className="step-kicker">STEP 03</span><h2>Demo payment</h2><p>This is a simulated payment. No payment details are requested or stored.</p></div><div className="demo-banner"><ShieldCheck size={19} /><p>Safe demo environment <span>Choose an outcome below to test the checkout flow.</span></p></div><fieldset className="payment-outcomes" disabled={paymentPending || completedStep}><legend>Demo payment result</legend><label className={demoOutcome === 'success' ? 'selected' : ''}><input type="radio" name="demo-payment" value="success" checked={demoOutcome === 'success'} onChange={() => setDemoOutcome('success')} /><span><Check size={15} /></span><b>Simulate success</b><small>Place a confirmed demo order</small></label><label className={demoOutcome === 'failure' ? 'selected failure-choice' : ''}><input type="radio" name="demo-payment" value="failure" checked={demoOutcome === 'failure'} onChange={() => setDemoOutcome('failure')} /><span>!</span><b>Simulate failure</b><small>Keep your bag and retry payment</small></label></fieldset>{paymentPending && <div className="payment-state pending" role="status"><span className="payment-spinner" /> Payment pending… Please wait.</div>}{checkout.paymentStatus === 'failure' && <div className="payment-state failed" role="alert"><strong>Payment didn’t go through.</strong><span>Your bag and delivery details are saved. Choose success to retry, or try again with the current selection.</span></div>}{completedStep && <div className="payment-state passed" role="status">Payment successful. Preparing your order…</div>}<div className="payment-footer"><button className="checkout-back-button" type="button" disabled={paymentPending || completedStep} onClick={() => dispatch(goToCheckoutStep('review'))}><ArrowLeft size={15} /> Back to review</button><button className="button button-dark" type="button" disabled={!allProductsReady || paymentPending || completedStep} onClick={() => void submitDemoPayment()}>{paymentPending ? 'Processing…' : checkout.paymentStatus === 'failure' ? 'Retry demo payment' : `Pay ${formatPaise(totals.totalPaise)}`} <ArrowRight size={16} /></button></div></section>}
    </section><aside className="checkout-aside"><h2>Your order</h2><p>{items.reduce((sum, item) => sum + item.quantity, 0)} items in your bag</p><OrderTotals totals={totals} couponCode={couponCode} /><div className="checkout-assurance"><ShieldCheck size={16} /> Demo checkout · no real payment taken</div></aside></div>
  </main>
}
