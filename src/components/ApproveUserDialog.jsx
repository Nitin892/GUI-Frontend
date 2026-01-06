import React from "react";
import Dialog from "./ui/Dialog";
import Button from "./ui/Button";
import { CheckCircle } from "lucide-react";

const ApproveUserDialog = ({
  open,
  onClose,
  user,
  onApprove,
  userType = "individual",
}) => {
  const handleApprove = () => {
    onApprove(user);
    onClose();
  };

  const userName = userType === "individual"
    ? `${user?.firstName} ${user?.lastName}`
    : user?.organizationName;

  return (
    <Dialog open={open} onClose={onClose} title="Approve">
      <div className="space-y-4">
        <div className="flex items-start gap-3">
          <div className="flex-shrink-0 w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
            <CheckCircle className="w-6 h-6 text-green-600" />
          </div>
          <div className="flex-1">
            <p className="text-sm text-gray-700">
              Are you sure you want to approve{" "}
              <span className="font-semibold text-gray-900">{userName}</span>?
            </p>
            <p className="text-sm text-gray-500 mt-2">
              The user will be granted access to the platform.
            </p>
          </div>
        </div>

        <div className="flex gap-3 justify-end pt-4">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="success" onClick={handleApprove}>
            Approve
          </Button>
        </div>
      </div>
    </Dialog>
  );
};

export default ApproveUserDialog;
