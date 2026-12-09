import { APPLICATION_TONES, JOB_TONES } from "../../lib/constants";

const TONES = {
  neutral: "bg-white/5 text-slate-300 border border-white/10",
  brand: "bg-brand-500/10 text-brand-300 border border-brand-500/25",
  emerald: "bg-emerald-500/10 text-emerald-300 border border-emerald-500/25",
  rose: "bg-rose-500/10 text-rose-300 border border-rose-500/25",
  amber: "bg-amber-500/10 text-amber-300 border border-amber-500/25",
};

// Legacy hues collapse onto the quiet palette so only meaning carries colour.
const ALIASES = {
  sky: "neutral",
  slate: "neutral",
  violet: "brand",
  indigo: "brand",
};

export default function Badge({ children, tone = "neutral", dot = false, className = "" }) {
  const resolved = ALIASES[tone] || tone;
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-2 py-0.5 text-[11px] font-medium ${
        TONES[resolved] || TONES.neutral
      } ${className}`}
    >
      {dot && <span className="h-1.5 w-1.5 rounded-full bg-current opacity-80" />}
      {children}
    </span>
  );
}

export function StatusBadge({ status, className = "" }) {
  return (
    <Badge tone={APPLICATION_TONES[status] || "neutral"} dot className={className}>
      {status || "—"}
    </Badge>
  );
}

export function JobStatusBadge({ status }) {
  return (
    <Badge tone={JOB_TONES[status] || "neutral"} dot>
      {status}
    </Badge>
  );
}

export function EligibilityBadge({ eligible, compact = false }) {
  return (
    <Badge tone={eligible ? "emerald" : "rose"} dot>
      {eligible ? "Eligible" : compact ? "Ineligible" : "Not Eligible"}
    </Badge>
  );
}

