import { ArrowLeft, ArrowRight } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import { SectionHeading } from '../../../shared/components/SectionHeading'
import { ProductGrid } from '../components/ProductGrid'
import { useProducts } from '../hooks/useProducts'

export function ProductsPage() {
  const query = useProducts(30)
  const [searchParams] = useSearchParams()
  const category = searchParams.get('category')
  const products = category ? query.data?.products.filter((product) => product.category === category) : query.data?.products
  return <main className="catalog-page"><Link className="back-link" to="/"><ArrowLeft size={15} /> Back home</Link><SectionHeading eyebrow="THE SAPP CART EDIT" title={category ? category.replaceAll('-', ' ') : 'Shop all the good things'} description="A considered collection of everyday favourites and new discoveries." /><div className="catalog-toolbar"><span>{query.data ? `${products?.length ?? 0} items` : 'Our collection'}</span><span>Thoughtfully gathered <ArrowRight size={14} /></span></div><ProductGrid products={products} isLoading={query.isLoading} isError={query.isError} onRetry={() => void query.refetch()} /></main>
}
