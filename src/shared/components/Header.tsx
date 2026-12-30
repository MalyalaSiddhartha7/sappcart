import { ArrowRight, Heart, Menu, ShoppingBag, X } from 'lucide-react'
import { Link, NavLink } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '../../app/hooks'
import { closeMobileMenu, toggleMobileMenu } from '../../features/ui/uiSlice'

const links = [{ label: 'Shop all', to: '/products' }, { label: 'New arrivals', to: '/products' }, { label: 'Wishlist', to: '/wishlist' }, { label: 'Orders', to: '/orders' }, { label: 'Our story', to: '/#story' }]

export function Header() {
  const dispatch = useAppDispatch()
  const isMenuOpen = useAppSelector((state) => state.ui.mobileMenuOpen)
  const cartCount = useAppSelector((state) => state.cart.items.reduce((sum, item) => sum + item.quantity, 0))
  const wishlistCount = useAppSelector((state) => state.wishlist.productIds.length)
  return (
    <>
      <div className="announcement"><span>Thoughtful finds. Everyday favourites.</span><Link to="/products">Explore the collection <ArrowRight size={13} /></Link></div>
      <header className="site-header">
        <button className="icon-button mobile-menu-toggle" aria-label={isMenuOpen ? 'Close navigation' : 'Open navigation'} aria-expanded={isMenuOpen} aria-controls="primary-navigation" onClick={() => dispatch(toggleMobileMenu())} type="button">{isMenuOpen ? <X /> : <Menu />}</button>
        <Link className="brand" to="/" onClick={() => dispatch(closeMobileMenu())}><span className="brand-mark">s</span><span>sapp<span className="brand-light">cart</span><small>GOOD THINGS, GATHERED</small></span></Link>
        <nav id="primary-navigation" className={`main-nav ${isMenuOpen ? 'is-open' : ''}`} aria-label="Main navigation">
          {links.map((link, index) => <NavLink key={`${link.label}-${index}`} to={link.to} onClick={() => dispatch(closeMobileMenu())}>{link.label}</NavLink>)}
        </nav>
        <div className="header-actions"><Link className="icon-button wishlist-header-link" to="/wishlist" aria-label={`Wishlist, ${wishlistCount} saved items`}><Heart size={18} /></Link><Link className="bag-link" to="/cart" aria-label={`Shopping bag, ${cartCount} items`}><ShoppingBag size={19} /><span className="bag-label">Bag</span>{cartCount > 0 && <span className="bag-count">{cartCount}</span>}</Link></div>
      </header>
    </>
  )
}
