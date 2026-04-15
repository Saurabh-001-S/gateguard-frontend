import { ReactNode } from "react";
import { ApprovalStatus, StudentStatus } from "../types";

// ── Badge ─────────────────────────────────────────────────────────────────────
const badgeStyles: Record<string, string> = {
  PENDING:      "bg-amber-50  text-amber-800  border-amber-200",
  APPROVED:     "bg-green-50  text-green-800  border-green-200",
  AUTO_APPROVED:"bg-blue-50   text-blue-800   border-blue-200",
  REJECTED:     "bg-red-50    text-red-800    border-red-200",
  INSIDE:       "bg-green-50  text-green-800  border-green-200",
  OUTSIDE:      "bg-orange-50 text-orange-800 border-orange-200",
  SUSPICIOUS:   "bg-red-50    text-red-700    border-red-200",
};

export function Badge({ label }: { label: string }) {
  const cls = badgeStyles[label] ?? "bg-gray-50 text-gray-700 border-gray-200";
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${cls}`}>
      {label.replace("_", " ")}
    </span>
  );
}

// ── Card ──────────────────────────────────────────────────────────────────────
export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`bg-white border border-gray-100 rounded-xl shadow-sm ${className}`}>
      {children}
    </div>
  );
}

// ── Stat card ─────────────────────────────────────────────────────────────────
export function StatCard({
  label, value, sub, accent,
}: { label: string; value: number | string; sub?: string; accent?: string }) {
  return (
    <div className="bg-gray-50 rounded-xl p-4">
      <p className="text-xs text-gray-500 mb-1">{label}</p>
      <p className={`text-2xl font-medium ${accent ?? "text-gray-900"}`}>{value}</p>
      {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
    </div>
  );
}

// ── Button ────────────────────────────────────────────────────────────────────
interface ButtonProps {
  onClick?: () => void;
  disabled?: boolean;
  loading?: boolean;
  variant?: "primary" | "danger" | "ghost";
  children: ReactNode;
  className?: string;
  type?: "button" | "submit";
}

const btnVariants = {
  primary: "bg-indigo-600 hover:bg-indigo-700 text-white border-indigo-600",
  danger:  "bg-red-50 hover:bg-red-100 text-red-700 border-red-200",
  ghost:   "bg-white hover:bg-gray-50 text-gray-700 border-gray-200",
};

export function Button({
  onClick, disabled, loading, variant = "ghost", children, className = "", type = "button",
}: ButtonProps) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-sm
        transition-all active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed
        ${btnVariants[variant]} ${className}`}
    >
      {loading ? <Spinner size={14} /> : null}
      {children}
    </button>
  );
}

// ── Spinner ───────────────────────────────────────────────────────────────────
export function Spinner({ size = 20 }: { size?: number }) {
  return (
    <svg
      width={size} height={size} viewBox="0 0 24 24" fill="none"
      className="animate-spin text-current"
    >
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" strokeOpacity="0.2" />
      <path d="M12 2a10 10 0 0 1 10 10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

// ── Empty state ───────────────────────────────────────────────────────────────
export function Empty({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-gray-400">
      <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <rect x="3" y="3" width="18" height="18" rx="3"/>
        <path d="M9 9h6M9 13h4"/>
      </svg>
      <p className="mt-3 text-sm">{message}</p>
    </div>
  );
}

// ── Status dot ────────────────────────────────────────────────────────────────
export function StatusDot({ status }: { status: StudentStatus }) {
  return (
    <span className={`inline-block w-2 h-2 rounded-full mr-1.5
      ${status === "INSIDE" ? "bg-green-500" : "bg-orange-400"}`}
    />
  );
}

// ── Approval badge shorthand ──────────────────────────────────────────────────
export function ApprovalBadge({ status }: { status: ApprovalStatus }) {
  return <Badge label={status} />;
}
