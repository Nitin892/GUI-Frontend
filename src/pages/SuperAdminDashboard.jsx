import React, { useState, useMemo, useEffect } from "react";
import { toast } from "react-toastify";
import useAppData from "../hooks/useAppData";
import * as Tooltip from "@radix-ui/react-tooltip";
import * as Popover from "@radix-ui/react-popover";
import * as Dialog from "@radix-ui/react-dialog";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import * as Checkbox from "@radix-ui/react-checkbox";
import * as Select from "@radix-ui/react-select";
import { Badge } from "@radix-ui/themes";
import SimpleBar from "simplebar-react";
import "simplebar-react/dist/simplebar.min.css";
import {
  Building2,
  Users,
  CheckCircle,
  Clock,
  Eye,
  X,
  Info,
  MoreVertical,
  Pencil,
  Check,
  Search,
  Filter,
  XCircle,
  ChevronDown,
} from "lucide-react";
import Table from "../components/ui/Table";
import ApproveUserDialog from "../components/ApproveUserDialog";
import RejectUserDialog from "../components/RejectUserDialog";
import DatePicker from "../components/DatePicker";

const SuperAdminDashboard = () => {
  // Get data from Redux via useAppData hook
  const {
    dashboardStats,
    availableModules,
    totalOrganizations,
    totalActiveOrganizations,
    totalIndividualUsers,
    pendingIndividualUsers,
    pendingOrganizationUsers,
    approveIndividualUser,
    rejectIndividualUser,
    approveOrganizationUser,
    rejectOrganizationUser,
  } = useAppData();

  const [viewType, setViewType] = useState(() => {
    const stored = localStorage.getItem("adminDashboardViewType");
    return stored || "organization";
  }); // "individual" or "organization"
  const [approveDialogOpen, setApproveDialogOpen] = useState(false);
  const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [viewDetailsDialogOpen, setViewDetailsDialogOpen] = useState(false);
  const [selectedRowData, setSelectedRowData] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editedData, setEditedData] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [fromDate, setFromDate] = useState(null);
  const [toDate, setToDate] = useState(null);
  const [selectedFilter, setSelectedFilter] = useState("All Requests");

  // Persist viewType to localStorage when it changes
  useEffect(() => {
    localStorage.setItem("adminDashboardViewType", viewType);
  }, [viewType]);

  // Calculate stats from context data
  const activeOrganizations = totalActiveOrganizations;
  const pendingRequests = dashboardStats.pendingRequests;

  // Helper function to check if a date is within the selected range
  const isDateInRange = (dateString) => {
    if (!fromDate && !toDate) return true;

    const date = new Date(dateString);
    const from = fromDate ? new Date(fromDate.setHours(0, 0, 0, 0)) : null;
    const to = toDate ? new Date(toDate.setHours(23, 59, 59, 999)) : null;

    if (from && to) {
      return date >= from && date <= to;
    } else if (from) {
      return date >= from;
    } else if (to) {
      return date <= to;
    }
    return true;
  };

  // Filter individual users based on search term and date range
  const filteredIndividualUsers = useMemo(() => {
    return pendingIndividualUsers.filter((user) => {
      // Search term filter
      const searchLower = searchTerm.toLowerCase();
      const matchesSearch =
        !searchTerm ||
        user.firstName.toLowerCase().includes(searchLower) ||
        user.lastName.toLowerCase().includes(searchLower) ||
        user.email.toLowerCase().includes(searchLower) ||
        (user.companyName &&
          user.companyName.toLowerCase().includes(searchLower));

      // Date range filter
      const matchesDate = isDateInRange(user.createdDate);

      return matchesSearch && matchesDate;
    });
  }, [pendingIndividualUsers, searchTerm, fromDate, toDate]);

  // Filter organization users based on search term and date range
  const filteredOrganizationUsers = useMemo(() => {
    return pendingOrganizationUsers.filter((org) => {
      // Search term filter
      const searchLower = searchTerm.toLowerCase();
      const matchesSearch =
        !searchTerm ||
        org.firstName.toLowerCase().includes(searchLower) ||
        org.lastName.toLowerCase().includes(searchLower) ||
        org.organizationName.toLowerCase().includes(searchLower) ||
        org.organizationEmail.toLowerCase().includes(searchLower);

      // Date range filter
      const matchesDate = isDateInRange(org.createdDate);

      return matchesSearch && matchesDate;
    });
  }, [pendingOrganizationUsers, searchTerm, fromDate, toDate]);

  // Handle view type change
  const handleViewTypeChange = (type) => {
    setViewType(type);
  };

  // Handle preset filter selection
  const handleFilterSelect = (filterType) => {
    setSelectedFilter(filterType);
    const today = new Date();

    switch (filterType) {
      case "All Requests":
        setFromDate(null);
        setToDate(null);
        break;
      case "Today":
        setFromDate(today);
        setToDate(today);
        break;
      case "This Week":
        const startOfWeek = new Date(today);
        startOfWeek.setDate(today.getDate() - today.getDay());
        setFromDate(startOfWeek);
        setToDate(today);
        break;
      case "This Month":
        const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
        setFromDate(startOfMonth);
        setToDate(today);
        break;
      default:
        break;
    }
  };

  const handleApproveClick = (user) => {
    setSelectedUser(user);
    setApproveDialogOpen(true);
  };

  const handleRejectClick = (user) => {
    setSelectedUser(user);
    setRejectDialogOpen(true);
  };

  const handleApprove = (user) => {
    // Determine user/organization name for toast message
    const userName =
      viewType === "organization"
        ? user.organizationName
        : `${user.firstName} ${user.lastName}`;

    // Update status using context methods
    if (viewType === "organization") {
      approveOrganizationUser(user.id);
    } else {
      approveIndividualUser(user.id);
    }

    // Show success toast
    toast.success(`${userName} has been approved successfully`);
  };

  const handleReject = (user, rejectionReason) => {
    // Determine user/organization name for toast message
    const userName =
      viewType === "organization"
        ? user.organizationName
        : `${user.firstName} ${user.lastName}`;

    // Update status using context methods
    if (viewType === "organization") {
      rejectOrganizationUser(user.id);
    } else {
      rejectIndividualUser(user.id);
    }

    // Show error toast
    toast.error(`${userName} has been rejected`);
  };

  const handleViewDetails = (rowData) => {
    setSelectedRowData(rowData);
    setEditedData(rowData);
    setIsEditing(false);
    setViewDetailsDialogOpen(true);
  };

  const handleEditClick = (item) => {
    // TODO: Implement edit functionality
  };

  // Available modules - now from context (availableModules)

  // Edit handlers
  const handleEdit = () => {
    setEditedData({ ...selectedRowData });
    setIsEditing(true);
  };

  const handleSave = () => {
    // Update selectedRowData with edited data
    setSelectedRowData(editedData);
    setIsEditing(false);

    // Determine user/organization name for toast message
    const name =
      viewType === "organization"
        ? editedData.organizationName
        : `${editedData.firstName} ${editedData.lastName}`;

    toast.success(`${name} details updated successfully`);

    // TODO: Implement actual API call to save changes
  };

  const handleCancel = () => {
    setEditedData(selectedRowData);
    setIsEditing(false);
  };

  const handleFieldChange = (field, value) => {
    setEditedData((prev) => ({ ...prev, [field]: value }));
  };

  const handleModuleToggle = (module) => {
    setEditedData((prev) => ({
      ...prev,
      modules: prev.modules.includes(module)
        ? prev.modules.filter((m) => m !== module)
        : [...prev.modules, module],
    }));
  };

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

  // Actions column render with intuitive design
  const renderActionsColumn = (_, item) => (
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
              onSelect={() => handleApproveClick(item)}
            >
              <CheckCircle className="w-4 h-4" />
              Approve
            </DropdownMenu.Item>
            <DropdownMenu.Item
              className="flex items-center gap-2 px-3 py-2 text-sm text-red-600 cursor-pointer hover:bg-red-50 rounded outline-none"
              onSelect={() => handleRejectClick(item)}
            >
              <X className="w-4 h-4" />
              Reject
            </DropdownMenu.Item>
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
  );

  // Organization table columns
  const organizationColumns = [
    {
      key: "sno",
      label: "S.No.",
      width: "w-16",
      align: "left",
      render: (_, __, index) => index + 1,
    },
    {
      key: "senderName",
      label: "Sender Name",
      sortable: true,
      render: (_, item) => `${item.firstName} ${item.lastName}`,
    },
    {
      key: "organizationName",
      label: "Company Name",
      sortable: true,
    },
    {
      key: "organizationEmail",
      label: "Email",
      sortable: true,
    },
    {
      key: "modules",
      label: "Modules",
      sortable: true,
      render: renderModulesColumn,
    },
    {
      key: "createdDate",
      label: "Request Date",
      sortable: true,
    },
    {
      key: "actions",
      label: "Action",
      width: "w-[5%]",
      align: "center",
      render: renderActionsColumn,
    },
  ];

  // Individual users table columns
  const individualColumns = [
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
      key: "createdDate",
      label: "Request Date",
      sortable: true,
    },
    {
      key: "actions",
      label: "Action",
      width: "w-[5%]",
      align: "center",
      render: renderActionsColumn,
    },
  ];

  return (
    <Tooltip.Provider>
      <div className="min-h-screen bg-gray-50 p-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-4 gap-6 mb-8">
          {/* Total Organization */}
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-4xl font-bold text-gray-900 mb-2">
                  {totalOrganizations}
                </div>
                <div className="text-gray-600 text-sm font-medium">
                  Total Organization
                </div>
              </div>
              <div className="w-14 h-14 bg-purple-100 rounded-lg flex items-center justify-center">
                <Building2 className="w-7 h-7 text-purple-600" />
              </div>
            </div>
          </div>

          {/* Active Organization */}
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-4xl font-bold text-gray-900 mb-2">
                  {activeOrganizations}
                </div>
                <div className="text-gray-600 text-sm font-medium">
                  Active Organization
                </div>
              </div>
              <div className="w-14 h-14 bg-green-100 rounded-lg flex items-center justify-center">
                <CheckCircle className="w-7 h-7 text-green-600" />
              </div>
            </div>
          </div>

          {/* Pending Request */}
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-4xl font-bold text-gray-900 mb-2">
                  {pendingRequests}
                </div>
                <div className="text-gray-600 text-sm font-medium">
                  Pending Request
                </div>
              </div>
              <div className="w-14 h-14 bg-yellow-100 rounded-lg flex items-center justify-center">
                <Clock className="w-7 h-7 text-yellow-600" />
              </div>
            </div>
          </div>

          {/* Total Individual Users */}
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-4xl font-bold text-gray-900 mb-2">
                  {totalIndividualUsers}
                </div>
                <div className="text-gray-600 text-sm font-medium">
                  Total Individual Users
                </div>
              </div>
              <div className="w-14 h-14 bg-blue-100 rounded-lg flex items-center justify-center">
                <Users className="w-7 h-7 text-blue-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Organization Management Section */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          {/* Header */}
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-gray-900">
                Pending Requests
              </h2>

              {/* Toggle Button */}
              <div className="flex items-center bg-gray-100 rounded-full p-1">
                <button
                  onClick={() => handleViewTypeChange("organization")}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                    viewType === "organization"
                      ? "bg-[#E83F24] text-white"
                      : "text-gray-700 hover:bg-gray-200"
                  }`}
                >
                  Organization
                </button>
                <button
                  onClick={() => handleViewTypeChange("individual")}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                    viewType === "individual"
                      ? "bg-[#E83F24] text-white"
                      : "text-gray-700 hover:bg-gray-200"
                  }`}
                >
                  Individual Users
                </button>
              </div>
            </div>
          </div>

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
                  <DropdownMenu.Item
                    className="px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded cursor-pointer outline-none"
                    onSelect={() => handleFilterSelect("All Requests")}
                  >
                    All Requests
                  </DropdownMenu.Item>
                  <DropdownMenu.Item
                    className="px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded cursor-pointer outline-none"
                    onSelect={() => handleFilterSelect("Today")}
                  >
                    Today
                  </DropdownMenu.Item>
                  <DropdownMenu.Item
                    className="px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded cursor-pointer outline-none"
                    onSelect={() => handleFilterSelect("This Week")}
                  >
                    This Week
                  </DropdownMenu.Item>
                  <DropdownMenu.Item
                    className="px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded cursor-pointer outline-none"
                    onSelect={() => handleFilterSelect("This Month")}
                  >
                    This Month
                  </DropdownMenu.Item>
                </DropdownMenu.Content>
              </DropdownMenu.Portal>
            </DropdownMenu.Root>
          </div>

          {/* Table */}
          {viewType === "organization" ? (
            <Table
              columns={organizationColumns}
              data={filteredOrganizationUsers}
              keyField="id"
              searchPlaceholder="Search organizations"
              searchable={false}
              paginated={true}
              defaultItemsPerPage={5}
            />
          ) : (
            <Table
              columns={individualColumns}
              data={filteredIndividualUsers}
              keyField="id"
              searchPlaceholder="Search users"
              searchable={false}
              paginated={true}
              defaultItemsPerPage={5}
            />
          )}
        </div>

        {/* Approve User Dialog */}
        <ApproveUserDialog
          open={approveDialogOpen}
          onClose={() => setApproveDialogOpen(false)}
          user={selectedUser}
          onApprove={handleApprove}
          userType={viewType}
        />

        {/* Reject User Dialog */}
        <RejectUserDialog
          open={rejectDialogOpen}
          onClose={() => setRejectDialogOpen(false)}
          user={selectedUser}
          onReject={handleReject}
          userType={viewType}
        />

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
                  {viewType === "organization"
                    ? "Organization Details"
                    : "User Details"}
                </Dialog.Title>
                <div className="flex items-center gap-2">
                  {!isEditing && (
                    <button
                      onClick={handleEdit}
                      className="p-2 hover:bg-gray-100 rounded-md transition-colors"
                      title="Edit"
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

              <SimpleBar className="flex-1 px-6 pb-6" style={{ maxHeight: "calc(90vh - 80px)" }}>
              {selectedRowData && (
                <div className="space-y-4">
                  {viewType === "organization" ? (
                    <>
                      {/* Row 1: Sender Name and Company Name - Both Read-only */}
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-500 mb-1">
                            Sender Name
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
                              {selectedRowData.firstName}{" "}
                              {selectedRowData.lastName}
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
                              value={editedData.organizationName}
                              readOnly
                              className="w-full h-[38px] px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none bg-gray-50 cursor-not-allowed"
                            />
                          ) : (
                            <p className="text-base text-gray-800 font-semibold">
                              {selectedRowData.organizationName}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Row 2: Email and Contact Number */}
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-500 mb-1">
                            Email
                          </label>
                          {isEditing ? (
                            <input
                              type="email"
                              value={editedData.organizationEmail}
                              onChange={(e) =>
                                handleFieldChange(
                                  "organizationEmail",
                                  e.target.value
                                )
                              }
                              className="w-full h-[38px] px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none"
                            />
                          ) : (
                            <p className="text-base text-gray-800 font-semibold">
                              {selectedRowData.organizationEmail}
                            </p>
                          )}
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-500 mb-1">
                            Contact Number
                          </label>
                          {isEditing ? (
                            <input
                              type="text"
                              value={editedData.organizationContactNumber}
                              onChange={(e) =>
                                handleFieldChange(
                                  "organizationContactNumber",
                                  e.target.value
                                )
                              }
                              className="w-full h-[38px] px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none"
                            />
                          ) : (
                            <p className="text-base text-gray-800 font-semibold">
                              {selectedRowData.organizationContactNumber}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Row 3: Max Users and Created Date */}
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-500 mb-1">
                            Max Users
                          </label>
                          {isEditing ? (
                            <input
                              type="text"
                              value={editedData.numberOfUsers || ""}
                              onChange={(e) => {
                                const value = e.target.value;
                                // Only allow numbers
                                if (value === "" || /^\d+$/.test(value)) {
                                  handleFieldChange("numberOfUsers", value);
                                }
                              }}
                              className="w-full h-[38px] px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none"
                            />
                          ) : (
                            <p className="text-base text-gray-800 font-semibold">
                              {selectedRowData.numberOfUsers || "N/A"}
                            </p>
                          )}
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-500 mb-1">
                            Request Date
                          </label>
                          {isEditing ? (
                            <input
                              type="text"
                              value={editedData.createdDate}
                              readOnly
                              className="w-full h-[38px] px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none bg-gray-50 cursor-not-allowed"
                            />
                          ) : (
                            <p className="text-base text-gray-800 font-semibold">
                              {selectedRowData.createdDate}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Address - Full Width */}
                      <div>
                        <label className="block text-sm font-medium text-gray-500 mb-1">
                          Address
                        </label>
                        {isEditing ? (
                          <input
                            type="text"
                            value={editedData.organizationAddress || ""}
                            onChange={(e) =>
                              handleFieldChange(
                                "organizationAddress",
                                e.target.value
                              )
                            }
                            className="w-full h-[38px] px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none"
                          />
                        ) : (
                          <p className="text-base text-gray-800 font-semibold">
                            {selectedRowData.organizationAddress || "N/A"}
                          </p>
                        )}
                      </div>

                      {/* Row 4: Modules - Full Width */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-3">
                          Enabled Modules
                        </label>
                        {isEditing ? (
                          <div className="flex flex-wrap gap-4">
                            {availableModules.map((module) => (
                              <label
                                key={module}
                                className="flex items-center gap-2 cursor-pointer"
                              >
                                <Checkbox.Root
                                  checked={editedData.modules?.includes(module)}
                                  onCheckedChange={() =>
                                    handleModuleToggle(module)
                                  }
                                  className="w-5 h-5 border border-gray-300 rounded flex items-center justify-center data-[state=checked]:bg-[#E83F24] data-[state=checked]:border-[#E83F24] transition-colors"
                                >
                                  <Checkbox.Indicator>
                                    <Check
                                      className="w-4 h-4 text-white"
                                      strokeWidth={3}
                                    />
                                  </Checkbox.Indicator>
                                </Checkbox.Root>
                                <span className="text-sm text-gray-700">
                                  {module}
                                </span>
                              </label>
                            ))}
                          </div>
                        ) : (
                          <div className="flex flex-wrap gap-2">
                            {selectedRowData.modules?.map((module, index) => (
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
                    </>
                  ) : (
                    <>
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
                                  onChange={(e) =>
                                    handleFieldChange("email", e.target.value)
                                  }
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
                                Request Date
                              </label>
                              {isEditing ? (
                                <input
                                  type="text"
                                  value={editedData.createdDate}
                                  readOnly
                                  className="w-full h-[38px] px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none bg-gray-50 cursor-not-allowed"
                                />
                              ) : (
                                <p className="text-base text-gray-800 font-semibold">
                                  {editedData.createdDate}
                                </p>
                              )}
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-500 mb-1">
                                Contact Number
                              </label>
                              {isEditing ? (
                                <input
                                  type="text"
                                  value={editedData.contactNumber}
                                  onChange={(e) =>
                                    handleFieldChange(
                                      "contactNumber",
                                      e.target.value
                                    )
                                  }
                                  className="w-full h-[38px] px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none"
                                />
                              ) : (
                                <p className="text-base text-gray-800 font-semibold">
                                  {editedData.contactNumber}
                                </p>
                              )}
                            </div>
                          </div>

                          <div>
                            <label className="block text-sm font-medium text-gray-500 mb-1">
                              Company Name
                            </label>
                            {isEditing ? (
                              <input
                                type="text"
                                value={editedData.companyName || ""}
                                onChange={(e) =>
                                  handleFieldChange(
                                    "companyName",
                                    e.target.value
                                  )
                                }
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
                                  <label
                                    key={module}
                                    className="flex items-center gap-2 cursor-pointer"
                                  >
                                    <Checkbox.Root
                                      checked={editedData.modules?.includes(
                                        module
                                      )}
                                      onCheckedChange={() =>
                                        handleModuleToggle(module)
                                      }
                                      className="w-5 h-5 border border-gray-300 rounded flex items-center justify-center data-[state=checked]:bg-[#E83F24] data-[state=checked]:border-[#E83F24] transition-colors"
                                    >
                                      <Checkbox.Indicator>
                                        <Check
                                          className="w-4 h-4 text-white"
                                          strokeWidth={3}
                                        />
                                      </Checkbox.Indicator>
                                    </Checkbox.Root>
                                    <span className="text-sm text-gray-700">
                                      {module}
                                    </span>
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
                        </div>
                      )}
                    </>
                  )}

                  {/* Save and Cancel Buttons */}
                  {isEditing && (
                    <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
                      <button
                        onClick={handleCancel}
                        className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={handleSave}
                        className="px-4 py-2 text-sm font-medium text-white bg-[#E83F24] rounded-md hover:bg-[#d63820] focus:outline-none"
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
      </div>
    </Tooltip.Provider>
  );
};

export default SuperAdminDashboard;
