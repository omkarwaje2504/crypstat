"use server";

import { createHmac, timingSafeEqual } from "node:crypto";
import { z } from "zod";
import { and, eq, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { schema, withTransaction, db } from "@/db";
import { getSession } from "@/lib/session";

const amountSchema = z.coerce
  .number({ error: "Enter an amount" })
  .finite()
  .min(1, "Minimum amount is ₹1")
  .max(1_000_000, "Maximum amount is ₹10,00,000");

class WalletError extends Error {}

function razorpayConfigured() {
  return Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET);
}

function demoTopupAllowed() {
  return !razorpayConfigured() && process.env.DEMO_WALLET_TOPUP === "true" && process.env.NODE_ENV !== "production";
}

function razorpayAuth() {
  return "Basic " + Buffer.from(`${process.env.RAZORPAY_KEY_ID}:${process.env.RAZORPAY_KEY_SECRET}`).toString("base64");
}

/**
 * Step 1 of a top-up. With Razorpay configured, creates a Razorpay order on the
 * server and records a pending transaction; the browser then opens Checkout.
 * In demo mode (no Razorpay keys, development only) the wallet is credited at once.
 */
export async function startTopupAction(rawAmount) {
  const session = await getSession();
  if (!session) return { error: "Please log in first" };
  const parsed = amountSchema.safeParse(rawAmount);
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const amount = Math.round(parsed.data * 100) / 100;

  if (razorpayConfigured()) {
    const res = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: { "content-type": "application/json", authorization: razorpayAuth() },
      body: JSON.stringify({ amount: Math.round(amount * 100), currency: "INR", receipt: `w_${Date.now()}` }),
    });
    if (!res.ok) return { error: "Could not start payment, please try again" };
    const order = await res.json();
    await db.insert(schema.transactions).values({
      userId: session.userId,
      type: "wallet_add",
      status: "pending",
      amount: amount.toFixed(2),
      reference: order.id,
    });
    return { mode: "razorpay", keyId: process.env.RAZORPAY_KEY_ID, orderId: order.id, amount: order.amount };
  }

  if (demoTopupAllowed()) {
    await withTransaction(async (tx) => {
      await tx
        .update(schema.users)
        .set({ walletBalance: sql`${schema.users.walletBalance} + ${amount.toFixed(2)}`, updatedAt: new Date() })
        .where(eq(schema.users.id, session.userId));
      await tx.insert(schema.transactions).values({
        userId: session.userId,
        type: "wallet_add",
        amount: amount.toFixed(2),
        reference: `demo_${crypto.randomUUID().slice(0, 13)}`,
      });
    });
    revalidatePath("/", "layout");
    return { mode: "demo", ok: true, message: `₹${amount} added to your wallet (demo mode)` };
  }

  return { error: "Payments are not configured yet" };
}

/** Step 2 of a Razorpay top-up: verify the signature, then credit the wallet exactly once. */
export async function confirmTopupAction({ orderId, paymentId, signature }) {
  const session = await getSession();
  if (!session) return { error: "Please log in first" };
  if (!razorpayConfigured()) return { error: "Payments are not configured" };
  if (![orderId, paymentId, signature].every((v) => typeof v === "string" && v.length > 0 && v.length < 200)) {
    return { error: "Invalid payment response" };
  }

  const expected = createHmac("sha256", process.env.RAZORPAY_KEY_SECRET).update(`${orderId}|${paymentId}`).digest("hex");
  const a = Buffer.from(expected);
  const b = Buffer.from(signature);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return { error: "Payment verification failed" };

  try {
    const amount = await withTransaction(async (tx) => {
      const [pending] = await tx
        .select()
        .from(schema.transactions)
        .where(
          and(
            eq(schema.transactions.reference, orderId),
            eq(schema.transactions.userId, session.userId),
            eq(schema.transactions.type, "wallet_add"),
          ),
        )
        .for("update");
      if (!pending) throw new WalletError("Payment not found");
      if (pending.status === "completed") return pending.amount; // already credited
      await tx
        .update(schema.transactions)
        .set({ status: "completed", paymentId })
        .where(eq(schema.transactions.id, pending.id));
      await tx
        .update(schema.users)
        .set({ walletBalance: sql`${schema.users.walletBalance} + ${pending.amount}`, updatedAt: new Date() })
        .where(eq(schema.users.id, session.userId));
      return pending.amount;
    });
    revalidatePath("/", "layout");
    return { ok: true, message: `₹${amount} added to your wallet` };
  } catch (e) {
    return { error: e instanceof WalletError ? e.message : "Could not confirm payment" };
  }
}

const upiSchema = z
  .string()
  .trim()
  .regex(/^[\w.\-]{2,256}@[a-zA-Z]{2,64}$/, "Enter a valid UPI id (e.g. name@bank)");

/** Moves money out of the wallet into a pending UPI withdrawal for the admin to pay out. */
export async function withdrawAction({ amount: rawAmount, upiId: rawUpi }) {
  const session = await getSession();
  if (!session) return { error: "Please log in first" };
  const amountParsed = amountSchema.safeParse(rawAmount);
  if (!amountParsed.success) return { error: amountParsed.error.issues[0].message };
  const upiParsed = upiSchema.safeParse(rawUpi ?? "");
  if (!upiParsed.success) return { error: upiParsed.error.issues[0].message };
  const amount = Math.round(amountParsed.data * 100) / 100;

  try {
    await withTransaction(async (tx) => {
      const [user] = await tx
        .select({ wallet: schema.users.walletBalance })
        .from(schema.users)
        .where(eq(schema.users.id, session.userId))
        .for("update");
      if (!user || Number(user.wallet) < amount) throw new WalletError("Enter a lower amount to withdraw");
      await tx
        .update(schema.users)
        .set({ walletBalance: sql`${schema.users.walletBalance} - ${amount.toFixed(2)}`, updatedAt: new Date() })
        .where(eq(schema.users.id, session.userId));
      await tx.insert(schema.transactions).values({
        userId: session.userId,
        type: "wallet_withdraw",
        status: "pending",
        amount: amount.toFixed(2),
        upiId: upiParsed.data,
        reference: `wd_${crypto.randomUUID().replaceAll("-", "").slice(0, 18)}`,
      });
    });
    revalidatePath("/", "layout");
    return { ok: true, message: "Withdrawal requested. The amount is being transferred to your account." };
  } catch (e) {
    return { error: e instanceof WalletError ? e.message : "Withdrawal failed, please try again" };
  }
}
