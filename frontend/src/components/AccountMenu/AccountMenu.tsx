import { useCallback, useEffect, useId, useRef, useState, type FocusEvent } from 'react';
import { ChevronDown, History, LogOut, UserRound } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import AuthCard from '../AuthCard/AuthCard';
import OrdersDrawer from '../OrdersDrawer/OrdersDrawer';
import './AccountMenu.css';

/** The account button in the header, with a small arrow. It opens a simple panel:
 *  sign in or create an account, or, when signed in, your name, email, order history and Sign out. */
export default function AccountMenu() {
  const user = useAuthStore((state) => state.user);
  const signOut = useAuthStore((state) => state.signOut);

  const [open, setOpen] = useState(false);
  const [ordersOpen, setOrdersOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();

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
    setOpen(false);
    triggerRef.current?.focus();
  };

  const initial = user ? user.name.trim().charAt(0).toUpperCase() : '';

  return (
    <>
      <div className="account-menu" ref={wrapperRef} onBlur={handleBlur}>
        {/* A pill: the person icon (or your initial) and a small arrow. Press it again to close. */}
        <button
          ref={triggerRef}
          type="button"
          className="site-header__icon-link account-menu__trigger"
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
            <UserRound size={18} aria-hidden="true" />
          )}
          <ChevronDown size={16} className="account-menu__chevron" aria-hidden="true" />
        </button>

        {open && (
          <div
            id={panelId}
            className="account-menu__panel"
            role="dialog"
            aria-label={user ? 'Your account' : 'Sign in or create an account'}
          >
            {user ? (
              <>
                <dl className="account-menu__details">
                  <div>
                    <dt>Name</dt>
                    <dd>{user.name}</dd>
                  </div>
                  <div>
                    <dt>Signed in as</dt>
                    <dd>{user.email}</dd>
                  </div>
                </dl>

                <div className="account-menu__actions">
                  <button type="button" className="account-menu__link" onClick={openOrders}>
                    <History size={16} aria-hidden="true" />
                    View order history
                  </button>
                  <button type="button" className="account-menu__link" onClick={handleSignOut}>
                    <LogOut size={16} aria-hidden="true" />
                    Sign out
                  </button>
                </div>
              </>
            ) : (
              <AuthCard />
            )}
          </div>
        )}
      </div>

      <OrdersDrawer open={ordersOpen} onClose={closeOrders} />
    </>
  );
}
