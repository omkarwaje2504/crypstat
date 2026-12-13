import Link from "next/link";
import { Suspense } from "react";
import { logoutAction } from "@/actions/auth";
import { requireAdmin } from "@/lib/session";
import AdminNav from "@/components/admin/AdminNav";
import Avatar from "@/components/Avatar";
import Logo from "@/components/Logo";
import { buttonClass } from "@/components/ui";

export default async function AdminLayout({ children }) {
  const admin = await requireAdmin();
  return (
    <div className="mx-auto flex min-h-[calc(100vh-28px)] max-w-[1600px] flex-col lg:flex-row">
      <aside className="border-b border-white/[0.06] bg-ink-900/60 p-4 lg:sticky lg:top-0 lg:h-[calc(100vh-28px)] lg:w-64 lg:shrink-0 lg:border-b-0 lg:border-r lg:p-5">
        <div className="flex items-center justify-between lg:block">
          <Logo href="/admin/dashboard" />
          <span className="rounded-md bg-brand-500/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-brand-300 lg:mt-3 lg:inline-block">Admin</span>
        </div>
        <div className="mt-4 lg:mt-8">
          <Suspense fallback={null}>
            <AdminNav />
          </Suspense>
        </div>
        <div className="mt-8 hidden space-y-3 border-t border-white/5 pt-5 lg:block">
          <div className="flex items-center gap-3">
            <Avatar src={admin.imageUrl} name={admin.firstName} className="h-9 w-9 text-sm" />
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-white">{admin.firstName || "Admin"}</p>
              <p className="truncate text-xs text-slate-500">{admin.email}</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Link href="/" className={buttonClass({ variant: "secondary", size: "sm", className: "flex-1" })}>
              View site
            </Link>
            <form action={logoutAction} className="flex-1">
              <button type="submit" className={buttonClass({ variant: "soft_danger", size: "sm", className: "w-full" })}>
                Log out
              </button>
            </form>
          </div>
        </div>
      </aside>
      <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-10">{children}</main>
    </div>
  );
}
