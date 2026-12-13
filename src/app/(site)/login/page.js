import { redirect } from "next/navigation";
import AuthShell from "@/components/auth/AuthShell";
import LoginForm from "@/components/auth/LoginForm";
import { getSession } from "@/lib/session";

export const metadata = { title: "Login" };

export default async function LoginPage({ searchParams }) {
  if (await getSession()) redirect("/dashboard");
  const { passwordChanged } = await searchParams;
  return (
    <AuthShell title="Welcome back" subtitle="Happy to see you again. Log in to your account.">
      <LoginForm notice={passwordChanged ? "Password changed successfully! Please log in again." : null} />
    </AuthShell>
  );
}
