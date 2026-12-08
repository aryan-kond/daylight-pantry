import express from "express";
import cors from "cors";
import { config } from "./config.js";
import { pool } from "./db.js";
import { asyncHandler, errorHandler } from "./middleware.js";
import authRouter from "./routes/auth.js";
import contactRouter from "./routes/contact.js";
import newsletterRouter from "./routes/newsletter.js";
import ordersRouter from "./routes/orders.js";
import productsRouter from "./routes/products.js";

const app = express();

app.use(cors({ origin: config.frontendOrigins }));
app.use(express.json({ limit: "100kb" }));

// A quick check that the server and the database are working
app.get(
  "/api/health",
  asyncHandler(async (_req, res) => {
    await pool.query("select 1");
    res.json({ ok: true, database: "connected" });
  }),
);

app.use("/api/products", productsRouter);
app.use("/api/auth", authRouter);
app.use("/api/orders", ordersRouter);
app.use("/api/contact", contactRouter);
app.use("/api/newsletter", newsletterRouter);

// Any other /api address
app.use("/api", (_req, res) => res.status(404).json({ error: "Not found." }));

app.use(errorHandler);

app.listen(config.port, () => {
  console.log(`API running on http://localhost:${config.port}`);
});
