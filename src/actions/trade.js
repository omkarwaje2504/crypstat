"use server";

import { z } from "zod";
import { and, eq, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { schema, withTransaction } from "@/db";
import { getSession } from "@/lib/session";
import { getInrPrice } from "@/lib/coingecko";
import { COIN_IDS } from "@/lib/coins";

const tradeSchema = z.object({
  coin: z.enum(COIN_IDS),
  mode: z.enum(["quantity", "amount"]),
  value: z.coerce.number().positive("Enter the amount or quantity to proceed").finite(),
});

const round2 = (n) => Math.round(n * 100) / 100;
const round10 = (n) => Math.round(n * 1e10) / 1e10;

class TradeError extends Error {}

function orderId(prefix) {
  return `${prefix}_${crypto.randomUUID().replaceAll("-", "").slice(0, 18)}`;
}

/** Works out quantity and INR amount from the user's input and the live server price. */
async function quote(input) {
  const parsed = tradeSchema.safeParse(input);
  if (!parsed.success) throw new TradeError(parsed.error.issues[0]?.message ?? "Invalid input");
  const { coin, mode, value } = parsed.data;
  const price = await getInrPrice(coin);
  const quantity = round10(mode === "quantity" ? value : value / price);
  const amount = round2(mode === "quantity" ? value * price : value);
  if (!(quantity > 0) || !(amount >= 1)) throw new TradeError("Minimum trade is ₹1");
  return { coin, price, quantity, amount };
}

export async function buyAction(input) {
  const session = await getSession();
  if (!session) return { error: "Please log in first" };
  try {
    const { coin, price, quantity, amount } = await quote(input);
    await withTransaction(async (tx) => {
      const [user] = await tx
        .select({ wallet: schema.users.walletBalance })
        .from(schema.users)
        .where(eq(schema.users.id, session.userId))
        .for("update");
      if (!user) throw new TradeError("Account not found");
      if (Number(user.wallet) < amount) throw new TradeError("Insufficient wallet balance. Add funds and try again.");

      await tx
        .update(schema.users)
        .set({ walletBalance: sql`${schema.users.walletBalance} - ${amount.toFixed(2)}`, updatedAt: new Date() })
        .where(eq(schema.users.id, session.userId));

      await tx
        .insert(schema.holdings)
        .values({ userId: session.userId, coin, quantity: quantity.toFixed(10) })
        .onConflictDoUpdate({
          target: [schema.holdings.userId, schema.holdings.coin],
          set: { quantity: sql`${schema.holdings.quantity} + ${quantity.toFixed(10)}`, updatedAt: new Date() },
        });

      await tx.insert(schema.transactions).values({
        userId: session.userId,
        type: "purchase",
        coin,
        quantity: quantity.toFixed(10),
        price: String(price),
        amount: amount.toFixed(2),
        reference: orderId("buy"),
      });
    });
    revalidatePath("/", "layout");
    return { ok: true, message: `Bought ${quantity} ${coin} for ₹${amount}` };
  } catch (e) {
    return { error: e instanceof TradeError ? e.message : "Trade failed, please try again" };
  }
}

export async function sellAction(input) {
  const session = await getSession();
  if (!session) return { error: "Please log in first" };
  try {
    const { coin, price, quantity, amount } = await quote(input);
    await withTransaction(async (tx) => {
      const [holding] = await tx
        .select({ quantity: schema.holdings.quantity })
        .from(schema.holdings)
        .where(and(eq(schema.holdings.userId, session.userId), eq(schema.holdings.coin, coin)))
        .for("update");
      if (!holding || Number(holding.quantity) < quantity) {
        throw new TradeError("Quantity exceeds your holdings. Try a lower quantity.");
      }

      await tx
        .update(schema.holdings)
        .set({ quantity: sql`${schema.holdings.quantity} - ${quantity.toFixed(10)}`, updatedAt: new Date() })
        .where(and(eq(schema.holdings.userId, session.userId), eq(schema.holdings.coin, coin)));

      await tx
        .update(schema.users)
        .set({ walletBalance: sql`${schema.users.walletBalance} + ${amount.toFixed(2)}`, updatedAt: new Date() })
        .where(eq(schema.users.id, session.userId));

      await tx.insert(schema.transactions).values({
        userId: session.userId,
        type: "sell",
        coin,
        quantity: quantity.toFixed(10),
        price: String(price),
        amount: amount.toFixed(2),
        reference: orderId("sell"),
      });
    });
    revalidatePath("/", "layout");
    return { ok: true, message: `Sold ${quantity} ${coin} for ₹${amount}` };
  } catch (e) {
    return { error: e instanceof TradeError ? e.message : "Trade failed, please try again" };
  }
}
