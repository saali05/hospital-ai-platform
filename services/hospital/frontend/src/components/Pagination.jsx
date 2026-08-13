import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

const Pagination = ({ currentPage, totalPages, onPageChange, className = "" }) => {
  if (totalPages <= 1) return null;

  // Build page window (show up to 5 page buttons)
  const buildPages = () => {
    const pages = [];
    const delta = 2;
    const left = Math.max(1, currentPage - delta);
    const right = Math.min(totalPages, currentPage + delta);

    for (let p = left; p <= right; p++) pages.push(p);

    if (left > 2) pages.unshift("...");
    if (left > 1) pages.unshift(1);
    if (right < totalPages - 1) pages.push("...");
    if (right < totalPages) pages.push(totalPages);

    return pages;
  };

  const pages = buildPages();

  const btnBase =
    "inline-flex items-center justify-center h-8 min-w-[2rem] px-2 rounded-lg text-xs font-semibold transition-all duration-150 focus-visible:ring-2 focus-visible:ring-primary-400 focus-visible:ring-offset-1";

  return (
    <div
      className={`flex items-center justify-between gap-2 pt-4 mt-4 border-t border-slate-100 ${className}`}
      role="navigation"
      aria-label="Pagination"
    >
      {/* Left info */}
      <p className="text-xs text-slate-400 hidden sm:block">
        Page <span className="font-bold text-slate-600">{currentPage}</span> of{" "}
        <span className="font-bold text-slate-600">{totalPages}</span>
      </p>

      {/* Page buttons */}
      <div className="flex items-center gap-1">
        {/* Prev */}
        <button
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
          aria-label="Previous page"
          className={`${btnBase} bg-white border border-slate-200 text-slate-500 hover:bg-slate-50 hover:border-slate-300 disabled:opacity-40 disabled:cursor-not-allowed`}
        >
          <ChevronLeft className="h-3.5 w-3.5" />
        </button>

        {/* Numbered pages (hidden on mobile) */}
        <div className="hidden sm:flex items-center gap-1">
          {pages.map((p, i) =>
            p === "..." ? (
              <span key={`dots-${i}`} className="px-1 text-slate-400 text-xs select-none">…</span>
            ) : (
              <button
                key={p}
                onClick={() => onPageChange(p)}
                aria-label={`Go to page ${p}`}
                aria-current={p === currentPage ? "page" : undefined}
                className={`${btnBase} ${
                  p === currentPage
                    ? "bg-primary-500 text-white shadow-sm shadow-primary-500/20 border border-primary-500"
                    : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 hover:border-slate-300"
                }`}
              >
                {p}
              </button>
            )
          )}
        </div>

        {/* Mobile page indicator */}
        <span className="sm:hidden text-xs font-semibold text-slate-600 px-2">
          {currentPage} / {totalPages}
        </span>

        {/* Next */}
        <button
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          aria-label="Next page"
          className={`${btnBase} bg-white border border-slate-200 text-slate-500 hover:bg-slate-50 hover:border-slate-300 disabled:opacity-40 disabled:cursor-not-allowed`}
        >
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
};

export default Pagination;
