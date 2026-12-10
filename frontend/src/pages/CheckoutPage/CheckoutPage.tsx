import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { Link } from 'react-router';
import { ApiError, apiRequest } from '../../api/client';
import { useProductStore } from '../../store/productStore';
import { useAuthStore } from '../../store/authStore';
import { useCartStore } from '../../store/cartStore';
import { useOrderStore, type SavedOrder } from '../../store/orderStore';
import { PROMO_CODES, getTotals } from '../../utils/cartPricing';
import {
  EMPTY_VALUES,
  FIELD_ORDER,
  INDIAN_STATES,
  validateAll,
  validateField,
  type FieldName,
  type FormErrors,
  type FormValues,
} from '../../utils/checkoutValidation';
import AuthCard from '../../components/AuthCard/AuthCard';
import CheckoutSummary from '../../components/CheckoutSummary/CheckoutSummary';
import FormField from '../../components/FormField/FormField';
import Notice from '../../components/Notice/Notice';
import OrderConfirmation, {
  type CompletedOrder,
} from '../../components/OrderConfirmation/OrderConfirmation';
import PageHeading from '../../components/PageHeading/PageHeading';
import PaymentSection from '../../components/PaymentSection/PaymentSection';
import Select from '../../components/Select/Select';
import './CheckoutPage.css';

// The server names a problem "customer.email" or "address.pincode". These are the form's field names.
const SERVER_FIELD_NAMES: Record<string, FieldName> = {
  'customer.name': 'name',
  'customer.email': 'email',
  'customer.phone': 'phone',
  'address.line': 'address',
  'address.city': 'city',
  'address.state': 'state',
  'address.pincode': 'pincode',
};

