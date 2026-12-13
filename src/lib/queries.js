import "server-only";
import { and, desc, eq, gt, inArray } from "drizzle-orm";
import { db, schema } from "@/db";

export async function getHoldings(userId) {
  return db
    .select({ coin: schema.holdings.coin, quantity: schema.holdings.quantity })
    .from(schema.holdings)
    .where(and(eq(schema.holdings.userId, userId), gt(schema.holdings.quantity, "0")));
}

export async function getTransactions(userId, types) {
  const conds = [eq(schema.transactions.userId, userId)];
  if (types) conds.push(inArray(schema.transactions.type, types));
  return db
    .select()
    .from(schema.transactions)
    .where(and(...conds))
    .orderBy(desc(schema.transactions.createdAt))
    .limit(200);
}

export async function getBlogPosts() {
  return db
    .select({
      id: schema.blogPosts.id,
      slug: schema.blogPosts.slug,
      title: schema.blogPosts.title,
      description: schema.blogPosts.description,
      image: schema.blogPosts.image,
      createdAt: schema.blogPosts.createdAt,
    })
    .from(schema.blogPosts)
    .orderBy(desc(schema.blogPosts.createdAt));
}
