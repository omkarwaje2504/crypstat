/* eslint-disable @next/next/no-img-element -- avatars are user-uploaded data URLs */
import { cx } from "./ui";

export default function Avatar({ src, name = "", className = "h-8 w-8" }) {
  if (src) return <img src={src} alt={name || "User"} className={cx(className, "rounded-full object-cover ring-2 ring-white/10")} />;
  return (
    <span className={cx(className, "rounded-full bg-gradient-to-br from-brand-500 to-accent-400 text-white flex items-center justify-center font-semibold uppercase ring-2 ring-white/10")}>
      {(name || "U").charAt(0)}
    </span>
  );
}
