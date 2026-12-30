import { ArrowUpRight, Camera, MoveUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'

export function Footer() {
  return (
    <footer className="site-footer" id="story">
      <div className="footer-main">
        <div className="footer-brand"><Link className="brand brand-inverted" to="/"><span className="brand-mark">s</span><span>sapp<span className="brand-light">cart</span><small>GOOD THINGS, GATHERED</small></span></Link><p>A little more delight in the everyday. Discover things worth keeping.</p></div>
        <div className="footer-column"><h3>Explore</h3><Link to="/products">Shop all</Link><Link to="/products">New arrivals</Link><a href="#collections">Collections</a></div>
        <div className="footer-column"><h3>Say hello</h3><a href="mailto:hello@sappcart.com">hello@sappcart.com <ArrowUpRight size={14} /></a><a href="https://instagram.com" aria-label="Instagram"><Camera size={16} /> Instagram</a></div>
        <a className="back-top" href="#top" aria-label="Back to top"><MoveUpRight /></a>
      </div>
      <div className="footer-bottom"><span>© 2026 SappCart. Made for the everyday.</span><span>Good finds, good feelings.</span></div>
    </footer>
  )
}
