import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { config } from "../config.js";
import { pool } from "../db.js";
import { HttpError, asyncHandler, parse, requireAuth } from "../middleware.js";
import { emailSchema } from "../validation.js";

const router = Router();

const registerSchema = z.object({
  name: z.string().trim().min(1, "Enter your name.").max(80),
  email: emailSchema,
  password: z.string().min(8, "Use at least 8 characters.").max(100),
});

const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Enter your password."),
});

// A login token that lasts 7 days, plus the person's details
function sessionFor(user) {
  const token = jwt.sign({ id: user.id }, config.jwtSecret, {
    expiresIn: "7d",
  });
  return { token, user: { id: user.id, name: user.name, email: user.email } };
}

// POST /api/auth/register
router.post(
  "/register",
  asyncHandler(async (req, res) => {
    const { name, email, password } = parse(registerSchema, req.body);
    const passwordHash = await bcrypt.hash(password, 10);

    try {
      const { rows } = await pool.query(
        "insert into users (name, email, password_hash) values ($1, $2, $3) returning id, name, email",
        [name, email, passwordHash],
      );
      res.status(201).json(sessionFor(rows[0]));
    } catch (error) {
      // 23505 means the email is already taken
      if (error.code === "23505") {
        throw new HttpError(409, "An account with this email already exists.");
      }
      throw error;
    }
  }),
);

// POST /api/auth/login
router.post(
  "/login",
  asyncHandler(async (req, res) => {
    const { email, password } = parse(loginSchema, req.body);

    const { rows } = await pool.query(
      "select id, name, email, password_hash from users where email = $1",
      [email],
    );
    const user = rows[0];
    const passwordIsRight = user
      ? await bcrypt.compare(password, user.password_hash)
      : false;

    // The same message for a wrong email and a wrong password, so nobody can probe for emails
    if (!passwordIsRight) {
      throw new HttpError(401, "Incorrect email or password.");
    }
    res.json(sessionFor(user));
  }),
);

// GET /api/auth/me  (needs the login token)
router.get(
  "/me",
  requireAuth,
  asyncHandler(async (req, res) => {
    const { rows } = await pool.query(
      "select id, name, email from users where id = $1",
      [req.user.id],
    );
    if (!rows[0]) {
      throw new HttpError(401, "Please sign in again.");
    }
    res.json({ user: rows[0] });
  }),
);

export default router;
