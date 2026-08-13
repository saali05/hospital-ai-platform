import React from "react";
import { Loader2 } from "lucide-react";
import { motion } from "framer-motion";

const Button = React.forwardRef(
  (
    {
      children,
      type = "button",
      variant = "primary",
      size = "md",
      isLoading = false,
      isDisabled = false,
      onClick,
      className = "",
      icon: Icon,
    },
    ref
  ) => {
    const base =
      "inline-flex items-center justify-center font-semibold rounded-2xl transition-all duration-300 " +
      "focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-50 " +
      "disabled:opacity-50 disabled:pointer-events-none select-none";

    const variants = {
      primary:
        "bg-gradient-to-r from-primary-600 to-primary-500 hover:from-primary-500 hover:to-primary-400 text-white shadow-soft hover:shadow-card " +
        "focus-visible:ring-primary-500 border border-primary-500/50",
      secondary:
        "bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 shadow-soft hover:shadow-card " +
        "focus-visible:ring-slate-300",
      success:
        "bg-gradient-to-r from-success-600 to-success-500 hover:from-success-500 hover:to-success-400 text-white shadow-soft hover:shadow-card shadow-success-500/20 " +
        "focus-visible:ring-success-500 border border-success-500/50",
      danger:
        "bg-gradient-to-r from-danger-600 to-danger-500 hover:from-danger-500 hover:to-danger-400 text-white shadow-soft hover:shadow-card shadow-danger-500/20 " +
        "focus-visible:ring-danger-500 border border-danger-500/50",
      warning:
        "bg-gradient-to-r from-warning-500 to-warning-400 hover:from-warning-400 hover:to-warning-300 text-white shadow-soft hover:shadow-card shadow-warning-500/20 " +
        "focus-visible:ring-warning-500 border border-warning-400/50",
      ghost:
        "bg-transparent hover:bg-slate-100 text-slate-600 focus-visible:ring-slate-300",
      outline:
        "bg-transparent border border-primary-200 text-primary-600 hover:bg-primary-50/50 " +
        "focus-visible:ring-primary-300 hover:border-primary-300",
    };

    const sizes = {
      xs: "gap-1.5 px-3 py-2 text-[11px]",
      sm: "gap-1.5 px-4 py-2 text-xs",
      md: "gap-2   px-5 py-2.5 text-sm",
      lg: "gap-2.5 px-6 py-3   text-sm",
      xl: "gap-3   px-8 py-3.5 text-base",
    };

    return (
      <motion.button
        ref={ref}
        type={type}
        onClick={onClick}
        disabled={isDisabled || isLoading}
        aria-disabled={isDisabled || isLoading}
        aria-busy={isLoading}
        whileHover={{ scale: isDisabled || isLoading ? 1 : 1.02 }}
        whileTap={{ scale: isDisabled || isLoading ? 1 : 0.98 }}
        className={`${base} ${variants[variant] ?? variants.primary} ${sizes[size] ?? sizes.md} ${className}`}
      >
        {isLoading ? (
          <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />
        ) : (
          Icon && <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
        )}
        {children && <span>{children}</span>}
      </motion.button>
    );
  }
);

Button.displayName = "Button";
export default Button;