export default function CheckoutPage() {
  const quantities = useCartStore((state) => state.quantities);
  const promoCode = useCartStore((state) => state.promoCode);
  const clearCart = useCartStore((state) => state.clearCart);
  const user = useAuthStore((state) => state.user);
  const loadOrders = useOrderStore((state) => state.loadOrders);

  const headingRef = useRef<HTMLHeadingElement>(null);

  const [values, setValues] = useState<FormValues>(() => ({
    ...EMPTY_VALUES,
    name: user?.name ?? '',
    email: user?.email ?? '',
  }));

  const [errors, setErrors] = useState<FormErrors>({});
  const [status, setStatus] = useState<'idle' | 'placing' | 'failed'>('idle');
  const [failureMessage, setFailureMessage] = useState<string | undefined>();
  const [completed, setCompleted] = useState<CompletedOrder | null>(null);

  // After the order is confirmed, move focus to the page title so it is announced
  useEffect(() => {
    if (completed) headingRef.current?.focus();
  }, [completed]);

  // Products in the cart and the same totals the cart page shows
  const products = useProductStore((state) => state.products);
  const lines = products
    .filter((product) => (quantities[product.id] ?? 0) > 0)
    .map((product) => ({
      product,
      quantity: quantities[product.id],
    }));

  const itemCount = lines.reduce((sum, line) => sum + line.quantity, 0);
  const subtotal = lines.reduce((sum, line) => sum + line.product.price * line.quantity, 0);
  const discountRate = promoCode ? (PROMO_CODES[promoCode] ?? 0) : 0;
  const { discount, deliveryFee, total } = getTotals(subtotal, discountRate);

  const errorCount = FIELD_ORDER.filter((field) => errors[field]).length;

  const updateField = (field: FieldName, value: string) => {
    const next = { ...values, [field]: value };
    setValues(next);

    // Messages only appear after the order button was pressed. Once one is showing,
    // it is re-checked as the person types, so it disappears as soon as the field is fixed.
    if (errors[field]) {
      setErrors((previous) => ({ ...previous, [field]: validateField(field, next) }));
    }
  };

  // Props shared by every text input
  const inputProps = (field: FieldName) => ({
    value: values[field],
    onChange: (event: ChangeEvent<HTMLInputElement>) => updateField(field, event.target.value),
  });

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status === 'placing') return;

    // Block the order until every required field is fine, and say where the problem is
    const found = validateAll(values);
    setErrors(found);
    const firstInvalid = FIELD_ORDER.find((field) => found[field]);

    if (firstInvalid) {
      document.getElementById(`checkout-${firstInvalid}`)?.focus();
      return;
    }

    setStatus('placing');
    setFailureMessage(undefined);

    try {
      // The server saves the order and works out the total from its own prices
      const order = await apiRequest<SavedOrder>('/api/orders', {
        method: 'POST',
        body: {
          customer: {
            name: values.name.trim(),
            email: values.email.trim(),
            phone: values.phone.trim(),
          },
          address: {
            line: values.address.trim(),
            city: values.city.trim(),
            state: values.state,
            pincode: values.pincode.trim(),
          },
          items: lines.map(({ product, quantity }) => ({ productId: product.id, quantity })),
          payment: values.payment,
          promoCode,
        },
      });

      setCompleted({
        orderNumber: order.orderNumber,
        name: values.name.trim(),
        email: values.email.trim(),
        phone: values.phone.trim(),
        addressLines: order.addressLines,
        itemCount,
        total: order.total,
        payment: values.payment,
      });

      clearCart();
      setStatus('idle');

      // Signed-in people see the new order under My orders
      if (user) void loadOrders();
    } catch (error) {
      setStatus('idle');

      // The server found a problem with single fields: show them where they belong
      if (error instanceof ApiError && error.fields) {
        const serverErrors: FormErrors = {};

        for (const [key, message] of Object.entries(error.fields)) {
          const field = SERVER_FIELD_NAMES[key];
          if (field) serverErrors[field] = message;
        }

        if (Object.keys(serverErrors).length > 0) {
          setErrors(serverErrors);
          return;
        }
      }

      setFailureMessage(error instanceof ApiError ? error.message : undefined);
      setStatus('failed');
    }
  };

  // ---------- Order confirmed ----------
  if (completed) {
    const firstName = completed.name.split(' ')[0];

    return (
      <div className="checkout-page">
        <PageHeading
          title="Thank you"
          subtitle={`Your order is confirmed, ${firstName}.`}
          headingRef={headingRef}
        />
        <OrderConfirmation order={completed} />
      </div>
    );
  }

  // ---------- Nothing to check out ----------
  if (lines.length === 0) {
    return (
      <div className="checkout-page">
        <PageHeading title="Checkout" />
        <div className="checkout-page__empty">
          <p className="checkout-page__empty-text">
            Your cart is empty, so there is nothing to check out yet. Add a few products first.
          </p>
          <Link to="/products" className="button-primary">
            Browse products
          </Link>
        </div>
      </div>
    );
  }

  // ---------- Not signed in: orders are for signed-in people only ----------
  if (!user) {
    return (
      <div className="checkout-page">
        <PageHeading
          title="Checkout"
          subtitle="Sign in or create an account to place your order."
        />
        <div className="checkout-page__signin">
          <AuthCard />
          <p className="checkout-page__signin-note">
            Your cart is saved. It will be here when you are signed in.
          </p>
        </div>
      </div>
    );
  }

  // ---------- Checkout form and order total ----------
  return (
    <div className="checkout-page">
      <PageHeading title="Checkout" subtitle="Check your details and place your order." />

      <div className="checkout-page__layout">
        <form id="checkout-form" className="checkout-form" onSubmit={handleSubmit} noValidate>
          {errorCount > 0 && (
            <Notice>
              {errorCount === 1
                ? 'One detail needs your attention. It is marked below.'
                : `${errorCount} details need your attention. They are marked below.`}
            </Notice>
          )}

          {/* Contact details */}
          <section className="checkout-card" aria-labelledby="checkout-contact-title">
            <h2 id="checkout-contact-title" className="checkout-card__title">
              Contact details
            </h2>
            <p className="checkout-card__intro">
              We use these to reach you about your order. All fields are required.
            </p>

            <div className="checkout-card__grid">
              <FormField
                id="checkout-name"
                label="Full name"
                error={errors.name}
                className="form-field--tablet-wide"
              >
                {(control) => (
                  <input
                    {...control}
                    {...inputProps('name')}
                    type="text"
                    autoComplete="name"
                    className="form-control"
                  />
                )}
              </FormField>

              <FormField id="checkout-email" label="Email address" error={errors.email}>
                {(control) => (
                  <input
                    {...control}
                    {...inputProps('email')}
                    type="email"
                    autoComplete="email"
                    className="form-control"
                  />
                )}
              </FormField>

              <FormField id="checkout-phone" label="Mobile number" error={errors.phone}>
                {(control) => (
                  <input
                    {...control}
                    {...inputProps('phone')}
                    placeholder="98765 43210"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    className="form-control"
                  />
                )}
              </FormField>
            </div>
          </section>

          {/* Delivery address */}
          <section className="checkout-card" aria-labelledby="checkout-address-title">
            <h2 id="checkout-address-title" className="checkout-card__title">
              Delivery address
            </h2>
            <p className="checkout-card__intro">Where should we deliver your order?</p>

            <div className="checkout-card__grid">
              <FormField
                id="checkout-address"
                label="House number and street"
                error={errors.address}
                className="form-field--wide"
              >
                {(control) => (
                  <input
                    {...control}
                    {...inputProps('address')}
                    type="text"
                    autoComplete="street-address"
                    className="form-control"
                  />
                )}
              </FormField>

              <FormField id="checkout-city" label="City or town" error={errors.city}>
                {(control) => (
                  <input
                    {...control}
                    {...inputProps('city')}
                    type="text"
                    autoComplete="address-level2"
                    className="form-control"
                  />
                )}
              </FormField>

              <FormField id="checkout-state" label="State" error={errors.state}>
                {(control) => (
                  <Select
                    {...control}
                    value={values.state}
                    options={INDIAN_STATES}
                    placeholder="Choose your state"
                    onChange={(value) => updateField('state', value)}
                  />
                )}
              </FormField>

              <FormField id="checkout-pincode" label="PIN code" error={errors.pincode}>
                {(control) => (
                  <input
                    {...control}
                    {...inputProps('pincode')}
                    placeholder="400001"
                    type="text"
                    inputMode="numeric"
                    autoComplete="postal-code"
                    maxLength={6}
                    className="form-control"
                  />
                )}
              </FormField>
            </div>
          </section>

          {/* Payment method */}
          <PaymentSection onChange={(payment) => setValues({ ...values, payment })} />
        </form>

        <CheckoutSummary
          lines={lines}
          subtotal={subtotal}
          discount={discount}
          promoCode={promoCode}
          deliveryFee={deliveryFee}
          total={total}
          payment={values.payment}
          status={status}
          failureMessage={failureMessage}
        />
      </div>
    </div>
  );
}
