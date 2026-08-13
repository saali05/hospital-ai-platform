import React from "react";

const Select = React.forwardRef(
  (
    {
      label,
      name,
      options = [],
      placeholder = "Select an option",
      error = "",
      helperText = "",
      required = false,
      className = "",
      ...props
    },
    ref
  ) => {
    return (
      <div className={`flex flex-col gap-1.5 w-full ${className}`}>
        {label && (
          <label
            htmlFor={name}
            className="text-xs font-semibold text-slate-600 flex items-center gap-1"
          >
            {label}
            {required && (
              <span className="text-danger-500 text-sm leading-none" aria-hidden="true">*</span>
            )}
          </label>
        )}

        <div className="relative">
          <select
            ref={ref}
            id={name}
            name={name}
            aria-invalid={!!error}
            aria-describedby={error ? `${name}-error` : helperText ? `${name}-hint` : undefined}
            className={[
              "w-full appearance-none px-4 py-2.5 pr-9 bg-white border rounded-xl text-sm",
              "focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent",
              "transition-all duration-200 cursor-pointer",
              error
                ? "border-danger-300 focus:ring-danger-300/50"
                : "border-slate-200 hover:border-slate-300",
            ].join(" ")}
            {...props}
          >
            <option value="" disabled hidden>{placeholder}</option>
            {options.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          {/* Custom chevron */}
          <div className="pointer-events-none absolute inset-y-0 right-3 flex items-center">
            <svg className="h-4 w-4 text-slate-400" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
              <path fillRule="evenodd" d="M4.22 6.22a.75.75 0 011.06 0L8 8.94l2.72-2.72a.75.75 0 111.06 1.06l-3.25 3.25a.75.75 0 01-1.06 0L4.22 7.28a.75.75 0 010-1.06z" clipRule="evenodd" />
            </svg>
          </div>
        </div>

        {error && (
          <span id={`${name}-error`} role="alert" className="text-xs text-danger-600 font-medium flex items-center gap-1">
            <svg className="h-3 w-3 shrink-0" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
              <path d="M8 1a7 7 0 100 14A7 7 0 008 1zm0 3a.75.75 0 01.75.75v3.5a.75.75 0 01-1.5 0v-3.5A.75.75 0 018 4zm0 7a1 1 0 110-2 1 1 0 010 2z" />
            </svg>
            {error}
          </span>
        )}
        {!error && helperText && (
          <span id={`${name}-hint`} className="text-xs text-slate-400 leading-relaxed">{helperText}</span>
        )}
      </div>
    );
  }
);

Select.displayName = "Select";
export default Select;
