import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, NavLink, useNavigate, useSearchParams } from 'react-router';
import { Menu, Search, ShoppingCart, X } from 'lucide-react';
import logoFull from '../../assets/logo-full.svg';
import logoMark from '../../assets/logo-mark.svg';
import { selectCartCount, useCartStore } from '../../store/cartStore';
import AccountMenu from '../AccountMenu/AccountMenu';
import './Header.css';

const NAV_ITEMS = [
  { label: 'Home', to: '/', end: true },
  { label: 'Products', to: '/products', end: false },
  { label: 'Our Story', to: '/our-story', end: false },
  { label: 'Contact', to: '/contact', end: false },
];

// Quick searches shown in the phone search card
const SUGGESTIONS = ['Granola', 'Oat bar', 'Almonds', 'Peanut butter', 'Trail mix'];

export default function Header() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const cartCount = useCartStore(selectCartCount);

  const rowRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const searchToggleRef = useRef<HTMLButtonElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // On phones the menu and the search each open as a card under the header
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const anyOpen = menuOpen || searchOpen;

  // The field shows the current search (?q=). Its key changes with it, so the text
  // resets when the search changes from outside, for example "Clear search".
  const urlQuery = searchParams.get('q') ?? '';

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

  // Opening the search card puts the cursor in the field
  useEffect(() => {
    if (searchOpen) searchInputRef.current?.focus();
  }, [searchOpen]);

  // Manual search: runs on Enter or on the magnifier button
  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const value = new FormData(event.currentTarget).get('q');
    const trimmed = typeof value === 'string' ? value.trim() : '';

    if (!trimmed) {
      // An empty search on the results page clears the results
      if (urlQuery) navigate('/products');
      else searchInputRef.current?.focus();
      return;
    }

    setMenuOpen(false);
    setSearchOpen(false);
    navigate(`/products?q=${encodeURIComponent(trimmed)}`);
  };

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

        <form
          id="site-search"
          role="search"
          className={`site-header__search ${searchOpen ? 'site-header__search--open' : ''}`}
          onSubmit={handleSearch}
        >
          <div className="site-header__search-field">
            <label htmlFor="header-search" className="sr-only">
              Search products
            </label>
            <input
              key={urlQuery}
              ref={searchInputRef}
              id="header-search"
              name="q"
              type="search"
              enterKeyHint="search"
              autoComplete="off"
              placeholder="Search products"
              className="site-header__search-input"
              defaultValue={urlQuery}
            />
            <button type="submit" className="site-header__search-button" aria-label="Search">
              <Search size={18} aria-hidden="true" />
            </button>
          </div>

          <ul className="site-header__suggestions" aria-label="Popular searches">
            {SUGGESTIONS.map((word) => (
              <li key={word}>
                <Link
                  to={`/products?q=${encodeURIComponent(word)}`}
                  className="site-header__suggestion"
                  onClick={() => setSearchOpen(false)}
                >
                  {word}
                </Link>
              </li>
            ))}
          </ul>
        </form>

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
