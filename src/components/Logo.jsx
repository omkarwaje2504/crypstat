import Link from "next/link";
import { cx } from "./ui";

export function LogoMark({ className = "h-8 w-8" }) {
  return (
    <span className={cx("relative inline-flex items-center justify-center rounded-xl bg-gradient-to-br from-brand-400 via-brand-600 to-accent-400 shadow-lg shadow-brand-600/30", className)}>
      <svg viewBox="0 0 24 24" className="h-1/2 w-1/2 text-white" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M4 16l5-5 4 4 7-8" />
      </svg>
    </span>
  );
}

export default function Logo({ className, href = "/", size = "md" }) {
  return (
    <Link href={href} className={cx("inline-flex items-center gap-2.5 font-display font-bold tracking-tight text-white", size === "lg" ? "text-2xl" : "text-lg", className)}>
      <LogoMark className={size === "lg" ? "h-10 w-10" : "h-8 w-8"} />
      <span>
        Cryp<span className="text-gradient">stat</span>
      </span>
    </Link>
  );
}
