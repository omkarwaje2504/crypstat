import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { SESSION_COOKIE, signSession, verifySession } from "./jwt";

const MAX_AGE = 60 * 60 * 24 * 7; // 7 days

export async function createSession(user) {
  const token = await signSession({ sub: user.id, role: user.role }, MAX_AGE);
  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function destroySession() {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}

/** Returns { userId, role } from the cookie, or null. Does not hit the DB. */
export const getSession = cache(async () => {
  const store = await cookies();
  const payload = await verifySession(store.get(SESSION_COOKIE)?.value);
  if (!payload?.sub) return null;
  return { userId: payload.sub, role: payload.role };
});

/** Loads the signed-in user's row (without the password hash), or null. */
export const getCurrentUser = cache(async () => {
  const session = await getSession();
  if (!session) return null;
  const [user] = await db
    .select({
      id: schema.users.id,
      email: schema.users.email,
      role: schema.users.role,
      firstName: schema.users.firstName,
      lastName: schema.users.lastName,
      birthdate: schema.users.birthdate,
      gender: schema.users.gender,
      contact: schema.users.contact,
      address: schema.users.address,
      city: schema.users.city,
      state: schema.users.state,
      pincode: schema.users.pincode,
      imageUrl: schema.users.imageUrl,
      walletBalance: schema.users.walletBalance,
      createdAt: schema.users.createdAt,
    })
    .from(schema.users)
    .where(eq(schema.users.id, session.userId))
    .limit(1);
  return user ?? null;
});

export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

export async function requireAdmin() {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") redirect("/admin");
  return user;
}
