import { Link } from 'react-router';
import type { Product } from '../../data/products';
import type { PaymentMethod } from '../../utils/checkoutValidation';
import { formatPrice } from '../../utils/formatPrice';
import Notice from '../Notice/Notice';
import './CheckoutSummary.css';

type CheckoutSummaryProps = {
  lines: { product: Product; quantity: number }[];
  subtotal: number;
  discount: number;
  promoCode: string | null;
  deliveryFee: number;
  total: number;
  payment: PaymentMethod;
  status: 'idle' | 'placing' | 'failed';
  /** The reason from the server, shown when placing the order failed */
  failureMessage?: string;
};

/** A bar under the payment methods: the total on the left, Place order and Edit cart on the right */
export default function CheckoutSummary({
  lines,
  discount,
  promoCode,
  deliveryFee,
  total,
  payment,
  status,
  failureMessage,
}: CheckoutSummaryProps) {
  const isPlacing = status === 'placing';
  const itemCount = lines.reduce((sum, line) => sum + line.quantity, 0);

  // One short line, so the delivery charge and any promo stay visible before the order is placed
  const detail = [
    `${itemCount} ${itemCount === 1 ? 'item' : 'items'}`,
    deliveryFee === 0 ? 'free delivery' : `${formatPrice(deliveryFee)} delivery`,
    discount > 0 ? `promo ${promoCode}: −${formatPrice(discount)}` : null,
  ]
    .filter(Boolean)
    .join(' · ');

  const fallbackMessage =
    payment === 'online'
      ? 'Your payment did not complete and your order has not been placed. Your details are saved, so you can try again.'
      : 'We could not place your order. Your details are saved, so you can try again.';

  return (
    <aside className="checkout-summary" aria-labelledby="checkout-summary-heading">
      <div className="checkout-summary__info">
        <h2 id="checkout-summary-heading" className="checkout-summary__label">
          Order total
        </h2>
        <p className="checkout-summary__total tabular">{formatPrice(total)}</p>
        <p className="checkout-summary__detail">{detail}</p>
      </div>

      <div className="checkout-summary__actions">
        <button
          type="submit"
          form="checkout-form"
          className="button-primary checkout-summary__submit"
          disabled={isPlacing}
          aria-busy={isPlacing}
        >
          {isPlacing ? 'Placing your order…' : status === 'failed' ? 'Try again' : 'Place order'}
        </button>

        <Link to="/cart" className="checkout-summary__edit">
          Edit cart
        </Link>
      </div>

      {status === 'failed' && (
        <div className="checkout-summary__notice">
          <Notice>
            {failureMessage ? `${failureMessage} Your details are saved.` : fallbackMessage}
          </Notice>
        </div>
      )}
    </aside>
  );
}
