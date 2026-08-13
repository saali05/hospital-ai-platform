import React from "react";
import { Info } from "lucide-react";
import Button from "./Button";

const EmptyState = ({
  title       = "Nothing here yet",
  description = "No records match your current search or filters.",
  icon: Icon  = Info,
  action,
  compact = false,
}) => {
  return (
    <div
      className={`flex flex-col items-center justify-center text-center ${
        compact ? "py-8 px-4" : "py-16 px-6"
      }`}
      role="status"
      aria-label={title}
    >
      {/* Icon ring */}
      <div
        className={`rounded-full bg-slate-100 flex items-center justify-center mb-4 transition-all ${
          compact ? "p-4" : "p-5"
        }`}
      >
        <Icon
          className={`text-slate-400 ${compact ? "h-7 w-7" : "h-10 w-10"}`}
          strokeWidth={1.5}
          aria-hidden="true"
        />
      </div>

      <h3
        className={`font-bold text-slate-800 ${compact ? "text-sm" : "text-base"}`}
      >
        {title}
      </h3>
      <p
        className={`text-slate-500 mt-1.5 max-w-xs leading-relaxed ${
          compact ? "text-xs" : "text-sm"
        }`}
      >
        {description}
      </p>

      {action && <div className="mt-5">{action}</div>}
    </div>
  );
};

export default EmptyState;
