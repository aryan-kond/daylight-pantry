import { Trash2 } from 'lucide-react';
import { useCartStore } from '../../store/cartStore';
import { formatPrice } from '../../utils/formatPrice';
import type { Product } from '../../data/products';
import QuantityStepper from '../QuantityStepper/QuantityStepper';
import './CartItem.css';

type CartItemProps = {
  product: Product;
  quantity: number;
  onRemove: (product: Product) => void;
};

export default function CartItem({ product, quantity, onRemove }: CartItemProps) {
  const { id, name, netWeight, price, image } = product;
  const addItem = useCartStore((state) => state.addItem);
  const decreaseItem = useCartStore((state) => state.decreaseItem);

  // Pressing minus at 1 removes the product, so it follows the same path as the Remove button
  const handleDecrease = () => {
    if (quantity === 1) {
      onRemove(product);
    } else {
      decreaseItem(id);
    }
  };

  return (
    <li className="cart-item">
      {/* The photo box stretches to the height of the text next to it */}
      <div className="cart-item__media">
        <img
          src={image}
          alt={name}
          width={96}
          height={96}
          loading="lazy"
          className="cart-item__image"
        />
      </div>

      <div className="cart-item__body">
        <div className="cart-item__top">
          <h3 className="cart-item__name">{name}</h3>
          <p className="cart-item__total tabular">{formatPrice(price * quantity)}</p>
        </div>

        <p className="cart-item__meta">
          Net wt. {netWeight} · <span className="tabular">{formatPrice(price)}</span> each
        </p>

        <div className="cart-item__bottom">
          <QuantityStepper
            name={name}
            quantity={quantity}
            onDecrease={handleDecrease}
            onIncrease={() => addItem(id)}
          />
          <button
            type="button"
            className="cart-item__remove"
            aria-label={`Remove ${name} from cart`}
            onClick={() => onRemove(product)}
          >
            <Trash2 size={16} aria-hidden="true" />
            Remove
          </button>
        </div>
      </div>
    </li>
  );
}
