import React, { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

const Input = React.forwardRef(
  (
    {
      label,
      name,
      type = "text",
      placeholder = " ",
      error = "",
      helperText = "",
      required = false,
      className = "",
      prefix: Prefix,
      suffix: Suffix,
      ...props
    },
    ref
  ) => {
    const hasPrefix = !!Prefix;
    const [showPassword, setShowPassword] = useState(false);
    
    // For password fields, we might have an internal toggle suffix
    const isPassword = type === "password";
    const inputType = isPassword && showPassword ? "text" : type;
    
    const hasSuffix = !!Suffix || isPassword;

    return (
      <div className={`flex flex-col gap-1.5 w-full ${className}`}>
        <div className="relative flex items-center group">
          {hasPrefix && (
            <div className="absolute left-4 text-slate-400 pointer-events-none z-10 transition-colors group-focus-within:text-primary-500">
              {typeof Prefix === "string" ? (
                <span className="text-sm font-medium">{Prefix}</span>
              ) : (
                <Prefix className="h-5 w-5" />
              )}
            </div>
          )}

          <input
            ref={ref}
            id={name}
            name={name}
            type={inputType}
            placeholder={placeholder}
            aria-invalid={!!error}
            aria-describedby={error ? `${name}-error` : helperText ? `${name}-hint` : undefined}
            className={[
              "peer w-full h-14 bg-white/70 backdrop-blur-md border rounded-2xl text-sm text-slate-900",
              "placeholder:text-transparent", // Hide placeholder to allow floating label
              "focus:outline-none focus:ring-4 focus:ring-primary-500/20 focus:border-primary-500",
              "transition-all duration-300 shadow-sm",
              hasPrefix ? "pl-11 pr-4" : "px-4",
              hasSuffix ? "pr-11"  : "",
              error
                ? "border-danger-400 focus:ring-danger-500/20 focus:border-danger-500 bg-danger-50/50"
                : "border-slate-200 hover:border-slate-300",
              label ? "pt-4 pb-1" : "py-4"
            ].join(" ")}
            {...props}
          />

          {label && (
            <label
              htmlFor={name}
              className={[
                "absolute left-4 text-slate-500 transition-all duration-300 pointer-events-none",
                "peer-placeholder-shown:text-sm peer-placeholder-shown:top-4",
                "peer-focus:top-2 peer-focus:text-[10px] peer-focus:font-bold peer-focus:text-primary-600",
                "top-2 text-[10px] font-bold", // Default (filled state)
                hasPrefix ? "left-11" : "left-4"
              ].join(" ")}
            >
              {label}
              {required && <span className="text-danger-500 ml-0.5">*</span>}
            </label>
          )}

          {isPassword ? (
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 p-1 text-slate-400 hover:text-slate-600 transition-colors focus:outline-none rounded-lg focus-visible:ring-2 focus-visible:ring-primary-500"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          ) : hasSuffix ? (
            <div className="absolute right-4 text-slate-400 pointer-events-none">
              {typeof Suffix === "string" ? (
                <span className="text-sm font-medium">{Suffix}</span>
              ) : (
                <Suffix className="h-5 w-5" />
              )}
            </div>
          ) : null}
        </div>

        {error && (
          <span id={`${name}-error`} role="alert" className="text-xs text-danger-600 font-semibold flex items-center gap-1.5 animate-slide-in pl-1">
            <svg className="h-3.5 w-3.5 shrink-0" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
              <path d="M8 1a7 7 0 100 14A7 7 0 008 1zm0 3a.75.75 0 01.75.75v3.5a.75.75 0 01-1.5 0v-3.5A.75.75 0 018 4zm0 7a1 1 0 110-2 1 1 0 010 2z" />
            </svg>
            {error}
          </span>
        )}
        {!error && helperText && (
          <span id={`${name}-hint`} className="text-xs text-slate-400 leading-relaxed pl-1">{helperText}</span>
        )}
      </div>
    );
  }
);

Input.displayName = "Input";
export default Input;
