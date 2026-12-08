import { Router } from "express";
import { pool } from "../db.js";
import { asyncHandler } from "../middleware.js";

const router = Router();

// GET /api/products
router.get(
  "/",
  asyncHandler(async (_req, res) => {
    const { rows } = await pool.query(
      `select id, name, category, description, net_weight as "netWeight", price
       from products order by sort_order`,
    );
    res.json(rows);
  }),
);

export default router;
