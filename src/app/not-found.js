import Link from "next/link";
import { buttonClass } from "@/components/ui";

export default function NotFound() {
  return (
    <div className="relative isolate flex min-h-[80vh] flex-col items-center justify-center px-4 text-center">
      <div className="absolute left-1/2 top-1/3 -z-10 h-72 w-72 -translate-x-1/2 rounded-full bg-brand-600/25 blur-[100px]" />
      <p className="font-display text-7xl font-bold text-gradient">404</p>
      <h1 className="mt-4 text-2xl font-bold">This page went to the moon</h1>
      <p className="mt-2 text-slate-400">We couldn&apos;t find what you were looking for.</p>
      <Link href="/" className={buttonClass({ className: "mt-8" })}>
        Back to home
      </Link>
    </div>
  );
}
