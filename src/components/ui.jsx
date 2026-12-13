// Shared Tailwind primitives. No client hooks here, so these work in server and client components.

export const cx = (...c) => c.filter(Boolean).join(" ");

const btnBase =
  "inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-all duration-150 cursor-pointer select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-400 disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.98]";

const btnVariants = {
  primary: "bg-gradient-to-r from-brand-500 to-brand-600 text-white shadow-lg shadow-brand-600/25 hover:from-brand-400 hover:to-brand-500",
  secondary: "bg-white/5 text-slate-100 ring-1 ring-inset ring-white/10 hover:bg-white/10",
  ghost: "text-slate-300 hover:text-white hover:bg-white/5",
  success: "bg-emerald-500 text-ink-950 hover:bg-emerald-400 shadow-lg shadow-emerald-500/20",
  danger: "bg-rose-500 text-white hover:bg-rose-400 shadow-lg shadow-rose-500/20",
  soft_danger: "bg-rose-500/10 text-rose-300 ring-1 ring-inset ring-rose-500/20 hover:bg-rose-500/20",
  soft_success: "bg-emerald-500/10 text-emerald-300 ring-1 ring-inset ring-emerald-500/20 hover:bg-emerald-500/20",
};

const btnSizes = {
  sm: "h-8 px-3 text-xs",
  md: "h-10 px-4 text-sm",
  lg: "h-12 px-6 text-base",
};

export function buttonClass({ variant = "primary", size = "md", className } = {}) {
  return cx(btnBase, btnVariants[variant], btnSizes[size], className);
}

export function Button({ variant, size, className, type = "button", ...props }) {
  return <button type={type} className={buttonClass({ variant, size, className })} {...props} />;
}

export const inputClass =
  "block w-full rounded-xl bg-ink-900/80 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 ring-1 ring-inset ring-white/10 transition focus:outline-none focus:ring-2 focus:ring-brand-500 disabled:opacity-60 disabled:cursor-not-allowed [&:user-invalid]:ring-rose-500/70";

export function Input({ className, ...props }) {
  return <input className={cx(inputClass, className)} {...props} />;
}

export function Select({ className, children, ...props }) {
  return (
    <select className={cx(inputClass, "appearance-none bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 20 20%22 fill=%22%2394a3b8%22><path d=%22M5.5 7.5 10 12l4.5-4.5%22 stroke=%22%2394a3b8%22 stroke-width=%221.5%22 fill=%22none%22/></svg>')] bg-[length:1.25rem] bg-[right_0.75rem_center] bg-no-repeat pr-10", className)} {...props}>
      {children}
    </select>
  );
}

export function Field({ label, hint, className, children, htmlFor }) {
  return (
    <div className={cx("space-y-1.5", className)}>
      {label && (
        <label htmlFor={htmlFor} className="block text-sm font-medium text-slate-300">
          {label}
        </label>
      )}
      {children}
      {hint && <p className="text-xs text-slate-500">{hint}</p>}
    </div>
  );
}

export function Card({ className, children, ...props }) {
  return (
    <div className={cx("rounded-2xl border border-white/[0.07] bg-ink-850/80 backdrop-blur-sm", className)} {...props}>
      {children}
    </div>
  );
}

const badgeTones = {
  neutral: "bg-white/5 text-slate-300 ring-white/10",
  brand: "bg-brand-500/10 text-brand-300 ring-brand-500/25",
  up: "bg-emerald-500/10 text-emerald-300 ring-emerald-500/25",
  down: "bg-rose-500/10 text-rose-300 ring-rose-500/25",
  warn: "bg-amber-500/10 text-amber-300 ring-amber-500/25",
};

export function Badge({ tone = "neutral", className, children }) {
  return (
    <span className={cx("inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset capitalize", badgeTones[tone], className)}>
      {children}
    </span>
  );
}

export function Alert({ tone = "error", children }) {
  if (!children) return null;
  const cls =
    tone === "success"
      ? "bg-emerald-500/10 text-emerald-300 ring-emerald-500/20"
      : tone === "info"
        ? "bg-brand-500/10 text-brand-300 ring-brand-500/20"
        : "bg-rose-500/10 text-rose-300 ring-rose-500/20";
  return (
    <p role={tone === "error" ? "alert" : "status"} className={cx("rounded-xl px-3.5 py-2.5 text-sm ring-1 ring-inset", cls)}>
      {children}
    </p>
  );
}

export function Container({ className, children }) {
  return <div className={cx("mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8", className)}>{children}</div>;
}

export function PageHeader({ eyebrow, title, description, actions }) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="space-y-2">
        {eyebrow && <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-300">{eyebrow}</p>}
        <h1 className="text-3xl font-bold sm:text-4xl">{title}</h1>
        {description && <p className="max-w-2xl text-slate-400">{description}</p>}
      </div>
      {actions && <div className="flex gap-3">{actions}</div>}
    </div>
  );
}

export function Change({ value, className }) {
  const n = Number(value);
  if (value === null || value === undefined || Number.isNaN(n)) return <span className={cx("text-slate-500", className)}>—</span>;
  const up = n >= 0;
  return (
    <span className={cx("inline-flex items-center gap-0.5 font-semibold tabular-nums", up ? "text-emerald-400" : "text-rose-400", className)}>
      <svg viewBox="0 0 12 12" className={cx("h-3 w-3", !up && "rotate-180")} fill="currentColor" aria-hidden>
        <path d="M6 2.5 10 8.5H2z" />
      </svg>
      {Math.abs(n).toFixed(2)}%
    </span>
  );
}

export function Spinner({ className }) {
  return <span className={cx("inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-r-transparent", className)} aria-hidden />;
}

export function EmptyState({ title, children }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 py-14 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/5 ring-1 ring-white/10">
        <svg viewBox="0 0 24 24" className="h-6 w-6 text-slate-500" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M3 7h18M3 12h18M3 17h10" strokeLinecap="round" />
        </svg>
      </div>
      <p className="font-medium text-slate-200">{title}</p>
      {children && <p className="text-sm text-slate-500">{children}</p>}
    </div>
  );
}
