"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { logoutAction } from "@/actions/auth";
import Avatar from "./Avatar";
import Logo from "./Logo";
import { buttonClass, cx } from "./ui";

const NAV = [
  { href: "/", label: "Home" },
  { href: "/dashboard", label: "Markets" },
  { href: "/blog", label: "Blog" },
  { href: "/contact", label: "Contact" },
];

export default function Header({ user }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    setMenuOpen(false);
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onClick = (e) => !menuRef.current?.contains(e.target) && setMenuOpen(false);
    const onKey = (e) => e.key === "Escape" && setMenuOpen(false);
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  if (pathname === "/login" || pathname === "/register") return null;

  const isActive = (href) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <header className="sticky top-0 z-50 border-b border-white/[0.06] bg-ink-950/75 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Logo />

        <nav className="hidden items-center gap-1 rounded-full bg-white/[0.03] p-1 ring-1 ring-white/[0.06] md:flex">
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href === "/dashboard" && !user ? "/login" : n.href}
              className={cx(
                "rounded-full px-4 py-1.5 text-sm font-medium transition",
                isActive(n.href) ? "bg-white/10 text-white" : "text-slate-400 hover:text-white",
              )}
            >
              {n.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          {user ? (
            <div className="relative" ref={menuRef}>
              <button
                onClick={() => setMenuOpen(!menuOpen)}
                className="flex items-center gap-2.5 rounded-full py-1 pl-1 pr-3 ring-1 ring-white/10 transition hover:bg-white/5 cursor-pointer"
                aria-haspopup="menu"
                aria-expanded={menuOpen}
              >
                <Avatar src={user.imageUrl} name={user.name} className="h-7 w-7 text-xs" />
                <span className="hidden max-w-[9rem] truncate text-sm font-medium capitalize text-slate-200 sm:block">{user.name}</span>
                <svg viewBox="0 0 20 20" className="h-4 w-4 text-slate-400" fill="currentColor" aria-hidden>
                  <path d="M5.5 7.5 10 12l4.5-4.5" stroke="currentColor" strokeWidth="1.5" fill="none" />
                </svg>
              </button>
              {menuOpen && (
                <div role="menu" className="absolute right-0 mt-2 w-56 animate-fade-up overflow-hidden rounded-2xl border border-white/10 bg-ink-850 p-1.5 shadow-2xl shadow-black/50">
                  <div className="px-3 py-2">
                    <p className="text-xs text-slate-500">Signed in as</p>
                    <p className="truncate text-sm font-semibold capitalize text-white">{user.name}</p>
                  </div>
                  <div className="my-1 h-px bg-white/5" />
                  {[
                    ["/dashboard", "Markets"],
                    ["/profile", "Profile"],
                    ["/profile?tab=wallet", "Wallet"],
                  ].map(([href, label]) => (
                    <Link key={href} href={href} role="menuitem" className="block rounded-lg px-3 py-2 text-sm text-slate-300 hover:bg-white/5 hover:text-white">
                      {label}
                    </Link>
                  ))}
                  <div className="my-1 h-px bg-white/5" />
                  <form action={logoutAction}>
                    <button type="submit" role="menuitem" className="w-full rounded-lg px-3 py-2 text-left text-sm text-rose-300 hover:bg-rose-500/10 cursor-pointer">
                      Sign out
                    </button>
                  </form>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link href="/login" className={buttonClass({ variant: "ghost", size: "sm", className: "hidden sm:inline-flex" })}>
                Log in
              </Link>
              <Link href="/register" className={buttonClass({ size: "sm" })}>
                Get started
              </Link>
            </>
          )}
          <button
            className="ml-1 flex h-9 w-9 items-center justify-center rounded-lg text-slate-300 ring-1 ring-white/10 md:hidden cursor-pointer"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle navigation"
            aria-expanded={mobileOpen}
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              {mobileOpen ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav className="border-t border-white/5 px-4 py-3 md:hidden">
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href === "/dashboard" && !user ? "/login" : n.href}
              className={cx("block rounded-lg px-3 py-2.5 text-sm font-medium", isActive(n.href) ? "bg-white/10 text-white" : "text-slate-400")}
            >
              {n.label}
            </Link>
          ))}
          {!user && (
            <Link href="/login" className="block rounded-lg px-3 py-2.5 text-sm font-medium text-slate-400">
              Log in
            </Link>
          )}
        </nav>
      )}
    </header>
  );
}
