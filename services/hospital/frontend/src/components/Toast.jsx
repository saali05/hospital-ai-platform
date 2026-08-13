import React from "react";
import { CheckCircle, AlertTriangle, AlertCircle, Info, X } from "lucide-react";

const VARIANTS = {
  success: {
    icon: CheckCircle,
    bg:   "bg-white border-l-4 border-l-emerald-500 border-slate-100",
    icon_cls: "text-emerald-500",
    title_cls: "text-emerald-800",
  },
  warning: {
    icon: AlertTriangle,
    bg:   "bg-white border-l-4 border-l-amber-500 border-slate-100",
    icon_cls: "text-amber-500",
    title_cls: "text-amber-800",
  },
  error: {
    icon: AlertCircle,
    bg:   "bg-white border-l-4 border-l-rose-500 border-slate-100",
    icon_cls: "text-rose-500",
    title_cls: "text-rose-800",
  },
  info: {
    icon: Info,
    bg:   "bg-white border-l-4 border-l-blue-500 border-slate-100",
    icon_cls: "text-blue-500",
    title_cls: "text-blue-800",
  },
};

const Toast = ({ message, type = "info", onClose }) => {
  const cfg = VARIANTS[type] ?? VARIANTS.info;
  const Icon = cfg.icon;

  return (
    <div
      role="alert"
      aria-live="assertive"
      aria-atomic="true"
      className={`pointer-events-auto flex items-start gap-3 px-4 py-3.5 border rounded-xl shadow-modal animate-slide-in min-w-[280px] max-w-sm ${cfg.bg}`}
    >
      <Icon className={`h-5 w-5 mt-0.5 shrink-0 ${cfg.icon_cls}`} aria-hidden="true" />

      <div className="flex-1 min-w-0">
        <p className={`text-xs font-bold ${cfg.title_cls} capitalize`}>{type}</p>
        <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">{message}</p>
      </div>

      <button
        onClick={onClose}
        aria-label="Dismiss notification"
        className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors shrink-0 mt-0.5"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
};

export default Toast;
