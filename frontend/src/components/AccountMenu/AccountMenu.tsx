import { useCallback, useEffect, useId, useRef, useState, type FocusEvent } from 'react';
import { ChevronRight, Package, UserRound, X } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { useOrderStore } from '../../store/orderStore';
import AuthCard from '../AuthCard/AuthCard';
import OrdersDrawer from '../OrdersDrawer/OrdersDrawer';
import './AccountMenu.css';

/** The person icon in the header. It opens a panel to sign in or create an account,
 *  or, when signed in, to see the name and email, open My orders and sign out. */
export default function AccountMenu() {
  const user = useAuthStore((state) => state.user);
  const signOut = useAuthStore((state) => state.signOut);
  const orderCount = useOrderStore((state) => state.orders.length);
  const loadOrders = useOrderStore((state) => state.loadOrders);

  const [open, setOpen] = useState(false);
  const [ordersOpen, setOrdersOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  // When someone is signed in, their orders are loaded so the My orders count is right
  useEffect(() => {
    if (user) void loadOrders();
  }, [user, loadOrders]);

  const closePanel = () => {
    setOpen(false);
    triggerRef.current?.focus();
  };

  // Close when the person clicks elsewhere, or presses Escape
  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (!wrapperRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  // Also close when keyboard focus moves out of the menu
  const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
    const next = event.relatedTarget as Node | null;
    if (next && !wrapperRef.current?.contains(next)) setOpen(false);
  };

  const openOrders = () => {
    setOpen(false);
    setOrdersOpen(true);
  };

  const closeOrders = useCallback(() => {
    setOrdersOpen(false);
    triggerRef.current?.focus();
  }, []);

  const handleSignOut = () => {
    signOut();
    closePanel();
  };

  const initial = user ? user.name.trim().charAt(0).toUpperCase() : '';

  return (
    <>
      <div className="account-menu" ref={wrapperRef} onBlur={handleBlur}>
        {/* Same round button as the cart icon. When signed in it shows your first initial. */}
        <button
          ref={triggerRef}
          type="button"
          className="site-header__icon-link icon-fill account-menu__trigger"
          aria-label={user ? `Account, signed in as ${user.name}` : 'Account, sign in'}
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((isOpen) => !isOpen)}
        >
          {user ? (
            <span className="account-menu__initial" aria-hidden="true">
              {initial}
            </span>
          ) : (
            <UserRound size={20} aria-hidden="true" />
          )}
        </button>

        {open && (
          <div
            id={panelId}
            className="account-menu__panel"
            role="dialog"
            aria-label={user ? 'Your account' : 'Sign in or create an account'}
          >
            <header className="account-menu__header">
              <span className="account-menu__badge" aria-hidden="true">
                {user ? initial : <UserRound size={22} />}
              </span>
              <div className="account-menu__heading">
                <p className="account-menu__title">{user ? user.name : 'Welcome'}</p>
                <p className="account-menu__subtitle">
                  {user ? user.email : 'Sign in or create an account'}
                </p>
              </div>
              <button
                type="button"
                className="account-menu__close"
                aria-label="Close"
                onClick={closePanel}
              >
                <X size={18} aria-hidden="true" />
              </button>
            </header>

            <div className="account-menu__content">
              {user ? (
                <>
                  <button type="button" className="account-menu__orders" onClick={openOrders}>
                    <Package size={18} aria-hidden="true" />
                    <span className="account-menu__orders-label">My orders</span>
                    {orderCount > 0 && (
                      <span className="account-menu__orders-count">{orderCount}</span>
                    )}
                    <ChevronRight size={18} aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    className="button-secondary account-menu__signout"
                    onClick={handleSignOut}
                  >
                    Sign out
                  </button>
                </>
              ) : (
                <AuthCard />
              )}
            </div>
          </div>
        )}
      </div>

      <OrdersDrawer open={ordersOpen} onClose={closeOrders} />
    </>
  );
}
