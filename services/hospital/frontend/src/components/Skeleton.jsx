import React from "react";

/* ─── Skeleton block ──────────────────────────────────────────── */
const Skeleton = ({ className = "", variant = "text" }) => {
  const base = "skeleton-shimmer rounded animate-none";
  const variants = {
    text:   "h-3 w-full rounded",
    title:  "h-5 w-2/3 rounded",
    circle: "rounded-full shrink-0",
    rect:   "rounded-xl",
    badge:  "h-5 w-16 rounded-full",
  };
  return (
    <div className={`${base} ${variants[variant] || ""} ${className}`} aria-hidden="true" />
  );
};

/* ─── Table skeleton ──────────────────────────────────────────── */
export const TableSkeleton = ({ rows = 5, cols = 4 }) => (
  <div className="w-full flex flex-col py-1" role="status" aria-label="Loading data">
    {/* Header row */}
    <div className="flex gap-4 px-6 py-3.5 border-b border-slate-100">
      {Array.from({ length: cols }).map((_, i) => (
        <Skeleton key={i} variant="text" className={`h-3.5 ${i === 0 ? "w-1/4" : "w-1/6"}`} />
      ))}
    </div>
    {/* Data rows */}
    {Array.from({ length: rows }).map((_, r) => (
      <div key={r} className="flex gap-4 px-6 py-4 border-b border-slate-50">
        {Array.from({ length: cols }).map((_, c) => (
          <Skeleton key={c} variant="text" className={c === 0 ? "w-1/4" : "w-1/6"} />
        ))}
      </div>
    ))}
    <span className="sr-only">Loading...</span>
  </div>
);

/* ─── Card skeleton ───────────────────────────────────────────── */
export const CardSkeleton = () => (
  <div className="bg-white border border-slate-100 rounded-2xl p-5 flex flex-col gap-4 shadow-card" role="status" aria-label="Loading card">
    <div className="flex gap-3 items-center">
      <Skeleton variant="circle" className="h-10 w-10" />
      <div className="flex-1 flex flex-col gap-2">
        <Skeleton variant="title" className="h-4 w-3/5" />
        <Skeleton variant="text"  className="w-2/5 h-3" />
      </div>
    </div>
    <div className="flex flex-col gap-2">
      <Skeleton variant="text" className="h-3" />
      <Skeleton variant="text" className="w-5/6 h-3" />
      <Skeleton variant="text" className="w-3/4 h-3" />
    </div>
    <div className="flex gap-2 pt-1">
      <Skeleton variant="rect" className="h-8 flex-1" />
      <Skeleton variant="rect" className="h-8 flex-1" />
    </div>
    <span className="sr-only">Loading...</span>
  </div>
);

/* ─── Dashboard stat skeleton ─────────────────────────────────── */
export const StatCardSkeleton = () => (
  <div className="bg-white border border-slate-100 rounded-2xl p-5 flex items-center gap-4 shadow-card" role="status" aria-label="Loading stat">
    <Skeleton variant="circle" className="h-12 w-12" />
    <div className="flex-1 flex flex-col gap-2.5">
      <Skeleton variant="text" className="w-2/5 h-3" />
      <Skeleton variant="title" className="h-7 w-1/3" />
    </div>
    <span className="sr-only">Loading...</span>
  </div>
);

export default Skeleton;
