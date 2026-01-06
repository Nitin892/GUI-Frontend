import { useState } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { AlertTriangle, X } from "lucide-react";
import Button from "./ui/Button";

const RejectUserDialog = ({
  open,
  onClose,
  user,
  onReject,
  userType = "individual",
}) => {
  const [rejectionReason, setRejectionReason] = useState("");

  const handleReject = () => {
    onReject(user, rejectionReason);
    setRejectionReason("");
    onClose();
  };

  const handleClose = () => {
    setRejectionReason("");
    onClose();
  };

  const userName = userType === "individual"
    ? `${user?.firstName} ${user?.lastName}`
    : user?.organizationName;

  return (
    <DialogPrimitive.Root open={open} onOpenChange={handleClose}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 bg-black/50 z-40 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
        <DialogPrimitive.Content
          className="fixed left-[50%] top-[50%] z-50 w-full max-w-md translate-x-[-50%] translate-y-[-50%] bg-white rounded-lg p-6 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[state=closed]:slide-out-to-left-1/2 data-[state=closed]:slide-out-to-top-[48%] data-[state=open]:slide-in-from-left-1/2 data-[state=open]:slide-in-from-top-[48%] focus:outline-none"
          onInteractOutside={(e) => e.preventDefault()}
        >
          <div className="flex items-center justify-between mb-4">
            <DialogPrimitive.Title className="text-xl font-semibold text-gray-900">
              Reject
            </DialogPrimitive.Title>
            <DialogPrimitive.Close asChild>
              <button className="text-gray-400 hover:text-gray-600 transition-colors focus:outline-none">
                <X className="w-5 h-5" />
              </button>
            </DialogPrimitive.Close>
          </div>

          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0 w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                <AlertTriangle className="w-6 h-6 text-red-600" />
              </div>
              <div className="flex-1">
                <p className="text-sm text-gray-700">
                  Are you sure you want to reject{" "}
                  <span className="font-semibold text-gray-900">{userName}</span>?
                </p>
                <p className="text-sm text-gray-500 mt-2">
                  This action cannot be undone. The user will be notified of the rejection.
                </p>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Rejection Reason <span className="text-red-500">*</span>
              </label>
              <textarea
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="Please provide a reason for rejection..."
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent resize-none"
              />
            </div>

            <div className="flex gap-3 justify-end pt-4">
              <Button variant="secondary" onClick={handleClose}>
                Cancel
              </Button>
              <Button
                variant="danger"
                onClick={handleReject}
                disabled={!rejectionReason.trim()}
              >
                Reject
              </Button>
            </div>
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
};

export default RejectUserDialog;
