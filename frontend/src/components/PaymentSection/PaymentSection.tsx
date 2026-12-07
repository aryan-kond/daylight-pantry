import { useState, type ReactNode } from 'react';
import { Banknote, Check, CreditCard, Landmark } from 'lucide-react';
import type { PaymentMethod } from '../../utils/checkoutValidation';
import { AmazonPayLogo, GooglePayLogo, PaytmLogo, PhonePeLogo } from './PaymentLogos';
import './PaymentSection.css';

type Option = { id: string; name: string; note?: string; logo: ReactNode };
type Group = { title: string; caption: string; options: Option[] };

// DEMO: a real payment provider shows its own choices. Keep this list in line with what it supports.
// All four groups use the same design.
const GROUPS: Group[] = [
  {
    title: 'Pay with UPI',
    caption: 'Use your favourite UPI app',
    options: [
      { id: 'gpay', name: 'Google Pay', logo: <GooglePayLogo /> },
      { id: 'phonepe', name: 'PhonePe', logo: <PhonePeLogo /> },
      { id: 'paytm', name: 'Paytm', logo: <PaytmLogo /> },
    ],
  },
  {
    title: 'Cards and net banking',
    caption: 'Pay with a card or from your bank',
    options: [
      {
        id: 'card',
        name: 'Credit or debit card',
        note: 'Visa, Mastercard, RuPay',
        logo: (
          <span className="pm-logo pm-logo--card">
            <CreditCard size={20} aria-hidden="true" />
          </span>
        ),
      },
      {
        id: 'netbanking',
        name: 'Net banking',
        logo: (
          <span className="pm-logo pm-logo--bank">
            <Landmark size={20} aria-hidden="true" />
          </span>
        ),
      },
    ],
  },
  {
    title: 'Wallets',
    caption: 'Pay from your wallet balance',
    options: [{ id: 'amazonpay', name: 'Amazon Pay', logo: <AmazonPayLogo /> }],
  },
  {
    title: 'Pay on delivery',
    caption: 'Pay when your order arrives',
    options: [
      {
        id: 'cod',
        name: 'Cash on delivery',
        logo: (
          <span className="pm-logo pm-logo--cash">
            <Banknote size={20} aria-hidden="true" />
          </span>
        ),
      },
    ],
  },
];

type PaymentSectionProps = {
  /** "online" for every method except cash on delivery */
  onChange: (payment: PaymentMethod) => void;
};

export default function PaymentSection({ onChange }: PaymentSectionProps) {
  // The first method is chosen from the start
  const [selected, setSelected] = useState('gpay');

  const choose = (id: string) => {
    setSelected(id);
    onChange(id === 'cod' ? 'cod' : 'online');
  };

  return (
    <section
      className="checkout-card checkout-card--payment"
      aria-labelledby="checkout-payment-title"
    >
      <h2 id="checkout-payment-title" className="checkout-card__title">
        Payment method
      </h2>
      <p className="checkout-card__intro">Choose how you would like to pay.</p>

      <div className="pm-groups" role="radiogroup" aria-labelledby="checkout-payment-title">
        {GROUPS.map((group) => (
          <div key={group.title} className="pm-group">
            <div className="pm-group__head">
              <h3 className="pm-group__title">{group.title}</h3>
              <p className="pm-group__caption">{group.caption}</p>
            </div>

            <div className="pm-options">
              {group.options.map((option) => {
                const isSelected = selected === option.id;
                return (
                  <label
                    key={option.id}
                    className={`pm-option ${isSelected ? 'pm-option--selected' : ''}`}
                  >
                    <input
                      type="radio"
                      name="payment-method"
                      value={option.id}
                      checked={isSelected}
                      onChange={() => choose(option.id)}
                      className="pm-option__input"
                    />
                    <span className="pm-option__logo">{option.logo}</span>
                    <span className="pm-option__text">
                      <span className="pm-option__name">{option.name}</span>
                      {option.note && <span className="pm-option__note">{option.note}</span>}
                    </span>
                    <span className="pm-option__indicator" aria-hidden="true">
                      <Check size={14} strokeWidth={3} />
                    </span>
                  </label>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
