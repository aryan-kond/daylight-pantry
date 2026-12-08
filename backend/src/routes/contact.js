import { Router } from "express";
import { z } from "zod";
import { pool } from "../db.js";
import { asyncHandler, parse } from "../middleware.js";
import { emailSchema, isValidPhone } from "../validation.js";

const router = Router();

const contactSchema = z.object({
  name: z.string().trim().min(1, "Enter your name.").max(80),
  email: emailSchema,
  // The phone number is optional. If it is there, it must look right.
  phone: z
    .string()
    .trim()
    .max(20)
    .refine(
      (value) => value === "" || isValidPhone(value),
      "Enter a 10-digit mobile number.",
    )
    .optional(),
  message: z
    .string()
    .trim()
    .min(10, "Add a little more detail, at least 10 characters.")
    .max(1000),
});

// POST /api/contact
router.post(
  "/",
  asyncHandler(async (req, res) => {
    const { name, email, phone, message } = parse(contactSchema, req.body);
    await pool.query(
      "insert into contact_messages (name, email, phone, message) values ($1, $2, $3, $4)",
      [name, email, phone || null, message],
    );
    res.status(201).json({ ok: true });
  }),
);

export default router;
