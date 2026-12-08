// The same rules as the website's cart. The server does the real calculation.
export const DELIVERY_FEE = 49;
export const FREE_DELIVERY_FROM = 999;

export function calculateTotals(subtotal, percentOff) {
  const discount = Math.round((subtotal * percentOff) / 100);
  const deliveryFee = subtotal >= FREE_DELIVERY_FROM ? 0 : DELIVERY_FEE;
  return { discount, deliveryFee, total: subtotal - discount + deliveryFee };
}
