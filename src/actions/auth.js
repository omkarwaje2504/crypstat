"use server";

import bcrypt from "bcryptjs";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { db, schema } from "@/db";
import { createSession, destroySession, getSession } from "@/lib/session";

const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .regex(/^[a-zA-Z]{2,}(?: [a-zA-Z]+)*$/, "Enter a valid name (letters only)"),
  email: z.email("Enter a valid email").transform((e) => e.toLowerCase()),
  password: z.string().min(8, "Password must be at least 8 characters").max(128),
});

const loginSchema = z.object({
  email: z.email("Enter a valid email").transform((e) => e.toLowerCase()),
  password: z.string().min(1, "Password is required"),
});

function firstError(result) {
  return result.error.issues[0]?.message ?? "Invalid input";
}

export async function registerAction(_prev, formData) {
  const parsed = registerSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: firstError(parsed) };
  const { name, email, password } = parsed.data;

  const [existing] = await db
    .select({ id: schema.users.id })
    .from(schema.users)
    .where(eq(schema.users.email, email))
    .limit(1);
  if (existing) return { error: "User already exists. Please log in." };

  const passwordHash = await bcrypt.hash(password, 12);
  const [user] = await db
    .insert(schema.users)
    .values({ email, passwordHash, firstName: name })
    .onConflictDoNothing()
    .returning({ id: schema.users.id, role: schema.users.role });
  if (!user) return { error: "User already exists. Please log in." };

  await createSession(user);
  redirect("/profile");
}

let dummyHash;

async function checkCredentials(formData) {
  const parsed = loginSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: firstError(parsed) };
  const { email, password } = parsed.data;

  const [user] = await db
    .select({ id: schema.users.id, role: schema.users.role, passwordHash: schema.users.passwordHash })
    .from(schema.users)
    .where(eq(schema.users.email, email))
    .limit(1);

  // Always run bcrypt so response time doesn't reveal whether the email exists.
  dummyHash ??= bcrypt.hash("not-a-real-password", 12);
  const ok = await bcrypt.compare(password, user?.passwordHash ?? (await dummyHash));
  if (!user || !ok) return { error: "Incorrect email or password" };
  return { user };
}

export async function loginAction(_prev, formData) {
  const { user, error } = await checkCredentials(formData);
  if (error) return { error };
  await createSession(user);
  redirect("/dashboard");
}

export async function adminLoginAction(_prev, formData) {
  const { user, error } = await checkCredentials(formData);
  if (error) return { error: "Not valid admin credentials" };
  if (user.role !== "admin") return { error: "Not valid admin credentials" };
  await createSession(user);
  redirect("/admin/dashboard");
}

export async function logoutAction() {
  await destroySession();
  redirect("/");
}

const passwordSchema = z
  .object({
    current: z.string().min(1, "Enter your current password"),
    next: z.string().min(8, "New password must be at least 8 characters").max(128),
    confirm: z.string(),
  })
  .refine((v) => v.next === v.confirm, { message: "Password & confirm password do not match" });

export async function changePasswordAction(_prev, formData) {
  const session = await getSession();
  if (!session) redirect("/login");
  const parsed = passwordSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: firstError(parsed) };

  const [user] = await db
    .select({ passwordHash: schema.users.passwordHash })
    .from(schema.users)
    .where(eq(schema.users.id, session.userId))
    .limit(1);
  if (!user || !(await bcrypt.compare(parsed.data.current, user.passwordHash))) {
    return { error: "Your current password is incorrect" };
  }

  await db
    .update(schema.users)
    .set({ passwordHash: await bcrypt.hash(parsed.data.next, 12), updatedAt: new Date() })
    .where(eq(schema.users.id, session.userId));

  // Same as before: sign out and ask the user to log in with the new password.
  await destroySession();
  redirect("/login?passwordChanged=1");
}
