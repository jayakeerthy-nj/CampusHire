import { AlertTriangle, Inbox, Loader2, RefreshCw } from "lucide-react";
import Button from "./Button";

export function Spinner({ size = 20, className = "text-brand-600" }) {
  return <Loader2 size={size} className={`animate-spin ${className}`} />;
}

export function LoadingBlock({ label = "Loading workspace…" }) {
  return (
    <div className="flex min-h-[280px] flex-col items-center justify-center gap-3">
      <Spinner size={26} />
      <p className="text-sm font-medium text-slate-500">{label}</p>
    </div>
  );
}

export function PageLoading() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50">
      <div className="flex flex-col items-center gap-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-[#11141c] text-brand-400 shadow-lift">
          <Spinner size={22} className="text-brand-400" />
        </div>
        <p className="text-sm font-medium text-slate-500">Loading CampusHire…</p>
      </div>
    </div>
  );
}

export function EmptyState({ icon: Icon = Inbox, title, description, action, className = "" }) {
  return (
    <div className={`flex flex-col items-center justify-center px-6 py-14 text-center ${className}`}>
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
        <Icon size={22} />
      </div>
      <h3 className="mt-3.5 font-display text-sm font-bold text-slate-800">{title}</h3>
      {description && <p className="mt-1 max-w-sm text-[13px] text-slate-500">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function ErrorState({ error, onRetry, className = "" }) {
  return (
    <div className={`flex flex-col items-center justify-center px-6 py-14 text-center ${className}`}>
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-500/15 text-rose-300">
        <AlertTriangle size={22} />
      </div>
      <h3 className="mt-3.5 font-display text-sm font-bold text-slate-800">Could not load data</h3>
      <p className="mt-1 max-w-md text-[13px] text-slate-500">
        {error?.message || "Please check that the API server is running and try again."}
      </p>
      {onRetry && (
        <Button variant="secondary" size="sm" className="mt-4" icon={RefreshCw} onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  );
}

export function Skeleton({ className = "" }) {
  return <div className={`animate-pulse rounded-lg bg-slate-100 ${className}`} />;
}

export function TableSkeleton({ rows = 5, cols = 4 }) {
  return (
    <div className="divide-y divide-slate-100">
      {Array.from({ length: rows }).map((_, rowIndex) => (
        <div key={rowIndex} className="flex items-center gap-4 px-5 py-4">
          {Array.from({ length: cols }).map((__, colIndex) => (
            <Skeleton
              key={colIndex}
              className={`h-3.5 ${colIndex === 0 ? "w-44" : "w-24"}`}
            />
          ))}
        </div>
      ))}
    </div>
  );
}
