import { ArrowUpRight, Heart, Star } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '../../../app/hooks'
import { addToWishlist, removeFromWishlist } from '../../wishlist/model/wishlistSlice'
import { ProductImage } from '../../../shared/components/ProductImage'
import { discountedUnitPricePaise, formatPaise } from '../../../shared/lib/money'
import type { Product } from '../types'

export function ProductCard({ product }: { product: Product }) {
  const dispatch = useAppDispatch()
  const isSaved = useAppSelector((state) => state.wishlist.productIds.includes(product.id))
  const discountedPrice = discountedUnitPricePaise(product.price, product.discountPercentage)
  return (
    <article className="product-card">
      <div className="product-image-wrap">
        <ProductImage className="product-image" src={product.thumbnail} alt={product.title} loading="lazy" decoding="async" />
        {product.discountPercentage > 0 && <span className="discount-badge">-{Math.round(product.discountPercentage)}%</span>}
        <span className="product-category">{product.category.replaceAll('-', ' ')}</span>
        <button className={`product-save ${isSaved ? 'is-saved' : ''}`} type="button" aria-label={isSaved ? `Remove ${product.title} from wishlist` : `Add ${product.title} to wishlist`} aria-pressed={isSaved} onClick={() => dispatch(isSaved ? removeFromWishlist(product.id) : addToWishlist(product.id))}><Heart size={16} fill={isSaved ? 'currentColor' : 'none'} /></button>
      </div>
      <div className="product-info">
        <div className="product-title-row">
          <h3><Link to={`/products/${product.id}`}>{product.title}</Link></h3>
          <span className="rating"><Star size={14} fill="currentColor" /> {product.rating.toFixed(1)}</span>
        </div>
        <p className="product-brand">{product.brand ?? 'SappCart selection'}</p>
        <div className="price-row">
          <div className="price-values">
            <strong>{formatPaise(discountedPrice)}</strong>
            {product.discountPercentage > 0 && <del>{formatPaise(Math.round(product.price * 100))}</del>}
          </div>
          <Link className="quick-view" aria-label={`View ${product.title}`} to={`/products/${product.id}`}><ArrowUpRight size={17} /></Link>
        </div>
      </div>
    </article>
  )
}
