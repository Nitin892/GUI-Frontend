import React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import {
  AlertTriangle,
  X,
} from "lucide-react";
import Button from "./ui/Button";

/**
 * Reusable Confirmation Dialog Component
 *
 * @param {object} props
 * @param {boolean} props.open - Dialog open state
 * @param {Function} props.onOpenChange - Callback when dialog state changes
 * @param {Function} props.onConfirm - Callback when user confirms
 * @param {string} props.title - Dialog title
 * @param {string} props.description - Dialog description/message
 * @param {string} props.confirmText - Text for confirm button (default: "Confirm")
 * @param {string} props.cancelText - Text for cancel button (default: "Cancel")
 * @param {string} props.variant - Visual variant: "danger" | "warning" | "info" (default: "warning")
 */
const ConfirmationDialog = ({
  open,
  onOpenChange,
  onConfirm,
  title = "Confirm Action",
  description = "Are you sure you want to proceed?",
  confirmText = "Confirm",
  cancelText = "Cancel",
  variant = "warning",
}) => {
  const variantStyles = {
    danger: {
      iconBg: "bg-red-100",
      iconColor: "text-red-600",
      buttonVariant: "danger",
    },
    warning: {
      iconBg: "bg-red-100",
      iconColor: "text-red-600",
      buttonVariant: "danger",
    },
    info: {
      iconBg: "bg-green-100",
      iconColor: "text-green-600",
      buttonVariant: "success",
    },
  };

  const currentVariant = variantStyles[variant] || variantStyles.warning;

  const handleConfirm = () => {
    onConfirm();
    onOpenChange(false);
  };

  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 bg-black/60 z-[100] data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
        <DialogPrimitive.Content
          className="fixed left-[50%] top-[50%] z-[101] w-full max-w-md translate-x-[-50%] translate-y-[-50%] bg-white rounded-xl shadow-2xl border border-gray-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[state=closed]:slide-out-to-left-1/2 data-[state=closed]:slide-out-to-top-[48%] data-[state=open]:slide-in-from-left-1/2 data-[state=open]:slide-in-from-top-[48%] focus:outline-none overflow-hidden"
          onInteractOutside={(e) => e.preventDefault()}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
            <DialogPrimitive.Title className="text-lg font-semibold text-gray-900">
              {title}
            </DialogPrimitive.Title>
            <DialogPrimitive.Close asChild>
              <button className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-md transition-colors focus:outline-none">
                <X className="w-5 h-5" />
              </button>
            </DialogPrimitive.Close>
          </div>

          {/* Body */}
          <div className="px-6 py-5">
            <div className="flex items-start gap-4">
              <div
                className={`flex-shrink-0 w-12 h-12 ${currentVariant.iconBg} rounded-full flex items-center justify-center`}
              >
                <AlertTriangle
                  className={`w-6 h-6 ${currentVariant.iconColor}`}
                />
              </div>
              <div className="flex-1 pt-1">
                <p className="text-sm text-gray-600 leading-relaxed">{description}</p>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="flex gap-3 justify-end px-6 py-4 bg-gray-50 border-t border-gray-200">
            <Button variant="secondary" onClick={() => onOpenChange(false)}>
              {cancelText}
            </Button>
            <Button
              variant={currentVariant.buttonVariant}
              onClick={handleConfirm}
            >
              {confirmText}
            </Button>
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
};

export default ConfirmationDialog;
