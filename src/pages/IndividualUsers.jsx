import React, { useState, useMemo } from "react";
import { toast } from "react-toastify";
import useAppData from "../hooks/useAppData";
import * as Popover from "@radix-ui/react-popover";
import * as Dialog from "@radix-ui/react-dialog";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import * as Checkbox from "@radix-ui/react-checkbox";
import Select from "../components/ui/Select";
import { Badge } from "@radix-ui/themes";
import SimpleBar from "simplebar-react";
import "simplebar-react/dist/simplebar.min.css";
import {
  Eye,
  Pencil,
  X,
  Info,
  CheckCircle,
  XCircle,
  MoreVertical,
  Trash2,
  Archive,
  Search,
  Filter,
} from "lucide-react";
import Table from "../components/ui/Table";
import DatePicker from "../components/DatePicker";
import ConfirmationDialog from "../components/ConfirmationDialog";

const IndividualUsers = () => {
  // Get data from Redux via useAppData hook
  const {
    individualUsers,
    availableModules,
    updateIndividualUser,
  } = useAppData();

  const [viewDetailsDialogOpen, setViewDetailsDialogOpen] = useState(false);
  const [selectedRowData, setSelectedRowData] = useState(null);
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
  const [pendingToggle, setPendingToggle] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [fromDate, setFromDate] = useState(null);
  const [toDate, setToDate] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editedData, setEditedData] = useState(null);

  // Show all users (no filtering)
  const displayUsers = useMemo(() => {
    return individualUsers;
  }, [individualUsers]);

  const handleViewDetails = (rowData) => {
    setSelectedRowData(rowData);
    setEditedData(rowData);
    setIsEditing(false);
    setViewDetailsDialogOpen(true);
  };

  const handleEdit = () => {
    setIsEditing(true);
  };

  const handleSave = () => {
    // Update the user using context method
    updateIndividualUser(editedData.id, editedData);
    setSelectedRowData(editedData);
    setIsEditing(false);
    toast.success("User details updated successfully");
  };

  const handleCancel = () => {
    setEditedData(selectedRowData);
    setIsEditing(false);
  };

  const handleFieldChange = (field, value) => {
    setEditedData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleModuleToggle = (module) => {
    setEditedData((prev) => ({
      ...prev,
      modules: prev.modules.includes(module)
        ? prev.modules.filter((m) => m !== module)
        : [...prev.modules, module],
    }));
  };

  // availableModules comes from DataProvider context

  // Modules column render with Popover
  const renderModulesColumn = (modules) => (
    <Popover.Root>
      <Popover.Trigger asChild>
        <button className="inline-flex items-center gap-2 px-2 py-1.5 bg-gradient-to-r from-gray-100 to-gray-50 hover:from-gray-200 hover:to-gray-100 border border-gray-300 rounded-lg transition-all hover:shadow-sm focus:outline-none group">
          <span className="text-sm font-semibold text-gray-700">
            {modules.length}
          </span>
          <Info className="w-4 h-4 text-gray-600 group-hover:scale-110 transition-transform" />
        </button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          className="bg-white rounded-lg shadow-lg border border-gray-200 p-3 w-64 z-50"
          sideOffset={5}
        >
          <div className="space-y-2">
            <h4 className="text-sm font-semibold text-gray-900 mb-2">
              Enabled Modules
            </h4>
            <ul className="space-y-1.5">
              {modules.map((module, index) => (
                <li
                  key={index}
                  className="text-sm text-gray-700 flex items-center gap-2"
                >
                  <span className="w-1.5 h-1.5 bg-gray-600 rounded-full"></span>
                  {module}
                </li>
              ))}
            </ul>
          </div>
          <Popover.Arrow className="fill-white" />
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );

  // Handle status toggle - show confirmation dialog
  const handleStatusToggle = (id) => {
    const user = individualUsers.find((u) => u.id === id);
    setPendingToggle({ id, user });
    setConfirmDialogOpen(true);
  };

  // Confirm status toggle
  const confirmStatusToggle = () => {
    if (pendingToggle) {
      const isDeactivating = pendingToggle.user.status === "approved";
      const userName = `${pendingToggle.user.firstName} ${pendingToggle.user.lastName}`;
      const newStatus = isDeactivating ? "inactive" : "approved";

      // Update using context method
      updateIndividualUser(pendingToggle.id, { status: newStatus });

      // Show success toast
      if (isDeactivating) {
        toast.error(`${userName} has been deactivated`);
      } else {
        toast.success(`${userName} has been activated`);
      }

      setPendingToggle(null);
    }
  };

  // Table columns
  const columns = [
    {
      key: "sno",
      label: "S.No.",
      width: "w-16",
      align: "left",
      render: (_, __, index) => index + 1,
    },

    {
      key: "name",
      label: "Name",
      sortable: true,
      render: (_, item) => `${item.firstName} ${item.lastName}`,
    },
    {
      key: "email",
      label: "Email",
      sortable: true,
    },
    {
      key: "companyName",
      label: "Company Name",
      sortable: true,
    },
    {
      key: "modules",
      label: "Modules",
      sortable: true,
      render: renderModulesColumn,
    },
    {
      key: "registeredDate",
      label: "Registered Date",
      sortable: true,
    },
    {
      key: "status",
      label: "Active/Inactive",
      align: "center",
      render: (_, item) => (
        <div className="flex justify-center">
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={item.status === "approved"}
              onChange={() => handleStatusToggle(item.id)}
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-gray-400 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-[1.25rem] after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all after:shadow-md peer-checked:bg-[#E83F24]"></div>
          </label>
        </div>
      ),
    },
    {
      key: "actions",
      label: "Actions",
      width: "w-[5%]",
      align: "center",
      render: (_, item) => (
        <div className="flex justify-center">
          <DropdownMenu.Root>
            <DropdownMenu.Trigger asChild>
              <button className="p-2 hover:bg-gray-100 rounded-md transition-colors focus:outline-none">
                <MoreVertical className="w-5 h-5 text-gray-600" />
              </button>
            </DropdownMenu.Trigger>
            <DropdownMenu.Portal>
              <DropdownMenu.Content
                className="min-w-[160px] bg-white rounded-lg shadow-lg border border-gray-200 p-1 z-50"
                sideOffset={5}
                align="end"
              >
                <DropdownMenu.Item
                  className="flex items-center gap-2 px-3 py-2 text-sm text-gray-700 cursor-pointer hover:bg-gray-100 rounded outline-none"
                  onSelect={() => handleViewDetails(item)}
                >
                  <Eye className="w-4 h-4" />
                  View
                </DropdownMenu.Item>
              </DropdownMenu.Content>
            </DropdownMenu.Portal>
          </DropdownMenu.Root>
        </div>
      ),
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="bg-white rounded-lg shadow">
        {/* Search and Filter Section */}
        <div className="p-6 border-b border-gray-200 flex items-center gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md text-sm focus:outline-none"
            />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-600">From</span>
            <DatePicker
              selected={fromDate}
              onChange={(date) => setFromDate(date)}
              placeholderText="From date"
            />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-600">To</span>
            <DatePicker
              selected={toDate}
              onChange={(date) => setToDate(date)}
              placeholderText="To date"
            />
          </div>
          <DropdownMenu.Root>
            <DropdownMenu.Trigger asChild>
              <button className="p-2 border border-gray-300 rounded-md hover:bg-gray-50">
                <Filter className="w-5 h-5 text-[#E83F24]" />
              </button>
            </DropdownMenu.Trigger>
            <DropdownMenu.Portal>
              <DropdownMenu.Content
                className="min-w-[180px] bg-white rounded-lg shadow-lg border border-gray-200 p-1 z-50"
                sideOffset={5}
              >
                <DropdownMenu.Item className="px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded cursor-pointer outline-none">
                  All Users
                </DropdownMenu.Item>
                <DropdownMenu.Item className="px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded cursor-pointer outline-none">
                  Today
                </DropdownMenu.Item>
                <DropdownMenu.Item className="px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded cursor-pointer outline-none">
                  This Week
                </DropdownMenu.Item>
                <DropdownMenu.Item className="px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded cursor-pointer outline-none">
                  This Month
                </DropdownMenu.Item>
              </DropdownMenu.Content>
            </DropdownMenu.Portal>
          </DropdownMenu.Root>
        </div>

        {/* Table */}
        <Table
          columns={columns}
          data={displayUsers}
          keyField="id"
          searchPlaceholder="Search users"
          searchable={false}
          paginated={true}
          defaultItemsPerPage={5}
          className="shadow-none rounded-none"
          rowClassName={(item) =>
            item.status !== "approved" ? "bg-gray-100" : ""
          }
        />
      </div>

      {/* View Details Dialog */}
      <Dialog.Root
        open={viewDetailsDialogOpen}
        onOpenChange={setViewDetailsDialogOpen}
      >
          <Dialog.Portal>
            <Dialog.Overlay className="fixed inset-0 bg-black bg-opacity-50 z-40" />
            <Dialog.Content
              className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white rounded-lg shadow-xl w-full max-w-3xl z-50 max-h-[90vh] flex flex-col"
              onInteractOutside={(e) => e.preventDefault()}
            >
              <div className="flex justify-between items-center p-6 pb-0">
                <Dialog.Title className="text-xl font-semibold text-gray-900">
                  User Details
                </Dialog.Title>
                <div className="flex items-center gap-2">
                  {!isEditing && (
                    <button
                      onClick={handleEdit}
                      className="p-2 hover:bg-gray-100 rounded-md transition-colors"
                    >
                      <Pencil className="w-5 h-5 text-[#E83F24]" />
                    </button>
                  )}
                  <Dialog.Close asChild>
                    <button className="text-gray-400 hover:text-gray-600 transition-colors">
                      <X className="w-6 h-6" />
                    </button>
                  </Dialog.Close>
                </div>
              </div>

              <SimpleBar className="flex-1 px-6" style={{ maxHeight: "calc(90vh - 80px)" }}>
              {editedData && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                    <label className="block text-sm font-medium text-gray-500 mb-1">
                      Name
                    </label>
                    {isEditing ? (
                      <input
                        type="text"
                        value={`${editedData.firstName} ${editedData.lastName}`}
                        readOnly
                        className="w-full h-[38px] px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none bg-gray-50 cursor-not-allowed"
                      />
                    ) : (
                      <p className="text-base text-gray-800 font-semibold">
                        {`${editedData.firstName} ${editedData.lastName}`}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-500 mb-1">
                      Email
                    </label>
                    {isEditing ? (
                      <input
                        type="email"
                        value={editedData.email}
                        onChange={(e) => handleFieldChange("email", e.target.value)}
                        className="w-full h-[38px] px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none"
                      />
                    ) : (
                      <p className="text-base text-gray-800 font-semibold">
                        {editedData.email}
                      </p>
                    )}
                  </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-500 mb-1">
                        Registered Date
                      </label>
                      {isEditing ? (
                        <input
                          type="text"
                          value={editedData.registeredDate}
                          readOnly
                          className="w-full h-[38px] px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none bg-gray-50 cursor-not-allowed"
                        />
                      ) : (
                        <p className="text-base text-gray-800 font-semibold">
                          {editedData.registeredDate}
                        </p>
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-500 mb-1">
                      Status
                      </label>
                      {isEditing ? (
                        <Select
                          value={editedData.status === "approved" ? "Active" : "Inactive"}
                          onValueChange={(val) =>
                            handleFieldChange("status", val === "Active" ? "approved" : "inactive")
                          }
                          options={[
                            { value: "Active", label: "Active" },
                            { value: "Inactive", label: "Inactive" },
                          ]}
                        />
                      ) : (
                        <div className="flex items-center gap-2">
                          {editedData.status === "approved" ? (
                            <>
                              <span className="text-base text-green-600 font-semibold">
                                Active
                              </span>
                              <CheckCircle className="w-5 h-5 text-green-600" />
                            </>
                          ) : (
                            <>
                              <span className="text-base text-red-600 font-semibold">
                                Inactive
                              </span>
                              <XCircle className="w-5 h-5 text-red-600" />
                            </>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="w-[calc(50%-0.5rem)]">
                    <label className="block text-sm font-medium text-gray-500 mb-1">
                      Contact Number
                    </label>
                    {isEditing ? (
                      <input
                        type="text"
                        value={editedData.contactNumber}
                        onChange={(e) => handleFieldChange("contactNumber", e.target.value)}
                        className="w-full h-[38px] px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none"
                      />
                    ) : (
                      <p className="text-base text-gray-800 font-semibold">
                        {editedData.contactNumber}
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-500 mb-1">
                      Company Name
                    </label>
                    {isEditing ? (
                      <input
                        type="text"
                        value={editedData.companyName || ""}
                        onChange={(e) => handleFieldChange("companyName", e.target.value)}
                        className="w-full h-[38px] px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none"
                      />
                    ) : (
                      <p className="text-base text-gray-800 font-semibold">
                        {editedData.companyName || "N/A"}
                      </p>
                    )}
                  </div>
                

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-3">
                      Enabled Modules
                    </label>
                    {isEditing ? (
                      <div className="flex flex-wrap gap-4">
                        {availableModules.map((module) => (
                          <label key={module} className="flex items-center gap-2 cursor-pointer">
                            <Checkbox.Root
                              checked={editedData.modules?.includes(module)}
                              onCheckedChange={() => handleModuleToggle(module)}
                              className="w-5 h-5 border border-gray-300 rounded flex items-center justify-center data-[state=checked]:bg-[#E83F24] data-[state=checked]:border-[#E83F24] transition-colors"
                            >
                              <Checkbox.Indicator>
                                <Check className="w-4 h-4 text-white" strokeWidth={3} />
                              </Checkbox.Indicator>
                            </Checkbox.Root>
                            <span className="text-sm text-gray-700">{module}</span>
                          </label>
                        ))}
                      </div>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {editedData.modules?.map((module, index) => (
                          <Badge
                            key={index}
                            size="2"
                            className="px-2 py-1 rounded text-sm"
                            variant="outline"
                            color="gray"
                          >
                            {module}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>
                  {isEditing && (
                    <div className="flex justify-end gap-3 pt-4 border-t">
                      <button
                        onClick={handleCancel}
                        className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={handleSave}
                        className="px-4 py-2 text-sm font-medium text-white bg-[#E83F24] border border-transparent rounded-md hover:bg-[#d63516] focus:outline-none"
                      >
                        Save Changes
                      </button>
                    </div>
                  )}
                </div>
              )}
              </SimpleBar>
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>

        {/* Confirmation Dialog for Status Toggle */}
        <ConfirmationDialog
          open={confirmDialogOpen}
          onOpenChange={setConfirmDialogOpen}
          onConfirm={confirmStatusToggle}
          title={
            pendingToggle?.user?.status === "approved"
              ? "Deactivate User"
              : "Activate User"
          }
          description={
            pendingToggle?.user?.status === "approved"
              ? `Are you sure you want to deactivate "${pendingToggle?.user?.firstName} ${pendingToggle?.user?.lastName}"? This user will lose access to the system.`
              : `Are you sure you want to activate "${pendingToggle?.user?.firstName} ${pendingToggle?.user?.lastName}"? This user will regain access to the system.`
          }
          confirmText={
            pendingToggle?.user?.status === "approved"
              ? "Deactivate"
              : "Activate"
          }
          cancelText="Cancel"
          variant={
            pendingToggle?.user?.status === "approved" ? "warning" : "info"
          }
        />
    </div>
  );
};

export default IndividualUsers;
