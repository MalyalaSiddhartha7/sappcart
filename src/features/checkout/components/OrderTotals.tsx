import { formatPaise, type CartTotals } from '../../cart/model/cartCalculations'

export function OrderTotals({ totals, couponCode }: { totals: CartTotals; couponCode: string | null }) {
  return <div className="checkout-totals" aria-label="Order totals"><div><span>Subtotal</span><strong>{formatPaise(totals.subtotalPaise)}</strong></div>{couponCode === 'DEMO10' && <div className="checkout-discount"><span>DEMO10 discount</span><strong>−{formatPaise(totals.couponDiscountPaise)}</strong></div>}<div><span>Delivery</span><strong>{totals.deliveryPaise ? formatPaise(totals.deliveryPaise) : 'Free'}</strong></div><div className="checkout-final-total"><span>Total</span><strong>{formatPaise(totals.totalPaise)}</strong></div></div>
}
