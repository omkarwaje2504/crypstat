const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 });

export function formatInr(value) {
  const n = Number(value);
  if (value === null || value === undefined || value === "" || Number.isNaN(n)) return "—";
  return inr.format(n);
}

export function formatQty(value) {
  const n = Number(value);
  if (Number.isNaN(n)) return "—";
  return n.toLocaleString("en-IN", { maximumFractionDigits: 8 });
}

export function formatCompact(n) {
  const v = Number(n);
  if (n === null || n === undefined || Number.isNaN(v)) return "—";
  if (Math.abs(v) < 1e3) return v.toFixed(0);
  if (Math.abs(v) < 1e6) return +(v / 1e3).toFixed(1) + " K";
  if (Math.abs(v) < 1e9) return +(v / 1e6).toFixed(1) + " M";
  if (Math.abs(v) < 1e12) return +(v / 1e9).toFixed(1) + " B";
  return +(v / 1e12).toFixed(1) + " T";
}

export function formatPercent(n) {
  const v = Number(n);
  if (n === null || n === undefined || Number.isNaN(v)) return "—";
  return `${v.toFixed(2)} %`;
}

export function formatDateTime(d) {
  if (!d) return "";
  return new Date(d).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" });
}

export function formatDate(d) {
  if (!d) return "";
  return new Date(d).toLocaleDateString("en-IN", { dateStyle: "long", timeZone: "Asia/Kolkata" });
}
