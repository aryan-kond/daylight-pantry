import { useEffect, useRef, type KeyboardEvent as ReactKeyboardEvent } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router';
import { ChevronDown, X } from 'lucide-react';
import CheckIcon from '../CheckIcon/CheckIcon';
import { useOrderStore } from '../../store/orderStore';
import { formatPrice } from '../../utils/formatPrice';
import './OrdersDrawer.css';

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

type OrdersDrawerProps = {
  open: boolean;
  onClose: () => void;
};

/** Side drawer with the person's orders. Opens from the account menu. */
export default function OrdersDrawer({ open, onClose }: OrdersDrawerProps) {
  const orders = useOrderStore((state) => state.orders);
  const loading = useOrderStore((state) => state.loading);
  const error = useOrderStore((state) => state.error);
  const loadOrders = useOrderStore((state) => state.loadOrders);
  const panelRef = useRef<HTMLElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  // While open: stop the page behind from scrolling, move focus in, and close on Escape
  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose]);

  // Fresh orders every time the drawer opens
  useEffect(() => {
    if (open) void loadOrders();
  }, [open, loadOrders]);

  // Keep Tab inside the drawer while it is open
  const keepFocusInside = (event: ReactKeyboardEvent<HTMLElement>) => {
    if (event.key !== 'Tab') return;
    const focusable = panelRef.current?.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), summary',
    );
    if (!focusable || focusable.length === 0) return;

    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  if (!open) return null;

  return createPortal(
    <div className="orders-drawer">
      <div className="orders-drawer__backdrop" onClick={onClose} />

      <aside
        ref={panelRef}
        className="orders-drawer__panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="orders-drawer-title"
        onKeyDown={keepFocusInside}
      >
        <header className="orders-drawer__header">
          <h2 id="orders-drawer-title" className="orders-drawer__title">
            My orders
          </h2>
          <button
            ref={closeRef}
            type="button"
            className="orders-drawer__close"
            aria-label="Close my orders"
            onClick={onClose}
          >
            <X size={20} aria-hidden="true" />
          </button>
        </header>

        <div className="orders-drawer__body">
          {error ? (
            <div className="orders-drawer__empty">
              <p className="orders-drawer__empty-text">{error}</p>
              <button type="button" className="button-secondary" onClick={() => void loadOrders()}>
                Try again
              </button>
            </div>
          ) : loading && orders.length === 0 ? (
            <div className="orders-drawer__empty">
              <p className="orders-drawer__empty-text">Loading your orders…</p>
            </div>
          ) : orders.length === 0 ? (
            <div className="orders-drawer__empty">
              <p className="orders-drawer__empty-text">
                You have not placed any orders yet. Your orders will appear here.
              </p>
              <Link to="/products" className="button-primary" onClick={onClose}>
                Browse products
              </Link>
            </div>
          ) : (
            <ul className="orders-list">
              {orders.map((order) => {
                const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0);
                return (
                  <li key={order.orderNumber}>
                    {/* A native details element: click or press Enter to open an order */}
                    <details className="order">
                      <summary className="order__summary">
                        <span className="order__main">
                          <span className="order__number">Order {order.orderNumber}</span>
                          <span className="order__date">
                            {formatDate(order.placedAt)} · {itemCount}{' '}
                            {itemCount === 1 ? 'item' : 'items'}
                          </span>
                        </span>
                        <span className="order__status">
                          <CheckIcon size={18} className="order__tick" />
                          Confirmed
                        </span>
                        <span className="order__total tabular">{formatPrice(order.total)}</span>
                        <ChevronDown size={18} aria-hidden="true" className="order__chevron" />
                      </summary>

                      <div className="order__body">
                        <ul className="order__items">
                          {order.items.map((item) => (
                            <li key={item.name}>
                              <span>
                                {item.name} × {item.quantity}
                              </span>
                              <span className="tabular">
                                {formatPrice(item.price * item.quantity)}
                              </span>
                            </li>
                          ))}
                        </ul>

                        <dl className="order__meta">
                          <div>
                            <dt>Payment</dt>
                            <dd>{order.payment === 'online' ? 'Online' : 'Cash on delivery'}</dd>
                          </div>
                          <div>
                            <dt>Delivering to</dt>
                            <dd>
                              {order.addressLines.map((line) => (
                                <span key={line} className="order__line">
                                  {line}
                                </span>
                              ))}
                            </dd>
                          </div>
                        </dl>

                        <p className="order__note">
                          Orders cannot be changed here yet. To change or cancel an order,{' '}
                          <Link to="/contact" onClick={onClose}>
                            contact us
                          </Link>
                          .
                        </p>
                      </div>
                    </details>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </aside>
    </div>,
    document.body,
  );
}
