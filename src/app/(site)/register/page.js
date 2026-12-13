import { redirect } from "next/navigation";
import AuthShell from "@/components/auth/AuthShell";
import RegisterForm from "@/components/auth/RegisterForm";
import { getSession } from "@/lib/session";

export const metadata = { title: "Register" };

export default async function RegisterPage() {
  if (await getSession()) redirect("/dashboard");
  return (
    <AuthShell title="Create your account" subtitle="Start your crypto journey with us. It only takes a minute.">
      <RegisterForm />
    </AuthShell>
  );
}
