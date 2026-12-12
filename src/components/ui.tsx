import { ReactNode } from "react";

const TONE: Record<string, string> = {
  COMPLETED: "bg-good/10 text-good",
  PASSED: "bg-good/10 text-good",
  ACTIVE: "bg-good/10 text-good",
  PUBLISHED: "bg-good/10 text-good",
  IN_PROGRESS: "bg-brand-soft text-brand",
  QUIZ_PENDING: "bg-warn/10 text-warn",
  PENDING: "bg-warn/10 text-warn",
  DRAFT: "bg-warn/10 text-warn",
  FAILED: "bg-bad/10 text-bad",
  DEACTIVATED: "bg-bad/10 text-bad",
  NOT_STARTED: "bg-line text-muted",
  ARCHIVED: "bg-line text-muted",
  NONE: "bg-line text-muted",
};
export const Badge = ({ value }: { value: string }) => (
  <span
    className={`rounded px-2 py-0.5 text-xs font-medium ${TONE[value] || "bg-line text-muted"}`}
  >
    {value
      .replace(/_/g, " ")
      .toLowerCase()
      .replace(/^\w/, (c) => c.toUpperCase())}
  </span>
);

export const Bar = ({ value }: { value: number }) => (
  <div
    className="h-1.5 w-full rounded bg-line"
    role="progressbar"
    aria-valuenow={value}
    aria-valuemin={0}
    aria-valuemax={100}
  >
    <div className="h-1.5 rounded bg-brand" style={{ width: `${value}%` }} />
  </div>
);

export const Stat = ({ label, value }: { label: string; value: ReactNode }) => (
  <div className="panel">
    <div className="text-2xl font-semibold">{value}</div>
    <div className="mt-1 text-sm text-muted">{label}</div>
  </div>
);

export const Err = ({ msg }: { msg: string }) =>
  msg ? (
    <p role="alert" className="text-sm text-bad">
      {msg}
    </p>
  ) : null;
