import jwt from "jsonwebtoken";
import { config } from "./config.js";

/** An error that carries a status code and a message that is safe to show to the person */
export class HttpError extends Error {
  constructor(status, message, fields) {
    super(message);
    this.status = status;
    this.fields = fields;
  }
}

/** Lets route functions use async/await and passes any error on to errorHandler */
export const asyncHandler = (handler) => (req, res, next) =>
  Promise.resolve(handler(req, res, next)).catch(next);

/** Checks data against a zod schema. Problems come back as { field: message }. */
export function parse(schema, data) {
  const result = schema.safeParse(data);
  if (!result.success) {
    const fields = {};
    for (const issue of result.error.issues) {
      fields[issue.path.join(".") || "_"] = issue.message;
    }
    throw new HttpError(400, "Please check the highlighted details.", fields);
  }
  return result.data;
}

function readToken(req) {
  const header = req.headers.authorization ?? "";
  return header.startsWith("Bearer ") ? header.slice(7) : null;
}

/** If a valid login token is sent, req.user is filled in. It never blocks the request. */
export function optionalAuth(req, _res, next) {
  const token = readToken(req);
  if (token) {
    try {
      req.user = jwt.verify(token, config.jwtSecret);
    } catch {
      // A bad or expired token just means "not signed in"
    }
  }
  next();
}

/** Only lets signed-in people through */
export function requireAuth(req, res, next) {
  optionalAuth(req, res, () => {
    if (!req.user) {
      return res.status(401).json({ error: "Please sign in first." });
    }
    next();
  });
}

export function errorHandler(error, _req, res, _next) {
  if (error instanceof HttpError) {
    return res
      .status(error.status)
      .json({ error: error.message, fields: error.fields });
  }
  if (error?.type === "entity.parse.failed") {
    return res.status(400).json({ error: "The request was not valid JSON." });
  }
  console.error(error);
  res.status(500).json({ error: "Something went wrong. Please try again." });
}
