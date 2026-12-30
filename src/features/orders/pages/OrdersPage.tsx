import { ArrowRight, PackageCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAppSelector } from '../../../app/hooks'
import { formatPaise } from '../../cart/model/cartCalculations'
import { ProductImage } from '../../../shared/components/ProductImage'

export function OrdersPage() {
  const orders = useAppSelector((state) => state.orders.orders)
  return <main className="orders-page"><p className="eyebrow">YOUR SAPP CART STORY</p><h1>Order history</h1><p className="orders-intro">Your good finds, all in one place.</p>{orders.length === 0 ? <div className="commerce-empty"><span><PackageCheck /></span><h2>No orders just yet.</h2><p>Your placed orders will show up here.</p><Link className="button button-dark" to="/products">Explore the shop <ArrowRight size={16} /></Link></div> : <div className="order-history-list">{orders.map((order) => <article className="order-history-card" key={order.id}><div className="history-card-top"><div><span className="history-label">ORDER PLACED</span><strong>{new Date(order.orderDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</strong></div><div><span className="history-label">TOTAL</span><strong>{formatPaise(order.totalPaise)}</strong></div><div><span className="history-label">ORDER ID</span><strong>{order.id}</strong></div><span className="order-status"><span /> {order.status}</span></div><div className="history-items">{order.items.map((item) => <div className="history-item" key={item.productId}><ProductImage src={item.thumbnail} alt="" loading="lazy" decoding="async" /><div><strong>{item.title}</strong><span>Qty {item.quantity} · {formatPaise(item.unitPricePaise)} each</span></div></div>)}</div><div className="history-card-bottom"><span>Delivering to {order.shippingAddress.fullName} · {order.shippingAddress.city}</span><Link to={`/orders/${order.id}/confirmation`}>View order <ArrowRight size={14} /></Link></div></article>)}</div>}</main>
}
