"use server";

import { z } from "zod";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db, schema } from "@/db";
import { getSession } from "@/lib/session";
import { INDIAN_STATES } from "@/lib/states";
import { validateImageDataUrl } from "@/lib/images";

const optional = (s) => z.union([z.literal(""), s]);
const nameRe = /^[a-zA-Z]{2,}(?: [a-zA-Z]+)*$/;

const profileSchema = z.object({
  firstName: z.string().trim().regex(nameRe, "Enter a valid first name"),
  lastName: optional(z.string().trim().regex(nameRe, "Enter a valid last name")),
  birthdate: optional(z.iso.date("Enter a valid birthdate")),
  gender: z.enum(["", "male", "female", "other"]),
  contact: optional(z.string().regex(/^\d{10}$/, "Contact must be 10 digits")),
  address: z.string().trim().max(300),
  city: optional(z.string().trim().regex(/^[a-zA-Z]+(?:[\s-][a-zA-Z]+)*$/, "Enter a valid city")),
  state: z.enum(["", ...INDIAN_STATES]),
  pincode: optional(z.string().regex(/^\d{6}$/, "Pincode must be 6 digits")),
});

export async function updateProfileAction(_prev, formData) {
  const session = await getSession();
  if (!session) return { error: "Please log in first" };
  const parsed = profileSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  await db
    .update(schema.users)
    .set({ ...parsed.data, updatedAt: new Date() })
    .where(eq(schema.users.id, session.userId));
  revalidatePath("/", "layout");
  return { ok: true, message: "Profile updated" };
}

export async function updateAvatarAction(dataUrl) {
  const session = await getSession();
  if (!session) return { error: "Please log in first" };
  const error = validateImageDataUrl(dataUrl);
  if (error) return { error };
  await db
    .update(schema.users)
    .set({ imageUrl: dataUrl, updatedAt: new Date() })
    .where(eq(schema.users.id, session.userId));
  revalidatePath("/", "layout");
  return { ok: true, message: "Profile photo updated" };
}
