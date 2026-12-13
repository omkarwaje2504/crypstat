"use server";

import sanitizeHtml from "sanitize-html";
import { z } from "zod";
import { and, eq, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db, schema, withTransaction } from "@/db";
import { getCurrentUser } from "@/lib/session";
import { validateImageDataUrl } from "@/lib/images";

async function assertAdmin() {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") throw new Error("Not authorized");
  return user;
}

const blogSchema = z.object({
  title: z.string().trim().min(3, "Title is required").max(200),
  description: z.string().trim().max(500),
  content: z.string().trim().min(1, "Write some content").max(200_000),
  image: z.string(),
});

function slugify(title) {
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
  return `${base || "post"}-${crypto.randomUUID().slice(0, 6)}`;
}

/** Plain text becomes paragraphs; HTML is kept but sanitized to a safe subset. */
function toSafeHtml(content) {
  const html = /<[a-z][\s\S]*>/i.test(content)
    ? content
    : content
        .split(/\n{2,}/)
        .map((p) => `<p>${p.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/\n/g, "<br/>")}</p>`)
        .join("");
  return sanitizeHtml(html, {
    allowedTags: sanitizeHtml.defaults.allowedTags.concat(["img", "h1", "h2"]),
    allowedAttributes: { a: ["href", "title", "target", "rel"], img: ["src", "alt", "title"] },
    allowedSchemes: ["http", "https", "mailto"],
    allowedSchemesByTag: { img: ["http", "https", "data"] },
    transformTags: { a: sanitizeHtml.simpleTransform("a", { rel: "noopener noreferrer" }) },
  });
}

export async function createBlogPostAction(input) {
  let admin;
  try {
    admin = await assertAdmin();
  } catch {
    return { error: "Not authorized" };
  }
  const parsed = blogSchema.safeParse(input);
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const imageError = validateImageDataUrl(parsed.data.image);
  if (imageError) return { error: imageError };

  const [post] = await db
    .insert(schema.blogPosts)
    .values({
      slug: slugify(parsed.data.title),
      title: parsed.data.title,
      description: parsed.data.description,
      content: toSafeHtml(parsed.data.content),
      image: parsed.data.image,
      authorId: admin.id,
    })
    .returning({ slug: schema.blogPosts.slug });
  revalidatePath("/blog");
  return { ok: true, message: "Blog post published", slug: post.slug };
}

export async function deleteBlogPostAction(id) {
  try {
    await assertAdmin();
  } catch {
    return { error: "Not authorized" };
  }
  await db.delete(schema.blogPosts).where(eq(schema.blogPosts.id, String(id)));
  revalidatePath("/blog");
  revalidatePath("/admin/dashboard");
  return { ok: true };
}

/** Mark a pending UPI withdrawal as paid, or reject it and refund the wallet. */
export async function settleWithdrawalAction(id, outcome) {
  try {
    await assertAdmin();
  } catch {
    return { error: "Not authorized" };
  }
  if (!["completed", "failed"].includes(outcome)) return { error: "Invalid outcome" };
  await withTransaction(async (tx) => {
    const [w] = await tx
      .select()
      .from(schema.transactions)
      .where(and(eq(schema.transactions.id, String(id)), eq(schema.transactions.type, "wallet_withdraw")))
      .for("update");
    if (!w || w.status !== "pending") return;
    await tx.update(schema.transactions).set({ status: outcome }).where(eq(schema.transactions.id, w.id));
    if (outcome === "failed") {
      await tx
        .update(schema.users)
        .set({ walletBalance: sql`${schema.users.walletBalance} + ${w.amount}`, updatedAt: new Date() })
        .where(eq(schema.users.id, w.userId));
    }
  });
  revalidatePath("/admin/dashboard");
  return { ok: true };
}
