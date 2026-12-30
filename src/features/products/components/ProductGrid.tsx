import { AlertCircle, LoaderCircle, PackageSearch, RefreshCw } from 'lucide-react'
import type { Product } from '../types'
import { ProductCard } from './ProductCard'

interface ProductGridProps {
  products?: Product[]
  isLoading: boolean
  isError: boolean
  onRetry: () => void
}

export function ProductGrid({ products, isLoading, isError, onRetry }: ProductGridProps) {
  if (isLoading) return <div className="status-panel" role="status"><LoaderCircle className="spin" size={28} /><p>Finding something you’ll love…</p></div>
  if (isError) return <div className="status-panel error-panel" role="alert"><AlertCircle size={28} /><h3>We couldn’t load the collection</h3><p>Check your connection and try again.</p><button className="button button-dark" onClick={onRetry}><RefreshCw size={16} /> Try again</button></div>
  if (!products?.length) return <div className="status-panel"><PackageSearch size={30} /><h3>No products found</h3><p>There are no products to show right now.</p></div>
  return <div className="product-grid">{products.map((product) => <ProductCard key={product.id} product={product} />)}</div>
}
