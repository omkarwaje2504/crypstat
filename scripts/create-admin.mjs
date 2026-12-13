// Creates an admin account, or promotes an existing user and resets their password.
// Usage: npm run create-admin -- admin@example.com "a-strong-password"
import bcrypt from "bcryptjs";
import { neon } from "@neondatabase/serverless";

const [email, password] = process.argv.slice(2);
if (!email || !password || password.length < 8) {
  console.error('Usage: npm run create-admin -- <email> "<password, 8+ chars>"');
  process.exit(1);
}

const sql = neon(process.env.DATABASE_URL);
const hash = await bcrypt.hash(password, 12);
const rows = await sql`
  insert into users (email, password_hash, role, first_name)
  values (${email.toLowerCase()}, ${hash}, 'admin', 'Admin')
  on conflict (email) do update set role = 'admin', password_hash = excluded.password_hash, updated_at = now()
  returning id, email, role`;
console.log("Admin ready:", rows[0].email);
