import { ArrowLeft, ArrowRight, Heart, Star } from 'lucide-react'
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '../../../app/hooks'
import { addToCart } from '../../cart/model/cartSlice'
import { formatPaise, productUnitPricePaise } from '../../cart/model/cartCalculations'
import { addToWishlist, removeFromWishlist } from '../../wishlist/model/wishlistSlice'
import { ProductGrid } from '../components/ProductGrid'
import { useProduct } from '../hooks/useProduct'
import { ProductImage } from '../../../shared/components/ProductImage'

export function ProductDetailPage() {
  const productId = Number(useParams().productId)
  const query = useProduct(productId)
  const product = query.data
  const dispatch = useAppDispatch()
  const isSaved = useAppSelector((state) => state.wishlist.productIds.includes(productId))
  const cartQuantity = useAppSelector((state) => state.cart.items.find((item) => item.productId === productId)?.quantity ?? 0)
  const [selectedImage, setSelectedImage] = useState(0)
  const [notice, setNotice] = useState('')
  if (!Number.isSafeInteger(productId) || productId < 1) return <main className="commerce-page"><div className="commerce-empty"><h2>That product link isn’t valid.</h2><p>Browse the collection to find something lovely.</p><Link className="button button-dark" to="/products">Explore the shop</Link></div></main>
  if (query.isLoading) return <main className="commerce-page"><ProductGrid isLoading isError={false} onRetry={() => void query.refetch()} /></main>
  if (query.isError || !product) return <main className="commerce-page"><ProductGrid isLoading={false} isError onRetry={() => void query.refetch()} /></main>
  const images = product.images.length ? product.images : [product.thumbnail]
  const addItem = () => {
    if (cartQuantity >= product.stock) { setNotice('You’ve reached the available stock for this item.'); return }
    dispatch(addToCart({ productId: product.id, stock: product.stock }))
    setNotice('Added to your bag.')
  }
  return <main className="commerce-page product-detail-page"><Link className="back-link" to="/products"><ArrowLeft size={15} /> Back to the collection</Link><div className="detail-layout"><div className="detail-gallery"><div className="detail-main-image"><ProductImage src={images[Math.min(selectedImage, images.length - 1)]} alt={product.title} decoding="async" fetchPriority="high" /></div><div className="detail-thumbnails">{images.map((image, index) => <button className={selectedImage === index ? 'selected' : ''} type="button" key={`${image}-${index}`} aria-label={`Show product image ${index + 1}`} onClick={() => setSelectedImage(index)}><ProductImage src={image} alt="" loading="lazy" decoding="async" /></button>)}</div></div><section className="detail-copy"><p className="eyebrow">{product.category.replaceAll('-', ' ')}</p><h1>{product.title}</h1><p className="detail-brand">{product.brand ?? 'SappCart selection'}</p><div className="detail-rating"><Star size={16} fill="currentColor" /> {product.rating.toFixed(1)} <span>·</span> {product.stock > 0 ? `${product.stock} available` : 'Out of stock'}</div><div className="detail-price"><strong>{formatPaise(productUnitPricePaise(product))}</strong>{product.discountPercentage > 0 && <><del>{formatPaise(Math.round(product.price * 100))}</del><span>{Math.round(product.discountPercentage)}% off</span></>}</div><p className="detail-description">{product.description}</p><div className="detail-stock">{product.stock > 0 ? <><span className="stock-dot" /> In stock · ships with care</> : <span className="error-text">Currently out of stock</span>}</div><div className="detail-actions"><button className="button button-dark add-to-cart" type="button" disabled={product.stock <= 0 || cartQuantity >= product.stock} onClick={addItem}>{cartQuantity >= product.stock ? 'Maximum in your bag' : 'Add to bag'} <ArrowRight size={16} /></button><button className={`wishlist-toggle ${isSaved ? 'is-saved' : ''}`} type="button" aria-pressed={isSaved} onClick={() => dispatch(isSaved ? removeFromWishlist(product.id) : addToWishlist(product.id))}><Heart size={18} fill={isSaved ? 'currentColor' : 'none'} /> {isSaved ? 'Saved' : 'Save for later'}</button></div>{notice && <p className="action-notice" role="status">{notice}</p>}<div className="detail-perks"><p><span>01</span> Thoughtful things for everyday</p><p><span>02</span> Simple, secure shopping</p></div><div className="detail-description-block"><h2>A little more about it</h2><p>{product.description}</p></div></section></div></main>
}
