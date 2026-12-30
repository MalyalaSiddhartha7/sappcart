import { ArrowDown, ArrowRight, BadgeCheck, Box, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useProducts } from '../../products/hooks/useProducts'
import { ProductGrid } from '../../products/components/ProductGrid'
import { SectionHeading } from '../../../shared/components/SectionHeading'

const features = [
  { icon: Sparkles, title: 'Chosen with care', text: 'A considered mix of useful, beautiful things.' },
  { icon: Box, title: 'Made for real life', text: 'Everyday essentials with a little extra thought.' },
  { icon: BadgeCheck, title: 'Worth coming back for', text: 'Fresh discoveries, from brands we love.' },
]

export function HomePage() {
  const query = useProducts(30)
  const categories = [...new Set(query.data?.products.map((product) => product.category) ?? [])].slice(0, 4)
  return (
    <main>
      <section className="hero-section" id="top">
        <div className="hero-copy"><p className="eyebrow hero-eyebrow"><span className="eyebrow-dot" /> THE EVERYDAY EDIT</p><h1>Find your<br /><em>feel-good</em> things.</h1><p className="hero-description">A thoughtful collection of little upgrades, everyday essentials, and things that just make you smile.</p><div className="hero-buttons"><Link className="button button-dark" to="/products">Explore the shop <ArrowRight size={17} /></Link><a className="text-link" href="#collections">See what’s inside <ArrowDown size={15} /></a></div><div className="hero-note"><span className="note-stars">✳ ✳ ✳</span><span>Small joys, delivered daily</span></div></div>
        <div className="hero-art" aria-label="A warm, sunlit still life of curated everyday objects"><div className="hero-art-inner"><div className="art-sun" /><div className="art-shelf shelf-one" /><div className="art-shelf shelf-two" /><div className="art-vase"><span /></div><div className="art-book book-one" /><div className="art-book book-two" /><div className="art-orb" /><div className="art-caption">A LITTLE<br />MORE LOVELY <span>↗</span></div><div className="art-sticker">GOOD<br />THINGS<br /><b>ONLY</b></div></div><span className="hero-side-label">OBJECTS FOR THE WAY WE LIVE · VOL. 01</span></div>
      </section>
      <section className="feature-strip" aria-label="Why shop SappCart">{features.map(({ icon: Icon, title, text }) => <div className="feature-item" key={title}><span className="feature-icon"><Icon size={18} /></span><div><h2>{title}</h2><p>{text}</p></div></div>)}</section>
      <section className="collections-section" id="collections"><SectionHeading eyebrow="A GOOD PLACE TO START" title="A little bit of everything" description="Browse a few corners of our ever-growing edit." action={<Link className="text-link desktop-link" to="/products">All collections <ArrowRight size={15} /></Link>} />
        <div className="collection-grid">{(categories.length ? categories : ['beauty', 'furniture', 'fragrances', 'groceries']).map((category, index) => <Link className={`collection-card collection-${index + 1}`} key={category} to={`/products?category=${encodeURIComponent(category)}`}><span className="collection-index">0{index + 1} / EXPLORE</span><span className="collection-name">{category.replaceAll('-', ' ')}</span><span className="collection-arrow"><ArrowRight size={17} /></span><span className="collection-shape" aria-hidden="true" /></Link>)}</div>
      </section>
      <section className="products-section" id="products"><SectionHeading eyebrow="FRESH FROM THE EDIT" title="Good things, right now" description="A few favourites to get your browsing started." action={<Link className="text-link desktop-link" to="/products">Shop everything <ArrowRight size={15} /></Link>} /><ProductGrid products={query.data?.products.slice(0, 12)} isLoading={query.isLoading} isError={query.isError} onRetry={() => void query.refetch()} /><Link className="button button-outline mobile-shop-link" to="/products">View all products <ArrowRight size={16} /></Link></section>
      <section className="newsletter-band"><div className="newsletter-symbol">✳</div><div><p className="eyebrow">A NOTE FROM US</p><h2>Good things are better shared.</h2><p>Follow along for new finds and little moments of everyday joy.</p></div><a className="button button-light" href="https://instagram.com">Come say hi <ArrowRight size={16} /></a></section>
    </main>
  )
}
