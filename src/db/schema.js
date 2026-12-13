import {
  pgTable,
  pgEnum,
  uuid,
  text,
  numeric,
  timestamp,
  primaryKey,
  index,
  check,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

export const roleEnum = pgEnum("user_role", ["user", "admin"]);

export const txTypeEnum = pgEnum("transaction_type", [
  "purchase",
  "sell",
  "wallet_add",
  "wallet_withdraw",
]);

export const txStatusEnum = pgEnum("transaction_status", ["pending", "completed", "failed"]);

export const users = pgTable(
  "users",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    email: text("email").notNull().unique(),
    passwordHash: text("password_hash").notNull(),
    role: roleEnum("role").notNull().default("user"),
    firstName: text("first_name").notNull().default(""),
    lastName: text("last_name").notNull().default(""),
    birthdate: text("birthdate").notNull().default(""),
    gender: text("gender").notNull().default(""),
    contact: text("contact").notNull().default(""),
    address: text("address").notNull().default(""),
    city: text("city").notNull().default(""),
    state: text("state").notNull().default(""),
    pincode: text("pincode").notNull().default(""),
    // Small avatar stored as a data URL (max ~1 MB), like the old Firebase app.
    imageUrl: text("image_url"),
    walletBalance: numeric("wallet_balance", { precision: 18, scale: 2 }).notNull().default("0"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [check("wallet_non_negative", sql`${t.walletBalance} >= 0`)],
);

export const holdings = pgTable(
  "holdings",
  {
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    coin: text("coin").notNull(),
    quantity: numeric("quantity", { precision: 30, scale: 10 }).notNull().default("0"),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    primaryKey({ columns: [t.userId, t.coin] }),
    check("quantity_non_negative", sql`${t.quantity} >= 0`),
  ],
);

export const transactions = pgTable(
  "transactions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    type: txTypeEnum("type").notNull(),
    status: txStatusEnum("status").notNull().default("completed"),
    coin: text("coin"),
    quantity: numeric("quantity", { precision: 30, scale: 10 }),
    price: numeric("price", { precision: 24, scale: 8 }),
    amount: numeric("amount", { precision: 18, scale: 2 }).notNull(),
    currency: text("currency").notNull().default("INR"),
    // Razorpay order / payment id, or our own order id for sells and withdrawals.
    reference: text("reference").notNull(),
    paymentId: text("payment_id"),
    upiId: text("upi_id"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("transactions_user_idx").on(t.userId, t.createdAt),
    index("transactions_reference_idx").on(t.reference),
  ],
);

export const blogPosts = pgTable("blog_posts", {
  id: uuid("id").primaryKey().defaultRandom(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  description: text("description").notNull().default(""),
  // Sanitized HTML
  content: text("content").notNull(),
  image: text("image").notNull(),
  authorId: uuid("author_id").references(() => users.id, { onDelete: "set null" }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});
