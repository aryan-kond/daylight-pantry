import { useState, type ReactNode } from 'react';
import { Banknote, Check, CreditCard, Landmark, Smartphone, type LucideIcon } from 'lucide-react';
import type { PaymentMethod } from '../../utils/checkoutValidation';
import { AmazonPayLogo, BhimLogo, GooglePayLogo, PaytmLogo, PhonePeLogo } from './PaymentLogos';
import './PaymentSection.css';

type OnlineMethod = { id: string; name: string; note: string; logo: ReactNode };

// DEMO: a real payment provider shows its own choices. Keep this list in line with what it supports.
const ONLINE_GROUPS: { title: string; methods: OnlineMethod[] }[] = [
  {
    title: 'UPI apps',
    methods: [
      { id: 'gpay', name: 'Google Pay', note: 'UPI', logo: <GooglePayLogo /> },
      { id: 'phonepe', name: 'PhonePe', note: 'UPI', logo: <PhonePeLogo /> },
      { id: 'paytm', name: 'Paytm', note: 'UPI', logo: <PaytmLogo /> },
      { id: 'bhim', name: 'BHIM UPI', note: 'UPI', logo: <BhimLogo /> },
    ],
  },
  {
    title: 'Cards and net banking',
    methods: [
      {
        id: 'card',
        name: 'Credit or debit card',
        note: 'Visa, Mastercard, RuPay',
        logo: (
          <span className="pay-logo pay-logo--card">
            <CreditCard size={22} aria-hidden="true" />
          </span>
        ),
      },
      {
        id: 'netbanking',
        name: 'Net banking',
        note: 'Pay from your bank',
        logo: (
          <span className="pay-logo pay-logo--bank">
            <Landmark size={22} aria-hidden="true" />
          </span>
        ),
      },
    ],
  },
  {
    title: 'Wallets',
    methods: [{ id: 'amazonpay', name: 'Amazon Pay', note: 'Wallet', logo: <AmazonPayLogo /> }],
  },
];

const MAIN_OPTIONS: { value: PaymentMethod; title: string; text: string; Icon: LucideIcon }[] = [
  {
    value: 'online',
    title: 'Pay online',
    text: 'UPI, cards, net banking or wallet',
    Icon: Smartphone,
  },
  { value: 'cod', title: 'Cash on delivery', text: 'Pay when your order arrives', Icon: Banknote },
];

type PaymentSectionProps = {
  payment: PaymentMethod;
  onChange: (payment: PaymentMethod) => void;
};

export default function PaymentSection({ payment, onChange }: PaymentSectionProps) {
  // Which online method is chosen. The default is the first one.
  const [method, setMethod] = useState('gpay');
  const isOnline = payment === 'online';

  return (
    <section
      className="checkout-card checkout-card--payment"
      aria-labelledby="checkout-payment-title"
    >
      <h2 id="checkout-payment-title" className="checkout-card__title">
        Payment method
      </h2>
      <p className="checkout-card__intro">Choose how you would like to pay.</p>

      {/* Step 1: pay online, or pay on delivery */}
      <div className="pay-main" role="radiogroup" aria-labelledby="checkout-payment-title">
        {MAIN_OPTIONS.map(({ value, title, text, Icon }) => {
          const selected = payment === value;
          return (
            <label key={value} className={`pay-tile ${selected ? 'pay-tile--selected' : ''}`}>
              <input
                type="radio"
                name="payment"
                value={value}
                checked={selected}
                onChange={() => onChange(value)}
                className="pay-tile__input"
              />
              <span className="pay-tile__icon">
                <Icon size={22} aria-hidden="true" />
              </span>
              <span className="pay-tile__body">
                <span className="pay-tile__title">{title}</span>
                <span className="pay-tile__text">{text}</span>
              </span>
              <span className="pay-tile__check" aria-hidden="true">
                <Check size={14} strokeWidth={3} />
              </span>
            </label>
          );
        })}
      </div>

      {/* Step 2: which online method. Opens smoothly when "Pay online" is chosen. */}
      <div className={`pay-panel ${isOnline ? 'pay-panel--open' : ''}`} inert={!isOnline}>
        <div className="pay-panel__inner">
          {ONLINE_GROUPS.map((group) => (
            <div key={group.title} className="pay-group">
              <h3 className="pay-group__title">{group.title}</h3>
              <div className="pay-methods" role="radiogroup" aria-label={group.title}>
                {group.methods.map((item) => {
                  const selected = method === item.id;
                  return (
                    <label
                      key={item.id}
                      className={`pay-method ${selected ? 'pay-method--selected' : ''}`}
                    >
                      <input
                        type="radio"
                        name="online-method"
                        value={item.id}
                        checked={selected}
                        onChange={() => setMethod(item.id)}
                        className="pay-method__input"
                      />
                      {item.logo}
                      <span className="pay-method__name">{item.name}</span>
                      <span className="pay-method__note">{item.note}</span>
                      <span className="pay-method__check" aria-hidden="true">
                        <Check size={14} strokeWidth={3} />
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
