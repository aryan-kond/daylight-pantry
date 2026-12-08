import { z } from "zod";

/** A 10-digit Indian mobile number. Spaces, dashes and a +91 or 0 in front are allowed. */
export function isValidPhone(value) {
  return /^[6-9]\d{9}$/.test(
    value.replace(/[\s-]/g, "").replace(/^(\+91|0)/, ""),
  );
}

export const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .email("Enter a valid email address.");

export const phoneSchema = z
  .string()
  .trim()
  .refine(isValidPhone, "Enter a 10-digit mobile number, like 98765 43210.");
