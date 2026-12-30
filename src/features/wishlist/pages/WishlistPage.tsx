import { ArrowRight, Heart } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAppSelector } from '../../../app/hooks'
import { ProductGrid } from '../../products/components/ProductGrid'
import { useProductsByIds } from '../../products/hooks/useProductsByIds'

export function WishlistPage() {
  const ids = useAppSelector((state) => state.wishlist.productIds)
  const queries = useProductsByIds(ids)
  const products = queries.flatMap((query) => query.data ? [query.data] : [])
  const isLoading = queries.some((query) => query.isLoading)
  const isError = queries.some((query) => query.isError)
  return <main className="commerce-page wishlist-page"><p className="eyebrow">SAVED FOR A GOOD DAY</p><h1>Your wishlist <span>({ids.length})</span></h1><p className="commerce-intro">A place for the things you’d love to come back to.</p>{ids.length === 0 ? <div className="commerce-empty"><span><Heart /></span><h2>Your wishlist is ready for a little inspiration.</h2><p>Save your favourites as you explore.</p><Link className="button button-dark" to="/products">Explore the shop <ArrowRight size={16} /></Link></div> : <ProductGrid products={products} isLoading={isLoading} isError={isError} onRetry={() => queries.forEach((query) => void query.refetch())} />}</main>
}
