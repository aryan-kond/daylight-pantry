import { Truck } from 'lucide-react';
import { FREE_DELIVERY_FROM } from '../../utils/cartPricing';
import { formatPrice } from '../../utils/formatPrice';
import './DeliveryProgress.css';

type DeliveryProgressProps = {
  subtotal: number;
};

/** Shows how far the cart is from free delivery */
export default function DeliveryProgress({ subtotal }: DeliveryProgressProps) {
  const remaining = Math.max(0, FREE_DELIVERY_FROM - subtotal);
  const percent = Math.min(100, Math.round((subtotal / FREE_DELIVERY_FROM) * 100));

  return (
    <div className="delivery-progress">
      <p className="delivery-progress__text">
        <Truck size={18} aria-hidden="true" />
        {remaining > 0 ? (
          <span>
            Add <strong className="tabular">{formatPrice(remaining)}</strong> more for free
            delivery.
          </span>
        ) : (
          <span>You have free delivery on this order.</span>
        )}
      </p>
      <div
        className="delivery-progress__bar"
        role="progressbar"
        aria-label="Progress towards free delivery"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
      >
        <span style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}
