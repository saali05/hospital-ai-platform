import React from "react";
import Modal from "./Modal";
import Button from "./Button";
import { AlertTriangle, Trash2 } from "lucide-react";

const ICONS = {
  danger:  { icon: Trash2,         ring: "bg-danger-100",  text: "text-danger-600" },
  warning: { icon: AlertTriangle,   ring: "bg-amber-100",   text: "text-amber-600" },
  info:    { icon: AlertTriangle,   ring: "bg-blue-100",    text: "text-blue-600" },
};

const ConfirmationDialog = ({
  isOpen,
  onClose,
  onConfirm,
  title         = "Are you sure?",
  message       = "This action cannot be undone. Please confirm to proceed.",
  confirmLabel  = "Confirm",
  cancelLabel   = "Cancel",
  variant       = "danger",
  isLoading     = false,
}) => {
  const cfg  = ICONS[variant] ?? ICONS.danger;
  const Icon = cfg.icon;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="" size="sm">
      <div className="flex flex-col items-center gap-4 pb-2 text-center">
        {/* Icon */}
        <div className={`p-4 rounded-full ${cfg.ring}`}>
          <Icon className={`h-7 w-7 ${cfg.text}`} aria-hidden="true" />
        </div>

        {/* Text */}
        <div>
          <h3 className="text-base font-bold text-slate-900">{title}</h3>
          <p className="text-sm text-slate-500 mt-1.5 leading-relaxed max-w-xs">{message}</p>
        </div>

        {/* Actions */}
        <div className="flex gap-3 w-full mt-2">
          <Button
            variant="secondary"
            onClick={onClose}
            isDisabled={isLoading}
            className="flex-1"
          >
            {cancelLabel}
          </Button>
          <Button
            variant={variant}
            onClick={onConfirm}
            isLoading={isLoading}
            className="flex-1"
          >
            {confirmLabel}
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default ConfirmationDialog;
