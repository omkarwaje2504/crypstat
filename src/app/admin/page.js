import { redirect } from "next/navigation";
import AdminLoginForm from "@/components/admin/AdminLoginForm";
import Logo from "@/components/Logo";
import { Card } from "@/components/ui";
import { getSession } from "@/lib/session";

export const metadata = { title: "Admin sign in" };

export default async function AdminLoginPage() {
  const session = await getSession();
  if (session?.role === "admin") redirect("/admin/dashboard");
  return (
    <div className="relative isolate flex min-h-[calc(100vh-28px)] items-center justify-center px-4 py-12">
      <div className="bg-grid absolute inset-0 -z-10 [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_70%)]" />
      <div className="absolute left-1/2 top-1/3 -z-10 h-80 w-80 -translate-x-1/2 rounded-full bg-brand-600/25 blur-[100px]" />
      <div className="w-full max-w-sm space-y-8">
        <div className="flex flex-col items-center gap-4 text-center">
          <Logo />
          <div>
            <h1 className="text-2xl font-bold">Admin console</h1>
            <p className="mt-1 text-sm text-slate-400">Sign in with an administrator account.</p>
          </div>
        </div>
        <Card className="p-6">
          <AdminLoginForm />
        </Card>
      </div>
    </div>
  );
}
