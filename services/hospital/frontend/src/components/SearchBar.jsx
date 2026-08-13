import React from "react";
import { X, Search } from "lucide-react";

const SearchBar = React.forwardRef(
  (
    {
      value = "",
      onChange,
      onClear,
      placeholder = "Search...",
      className = "",
    },
    ref
  ) => {
    return (
      <div className={`relative flex items-center ${className}`}>
        <Search
          className="absolute left-3.5 h-4 w-4 text-slate-400 pointer-events-none"
          aria-hidden="true"
        />
        <input
          ref={ref}
          type="search"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          aria-label={placeholder}
          className={[
            "w-full pl-10 pr-9 py-2.5 bg-white border border-slate-200 rounded-xl",
            "text-sm placeholder:text-slate-400",
            "focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent",
            "hover:border-slate-300 transition-all duration-200",
          ].join(" ")}
        />
        {value && onClear && (
          <button
            type="button"
            onClick={onClear}
            aria-label="Clear search"
            className="absolute right-3 p-0.5 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    );
  }
);

SearchBar.displayName = "SearchBar";
export default SearchBar;
