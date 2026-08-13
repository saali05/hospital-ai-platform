import React from "react";

const Loader = ({ size = "md", color = "primary", className = "", text }) => {
  const sizeClasses = {
    sm: "h-8 w-8",
    md: "h-12 w-12",
    lg: "h-16 w-16",
  };

  const iconClasses = {
    sm: "h-4 w-4",
    md: "h-6 w-6",
    lg: "h-8 w-8",
  };

  const colorClasses = {
    primary: "text-primary-500 bg-primary-50 border-primary-100",
    white:   "text-white bg-white/20 border-white/30",
    slate:   "text-slate-500 bg-slate-100 border-slate-200",
  };

  return (
    <div className={`flex flex-col items-center justify-center gap-3 ${className}`} role="status" aria-label="loading">
      <div className="relative flex items-center justify-center">
        {/* Outer glowing ring */}
        <div className={`absolute inset-0 rounded-full border-2 ${colorClasses[color]} opacity-20 animate-ping`} />
        
        {/* Inner spinning ring */}
        <div className={`absolute inset-0 rounded-full border-2 border-transparent border-t-current border-r-current animate-spin opacity-40 ${colorClasses[color].split(" ")[0]}`} />
        
        {/* Center circle & icon */}
        <div className={`relative flex items-center justify-center rounded-full border shadow-sm ${sizeClasses[size]} ${colorClasses[color]}`}>
          <svg className={`animate-pulse ${iconClasses[size]} shrink-0`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
          </svg>
        </div>
      </div>
      {text && <p className="text-sm font-semibold text-slate-500 animate-pulse">{text}</p>}
    </div>
  );
};

export default Loader;
