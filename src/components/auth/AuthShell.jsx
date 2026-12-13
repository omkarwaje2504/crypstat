import Image from "next/image";
import Logo from "../Logo";
import pc from "@/assets/pc.png";

export default function AuthShell({ title, subtitle, children }) {
  return (
    <div className="flex min-h-[calc(100vh-28px)] flex-col">
      <div className="grid flex-1 lg:grid-cols-2">
        <div className="relative hidden overflow-hidden border-r border-white/5 bg-ink-900 lg:flex lg:flex-col lg:justify-between lg:p-12">
          <div className="bg-grid absolute inset-0 [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_75%)]" />
          <div className="absolute -left-20 top-1/3 h-96 w-96 rounded-full bg-brand-600/30 blur-[110px]" />
          <div className="absolute bottom-0 right-0 h-72 w-72 rounded-full bg-accent-400/15 blur-[100px]" />
          <Logo className="relative" />
          <div className="relative space-y-8">
            <Image src={pc} alt="" priority className="h-auto w-full max-w-lg drop-shadow-2xl" />
            <blockquote className="max-w-md space-y-3">
              <p className="font-display text-2xl font-semibold text-white">“Be the super hero of the crypto world.”</p>
              <p className="text-sm text-slate-400">Market prices, market caps and charts for ten top coins, all in one place.</p>
            </blockquote>
          </div>
        </div>

        <div className="flex items-center justify-center px-4 py-12 sm:px-8">
          <div className="w-full max-w-md animate-fade-up space-y-8">
            <div className="space-y-2">
              <Logo className="mb-8 lg:hidden" />
              <h1 className="text-3xl font-bold">{title}</h1>
              <p className="text-slate-400">{subtitle}</p>
            </div>
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
