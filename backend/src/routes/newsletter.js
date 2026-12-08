import { Router } from "express";
import { z } from "zod";
import { pool } from "../db.js";
import { asyncHandler, parse } from "../middleware.js";
import { emailSchema } from "../validation.js";

const router = Router();

const newsletterSchema = z.object({ email: emailSchema });

// POST /api/newsletter
router.post(
  "/",
  asyncHandler(async (req, res) => {
    const { email } = parse(newsletterSchema, req.body);
    // If the email is already on the list, nothing happens, and the answer is the same
    await pool.query(
      "insert into newsletter_subscribers (email) values ($1) on conflict (email) do nothing",
      [email],
    );
    res.status(201).json({ ok: true });
  }),
);

export default router;
