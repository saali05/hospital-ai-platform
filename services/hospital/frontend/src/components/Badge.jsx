import React from "react";

const Badge = ({ children, variant = "info", dot = false, className = "" }) => {
  const variants = {
    info:     "bg-primary-50   text-primary-700  border-primary-100 shadow-sm",
    success:  "bg-success-50   text-success-700  border-success-100 shadow-sm",
    warning:  "bg-warning-50   text-warning-700  border-warning-100 shadow-sm",
    danger:   "bg-danger-50    text-danger-700   border-danger-100 shadow-sm",
    slate:    "bg-slate-50     text-slate-600    border-slate-200 shadow-sm",
    purple:   "bg-purple-50    text-purple-700   border-purple-100 shadow-sm",
    indigo:   "bg-indigo-50    text-indigo-700   border-indigo-100 shadow-sm",
  };

  const dotColors = {
    info:    "bg-primary-500",
    success: "bg-success-500",
    warning: "bg-warning-500",
    danger:  "bg-danger-500",
    slate:   "bg-slate-400",
    purple:  "bg-purple-500",
    indigo:  "bg-indigo-500",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold border tracking-wide whitespace-nowrap transition-colors duration-200 ${variants[variant] ?? variants.slate} ${className}`}
    >
      {dot && (
        <span className={`inline-block w-1.5 h-1.5 rounded-full shrink-0 ${dotColors[variant] ?? dotColors.slate}`} />
      )}
      {children}
    </span>
  );
};

export default Badge;
