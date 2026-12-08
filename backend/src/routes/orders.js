import { Router } from "express";
import { z } from "zod";
import { pool } from "../db.js";
import {
  HttpError,
  asyncHandler,
  optionalAuth,
  parse,
  requireAuth,
} from "../middleware.js";
import { calculateTotals } from "../pricing.js";
import { emailSchema, phoneSchema } from "../validation.js";

const router = Router();

const orderSchema = z.object({
  customer: z.object({
    name: z.string().trim().min(1, "Enter your full name.").max(80),
    email: emailSchema,
    phone: phoneSchema,
  }),
  address: z.object({
    line: z
      .string()
      .trim()
      .min(1, "Enter your house number and street.")
      .max(200),
    city: z.string().trim().min(1, "Enter your city or town.").max(80),
    state: z.string().trim().min(1, "Choose your state.").max(80),
    pincode: z
      .string()
      .trim()
      .regex(/^[1-9]\d{5}$/, "Enter a 6-digit PIN code, like 400001."),
  }),
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        quantity: z.number().int().min(1).max(99),
      }),
    )
    .min(1, "Your cart is empty.")
    .max(50),
  payment: z.enum(["online", "cod"]),
  promoCode: z.string().trim().max(40).nullish(),
});

// The shape the website expects for an order
function toApiOrder(order, items) {
  return {
    orderNumber: order.order_number,
    placedAt: order.created_at.toISOString(),
    items: items.map((item) => ({
      name: item.product_name,
      quantity: item.quantity,
      price: item.unit_price,
    })),
    total: order.total,
    payment: order.payment_method,
    addressLines: [
      order.address_line,
      `${order.city}, ${order.state} ${order.pincode}`,
    ],
  };
}

// POST /api/orders  (works with or without a login token)
router.post(
  "/",
  optionalAuth,
  asyncHandler(async (req, res) => {
    const input = parse(orderSchema, req.body);

    // If the same product is listed twice, it becomes one line
    const wanted = new Map();
    for (const { productId, quantity } of input.items) {
      wanted.set(
        productId,
        Math.min(99, (wanted.get(productId) ?? 0) + quantity),
      );
    }

    // Prices come from the database, never from the browser
    const { rows: products } = await pool.query(
      "select id, name, price from products where id = any($1)",
      [[...wanted.keys()]],
    );
    if (products.length !== wanted.size) {
      throw new HttpError(
        400,
        "Some products in your cart are not available any more.",
      );
    }
    const subtotal = products.reduce(
      (sum, product) => sum + product.price * wanted.get(product.id),
      0,
    );

    let promoCode = null;
    let percentOff = 0;
    if (input.promoCode) {
      const { rows } = await pool.query(
        "select code, percent_off from promo_codes where code = $1 and active",
        [input.promoCode.toUpperCase()],
      );
      if (!rows[0]) {
        throw new HttpError(400, "That promo code is not valid.");
      }
      promoCode = rows[0].code;
      percentOff = rows[0].percent_off;
    }

    const { discount, deliveryFee, total } = calculateTotals(
      subtotal,
      percentOff,
    );

    // The order and its items are saved together, or not at all
    const client = await pool.connect();
    try {
      await client.query("begin");

      const { rows } = await client.query(
        `insert into orders (
           user_id, customer_name, customer_email, customer_phone,
           address_line, city, state, pincode,
           payment_method, payment_status, promo_code,
           subtotal, discount, delivery_fee, total
         ) values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)
         returning *`,
        [
          req.user?.id ?? null,
          input.customer.name,
          input.customer.email,
          input.customer.phone,
          input.address.line,
          input.address.city,
          input.address.state,
          input.address.pincode,
          input.payment,
          // DEMO: there is no real payment yet. Online orders count as paid.
          input.payment === "online" ? "paid" : "pending",
          promoCode,
          subtotal,
          discount,
          deliveryFee,
          total,
        ],
      );
      const order = rows[0];

      for (const product of products) {
        await client.query(
          `insert into order_items (order_id, product_id, product_name, unit_price, quantity)
           values ($1, $2, $3, $4, $5)`,
          [
            order.id,
            product.id,
            product.name,
            product.price,
            wanted.get(product.id),
          ],
        );
      }

      await client.query("commit");

      const items = products.map((product) => ({
        product_name: product.name,
        unit_price: product.price,
        quantity: wanted.get(product.id),
      }));
      res.status(201).json(toApiOrder(order, items));
    } catch (error) {
      await client.query("rollback");
      throw error;
    } finally {
      client.release();
    }
  }),
);

// GET /api/orders  (needs the login token): the signed-in person's orders, newest first
router.get(
  "/",
  requireAuth,
  asyncHandler(async (req, res) => {
    const { rows: orders } = await pool.query(
      "select * from orders where user_id = $1 order by created_at desc, id desc",
      [req.user.id],
    );
    if (orders.length === 0) {
      return res.json([]);
    }

    const { rows: items } = await pool.query(
      "select * from order_items where order_id = any($1) order by id",
      [orders.map((order) => order.id)],
    );
    res.json(
      orders.map((order) =>
        toApiOrder(
          order,
          items.filter((item) => item.order_id === order.id),
        ),
      ),
    );
  }),
);

export default router;
