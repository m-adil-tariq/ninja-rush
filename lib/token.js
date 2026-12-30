// Create and check the login token (a signed JWT, using the `jose` library).
// Kept free of database code so proxy.js can import it too.
import { SignJWT, jwtVerify } from "jose";

export const COOKIE_NAME = "ninja_token";
export const TOKEN_MAX_AGE = 60 * 60 * 24 * 7; // 7 days, in seconds

function secretKey() {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error("JWT_SECRET is missing or too short (use at least 16 characters).");
  }
  return new TextEncoder().encode(secret);
}

// payload example: { sub: "<user id>", role: "user" }
export function signToken(payload) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${TOKEN_MAX_AGE}s`)
    .sign(secretKey());
}

// Returns the payload if the token is genuine and not expired, otherwise null.
export async function verifyToken(token) {
  try {
    const { payload } = await jwtVerify(token, secretKey());
    return payload;
  } catch {
    return null;
  }
}
