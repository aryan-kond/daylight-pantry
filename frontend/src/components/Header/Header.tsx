import { useEffect, useRef, useState } from 'react';
import { Link, NavLink } from 'react-router';
import { Menu, Search, ShoppingCart, X } from 'lucide-react';
import logoFull from '../../assets/logo-full.svg';
import logoMark from '../../assets/logo-mark.svg';
import { selectCartCount, useCartStore } from '../../store/cartStore';
import AccountMenu from '../AccountMenu/AccountMenu';
import SearchBar from '../SearchBar/SearchBar';
import './Header.css';

const NAV_ITEMS = [
  { label: 'Home', to: '/', end: true },
  { label: 'Products', to: '/products', end: false },
  { label: 'Our Story', to: '/our-story', end: false },
  { label: 'Contact', to: '/contact', end: false },
];

export default function Header() {
  const cartCount = useCartStore(selectCartCount);

  const rowRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const searchToggleRef = useRef<HTMLButtonElement>(null);

  // On phones the menu and the search each open as a card under the header
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const anyOpen = menuOpen || searchOpen;

  // Escape or a click outside the header closes the open card
  useEffect(() => {
    if (!anyOpen) return;

    const closeAll = () => {
      setMenuOpen(false);
      setSearchOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      (menuOpen ? menuButtonRef : searchToggleRef).current?.focus();
      closeAll();
    };
    const onPointerDown = (event: PointerEvent) => {
      if (!rowRef.current?.contains(event.target as Node)) closeAll();
    };

    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('pointerdown', onPointerDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('pointerdown', onPointerDown);
    };
  }, [anyOpen, menuOpen]);

  const cartLabel = `Cart, ${cartCount} ${cartCount === 1 ? 'item' : 'items'}`;

  return (
    <header className="site-header">
      <div ref={rowRef} className="site-header__row">
        <button
          ref={menuButtonRef}
          type="button"
          className="site-header__menu-button icon-fill"
          aria-expanded={menuOpen}
          aria-controls="primary-navigation"
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          onClick={() => {
            setMenuOpen((open) => !open);
            setSearchOpen(false);
          }}
        >
          {menuOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
        </button>

        <Link to="/" className="site-header__brand" aria-label="Daylight Pantry">
          <img src={logoFull} alt="" className="site-header__logo site-header__logo--full" />
          <img src={logoMark} alt="" className="site-header__logo site-header__logo--mark" />
        </Link>

        <nav
          id="primary-navigation"
          aria-label="Primary"
          className={`site-header__nav ${menuOpen ? 'site-header__nav--open' : ''}`}
        >
          <ul className="site-header__nav-list">
            {NAV_ITEMS.map(({ label, to, end }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  end={end}
                  className="site-header__nav-link"
                  onClick={() => setMenuOpen(false)}
                >
                  <span className="site-header__nav-text">{label}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        {/* Phones: a card under the header. Desktop: always in the row. */}
        <div
          id="site-search"
          className={`site-header__search ${searchOpen ? 'site-header__search--open' : ''}`}
        >
          <SearchBar focusNow={searchOpen} onDone={() => setSearchOpen(false)} />
        </div>

        <div className="site-header__actions">
          {/* Phones only: opens the search card */}
          <button
            ref={searchToggleRef}
            type="button"
            className="site-header__icon-link site-header__search-toggle icon-fill"
            aria-expanded={searchOpen}
            aria-controls="site-search"
            aria-label={searchOpen ? 'Close search' : 'Open search'}
            onClick={() => {
              setSearchOpen((open) => !open);
              setMenuOpen(false);
            }}
          >
            {searchOpen ? (
              <X size={20} aria-hidden="true" />
            ) : (
              <Search size={20} aria-hidden="true" />
            )}
          </button>

          <AccountMenu />

          <Link to="/cart" className="site-header__icon-link icon-fill" aria-label={cartLabel}>
            <ShoppingCart size={20} aria-hidden="true" />
            {cartCount > 0 && (
              <span
                className={`site-header__cart-badge tabular ${
                  cartCount > 99 ? 'site-header__cart-badge--many' : ''
                }`}
                aria-hidden="true"
              >
                {cartCount > 99 ? '99+' : cartCount}
              </span>
            )}
          </Link>
        </div>
      </div>
    </header>
  );
}
