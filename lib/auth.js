// Everything about "who is logged in": passwords, the session cookie, and role checks.
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";
import { ObjectId } from "mongodb";
import { getDb } from "./db";
import { fail } from "./api";
import { hasRole } from "./roles";
import { COOKIE_NAME, TOKEN_MAX_AGE, signToken, verifyToken } from "./token";

export const hashPassword = (password) => bcrypt.hash(password, 10);
export const verifyPassword = (password, hash) => bcrypt.compare(password, hash);

// The only shape of a user we ever send to the browser. Note: no passwordHash.
export function toPublicUser(doc) {
  return {
    id: String(doc._id),
    username: doc.username,
    email: doc.email,
    role: doc.role,
    avatarUrl: doc.avatarUrl,
    bio: doc.bio,
    bestScore: doc.bestScore,
    gamesPlayed: doc.gamesPlayed,
    createdAt: doc.createdAt,
  };
}

// Log in: store a signed token in an httpOnly cookie (JavaScript in the page cannot read it).
export async function setSessionCookie(userDoc) {
  const token = await signToken({ sub: String(userDoc._id), role: userDoc.role });
  const store = await cookies();
  store.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production", // plain http is fine on localhost
    sameSite: "lax",
    path: "/",
    maxAge: TOKEN_MAX_AGE,
  });
}

export async function clearSessionCookie() {
  const store = await cookies();
  store.delete(COOKIE_NAME);
}

// Returns the logged-in user (fresh from the database), or null for guests.
// We re-read the database so a ban or role change takes effect immediately.
export async function getCurrentUser() {
  const store = await cookies();
  const token = store.get(COOKIE_NAME)?.value;
  if (!token) return null; // guests never touch the database

  const session = await verifyToken(token);
  if (!session || !ObjectId.isValid(session.sub)) return null;

  const db = await getDb();
  const user = await db.collection("users").findOne({ _id: new ObjectId(session.sub) });
  if (!user || user.banned) return null;
  return toPublicUser(user);
}

// For API routes. Usage:
//   const { user, error } = await requireRole("worker");
//   if (error) return error;
export async function requireRole(minRole = "user") {
  const user = await getCurrentUser();
  if (!user) return { error: fail("Please log in first.", 401) };
  if (!hasRole(user.role, minRole)) return { error: fail("You don't have permission to do that.", 403) };
  return { user };
}

// For server-rendered pages: redirect guests to login and wrong roles to the 403 page.
export async function requirePageRole(minRole = "user") {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (!hasRole(user.role, minRole)) redirect("/forbidden");
  return user;
}
