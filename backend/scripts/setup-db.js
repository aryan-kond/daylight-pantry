import { readFile } from "node:fs/promises";
import { pool } from "../src/db.js";
import { PRODUCTS, PROMO_CODES } from "./seed-data.js";

try {
  // 1. Create the tables
  const schema = await readFile(
    new URL("../sql/schema.sql", import.meta.url),
    "utf8",
  );
  await pool.query(schema);

  // 2. Put in the products (running this again just updates them)
  for (const [index, product] of PRODUCTS.entries()) {
    await pool.query(
      `insert into products (id, name, category, description, net_weight, price, sort_order)
       values ($1, $2, $3, $4, $5, $6, $7)
       on conflict (id) do update set
         name = excluded.name,
         category = excluded.category,
         description = excluded.description,
         net_weight = excluded.net_weight,
         price = excluded.price,
         sort_order = excluded.sort_order`,
      [
        product.id,
        product.name,
        product.category,
        product.description,
        product.netWeight,
        product.price,
        index,
      ],
    );
  }

  // 3. Put in the promo codes
  for (const promo of PROMO_CODES) {
    await pool.query(
      `insert into promo_codes (code, percent_off) values ($1, $2)
       on conflict (code) do update set percent_off = excluded.percent_off, active = true`,
      [promo.code, promo.percentOff],
    );
  }

  console.log(
    `Done: tables created, ${PRODUCTS.length} products and ${PROMO_CODES.length} promo code saved.`,
  );
} catch (error) {
  console.error("The database setup did not work:", error.message);
  console.error(
    "Check DATABASE_URL in your .env file (password, port, database name) and that PostgreSQL is running.",
  );
  process.exitCode = 1;
} finally {
  await pool.end();
}
