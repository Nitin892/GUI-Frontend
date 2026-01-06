import React, { useState } from "react";
import { toast } from "react-toastify";
import { useSelector } from "react-redux";
import useAppData from "../hooks/useAppData";
import * as Popover from "@radix-ui/react-popover";
import * as Checkbox from "@radix-ui/react-checkbox";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { Badge } from "@radix-ui/themes";
import {
  Users,
  Clock,
  Plus,
  Eye,
  Info,
  Check,
  MoreVertical,
  UserRoundCheck,
  UserRoundX,
  ShieldCheck,
} from "lucide-react";
import Table from "../components/ui/Table";
import Card from "../components/ui/Card";
import Dialog from "../components/ui/Dialog";
import Input from "../components/ui/Input";
import Select from "../components/ui/Select";
import Button from "../components/ui/Button";
import StatusBadge from "../components/ui/StatusBadge";
import ConfirmationDialog from "../components/ConfirmationDialog";

const OrganizationUsers = () => {
  const currentUser = useSelector((state) => state.auth.user);

  // Get data from Redux via useAppData hook
  const {
    orgUsers,
    availableModules,
    addOrgUser,
    updateOrgUser,
    toggleOrgUserStatus,
  } = useAppData();

  const [addUserDialogOpen, setAddUserDialogOpen] = useState(false);
  const [viewDetailsDialogOpen, setViewDetailsDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
  const [pendingToggle, setPendingToggle] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    contactNumber: "",
    role: "user",
    modules: {
      dataUpload: false,
      preProcessing: false,
      analysis: false,
      query: false,
    },
  });
  const [formErrors, setFormErrors] = useState({});

  // Use data from Redux store
  const organizationUsers = orgUsers;

  // Calculate stats
  const totalUsers = organizationUsers.length;
  const activeUsers = organizationUsers.filter(
    (user) => user.status === "active"
  ).length;
  const pendingUsers = organizationUsers.filter(
    (user) => user.status === "pending"
  ).length;
  const inactiveUsers = organizationUsers.filter(
    (user) => user.status === "inactive"
  ).length;
  const totalAdmins = organizationUsers.filter(
    (user) => user.role === "Admin"
  ).length;

  // Overview cards configuration
  const overviewCards = [
    {
      title: "Total Users",
      value: totalUsers,
      icon: Users,
      bgColor: "bg-blue-50",
      iconColor: "text-blue-500",
    },
    {
      title: "Active Users",
      value: activeUsers,
      icon: UserRoundCheck,
      bgColor: "bg-green-50",
      iconColor: "text-green-500",
    },
    {
      title: "Inactive Users",
      value: inactiveUsers,
      icon: UserRoundX,
      bgColor: "bg-red-50",
      iconColor: "text-red-500",
    },
    {
      title: "Total Admins",
      value: totalAdmins,
      icon: ShieldCheck,
      bgColor: "bg-yellow-50",
      iconColor: "text-yellow-500",
    },
  ];

  // Actions column render
  const renderActionsColumn = (_, user) => (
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
              onSelect={() => handleViewDetails(user)}
            >
              <Eye className="w-4 h-4" />
              View
            </DropdownMenu.Item>
          </DropdownMenu.Content>
        </DropdownMenu.Portal>
      </DropdownMenu.Root>
    </div>
  );

  const handleViewDetails = (user) => {
    setSelectedUser(user);
    setViewDetailsDialogOpen(true);
  };

  // Modules column render with Popover
  const renderModulesColumn = (modules) => (
    <Popover.Root>
      <Popover.Trigger asChild>
        <button className="inline-flex items-center gap-2 px-3 py-1.5 bg-gradient-to-r from-gray-100 to-gray-50 hover:from-gray-200 hover:to-gray-100 border border-gray-300 rounded-lg transition-all hover:shadow-sm focus:outline-none group">
          <span className="text-sm font-semibold text-gray-700">
            {modules?.length || 0}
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
              {modules?.map((module, index) => (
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

  const handleModuleChange = (module) => (checked) => {
    setFormData((prev) => ({
      ...prev,
      modules: { ...prev.modules, [module]: checked },
    }));
  };

  const validateForm = () => {
    const errors = {};

    if (!formData.name.trim()) {
      errors.name = "Name is required";
    }

    if (!formData.email.trim()) {
      errors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errors.email = "Please enter a valid email address";
    }

    // Validate modules - at least one must be selected
    const hasAtLeastOneModule = Object.values(formData.modules).some(
      (value) => value === true
    );
    if (!hasAtLeastOneModule) {
      errors.modules = "Please select at least one module";
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleAddUser = () => {
    if (!validateForm()) {
      return;
    }

    // TODO: Implement actual API call to add user to organization
    toast.success(`User ${formData.name} has been added successfully`);
    setAddUserDialogOpen(false);
    setFormData({
      name: "",
      email: "",
      contactNumber: "",
      role: "user",
      modules: {
        dataUpload: false,
        preProcessing: false,
        analysis: false,
        query: false,
      },
    });
    setFormErrors({});
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    // Clear error for this field when user starts typing
    if (formErrors[name]) {
      setFormErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }
  };

  const handleDialogClose = () => {
    setAddUserDialogOpen(false);
    setFormData({
      name: "",
      email: "",
      contactNumber: "",
      role: "user",
      modules: {
        dataUpload: false,
        preProcessing: false,
        analysis: false,
        query: false,
      },
    });
    setFormErrors({});
  };

  // Handle status toggle - show confirmation dialog
  const handleStatusToggle = (id) => {
    const user = organizationUsers.find((u) => u.id === id);
    setPendingToggle({ id, user });
    setConfirmDialogOpen(true);
  };

  // Confirm status toggle
  const confirmStatusToggle = () => {
    if (pendingToggle) {
      const isDeactivating = pendingToggle.user.status === "active";
      const userName = pendingToggle.user.name;

      setOrganizationUsers((prevUsers) => {
        const updatedUsers = prevUsers.map((user) =>
          user.id === pendingToggle.id
            ? {
                ...user,
                status: user.status === "active" ? "inactive" : "active",
              }
            : user
        );
        // Persist to localStorage
        localStorage.setItem(
          "orgAdminUsersStateV2",
          JSON.stringify(updatedUsers)
        );
        return updatedUsers;
      });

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
    },
    {
      key: "email",
      label: "Email",
      sortable: true,
    },
    {
      key: "contactNumber",
      label: "Contact Number",
    },
    {
      key: "role",
      label: "Role",
      sortable: true,
    },
    {
      key: "modules",
      label: "Modules",
      sortable: true,
      render: renderModulesColumn,
    },
    {
      key: "joinedDate",
      label: "Joined Date",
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
              checked={item.status === "active"}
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
      label: "Action",
      width: "w-[5%]",
      align: "center",
      render: renderActionsColumn,
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* Overview Cards */}
      <div className="grid grid-cols-4 gap-6 mb-8">
        {overviewCards.map((card, index) => (
          <div key={index} className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-4xl font-bold text-gray-900 mb-2">
                  {card.value}
                </div>
                <div className="text-gray-600 text-sm font-medium">
                  {card.title}
                </div>
              </div>
              <div
                className={`w-14 h-14 ${card.bgColor} rounded-lg flex items-center justify-center`}
              >
                <card.icon className={`w-7 h-7 ${card.iconColor}`} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Users List Section */}
      <Card
        title="Organization Users"
        headerAction={
          <Button
            onClick={() => setAddUserDialogOpen(true)}
            variant="primary"
            icon={<Plus className="w-5 h-5" />}
          >
            Add User
          </Button>
        }
        noPadding
      >
        <Table
          columns={columns}
          data={organizationUsers}
          keyField="id"
          searchPlaceholder="Search users"
          searchable={true}
          paginated={true}
          defaultItemsPerPage={10}
          rowClassName={(item) =>
            item.status !== "active" ? "bg-gray-100" : ""
          }
        />
      </Card>

      {/* Add User Dialog */}
      <Dialog
        open={addUserDialogOpen}
        onClose={handleDialogClose}
        title="Add New User"
        maxWidth="max-w-md"
      >
        <div className="space-y-4">
          <Input
            label={
              <>
                Name <span className="text-red-500">*</span>
              </>
            }
            name="name"
            value={formData.name}
            onChange={handleInputChange}
            placeholder="Enter name"
            error={formErrors.name}
            required
          />

          <Input
            label={
              <>
                Email <span className="text-red-500">*</span>
              </>
            }
            type="email"
            name="email"
            value={formData.email}
            onChange={handleInputChange}
            placeholder="Enter your email"
            error={formErrors.email}
            required
          />

          <Input
            label="Contact Number"
            type="tel"
            name="contactNumber"
            value={formData.contactNumber}
            onChange={handleInputChange}
            placeholder="Enter contact number"
          />

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Role <span className="text-red-500">*</span>
            </label>
            <Select
              value={formData.role}
              onValueChange={(value) => {
                setFormData((prev) => ({ ...prev, role: value }));
                // Clear error for role field when user selects a value
                if (formErrors.role) {
                  setFormErrors((prev) => ({ ...prev, role: "" }));
                }
              }}
              placeholder="Select role"
              options={[
                { value: "user", label: "User" },
                { value: "admin", label: "Admin" },
              ]}
              className="w-full"
            />
            {formErrors.role && (
              <p className="mt-1 text-xs text-red-600">{formErrors.role}</p>
            )}
          </div>

          {/* Modules Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Select Modules <span className="text-red-500">*</span>
            </label>
            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-center space-x-3">
                <Checkbox.Root
                  id="data-upload"
                  checked={formData.modules.dataUpload}
                  onCheckedChange={handleModuleChange("dataUpload")}
                  className="w-5 h-5 bg-white border-2 border-gray-300 rounded flex items-center justify-center hover:border-[#E83F24] focus:outline-none data-[state=checked]:bg-[#E83F24] data-[state=checked]:border-[#E83F24]"
                >
                  <Checkbox.Indicator>
                    <Check className="w-4 h-4 text-white" />
                  </Checkbox.Indicator>
                </Checkbox.Root>
                <label
                  htmlFor="data-upload"
                  className="text-sm text-gray-700 cursor-pointer"
                >
                  Data Upload
                </label>
              </div>

              <div className="flex items-center space-x-3">
                <Checkbox.Root
                  id="pre-processing"
                  checked={formData.modules.preProcessing}
                  onCheckedChange={handleModuleChange("preProcessing")}
                  className="w-5 h-5 bg-white border-2 border-gray-300 rounded flex items-center justify-center hover:border-[#E83F24] focus:outline-none data-[state=checked]:bg-[#E83F24] data-[state=checked]:border-[#E83F24]"
                >
                  <Checkbox.Indicator>
                    <Check className="w-4 h-4 text-white" />
                  </Checkbox.Indicator>
                </Checkbox.Root>
                <label
                  htmlFor="pre-processing"
                  className="text-sm text-gray-700 cursor-pointer"
                >
                  Processed
                </label>
              </div>

              <div className="flex items-center space-x-3">
                <Checkbox.Root
                  id="analysis"
                  checked={formData.modules.analysis}
                  onCheckedChange={handleModuleChange("analysis")}
                  className="w-5 h-5 bg-white border-2 border-gray-300 rounded flex items-center justify-center hover:border-[#E83F24] focus:outline-none data-[state=checked]:bg-[#E83F24] data-[state=checked]:border-[#E83F24]"
                >
                  <Checkbox.Indicator>
                    <Check className="w-4 h-4 text-white" />
                  </Checkbox.Indicator>
                </Checkbox.Root>
                <label
                  htmlFor="analysis"
                  className="text-sm text-gray-700 cursor-pointer"
                >
                  Analysis
                </label>
              </div>

              <div className="flex items-center space-x-3">
                <Checkbox.Root
                  id="query"
                  checked={formData.modules.query}
                  onCheckedChange={handleModuleChange("query")}
                  className="w-5 h-5 bg-white border-2 border-gray-300 rounded flex items-center justify-center hover:border-[#E83F24] focus:outline-none data-[state=checked]:bg-[#E83F24] data-[state=checked]:border-[#E83F24]"
                >
                  <Checkbox.Indicator>
                    <Check className="w-4 h-4 text-white" />
                  </Checkbox.Indicator>
                </Checkbox.Root>
                <label
                  htmlFor="query"
                  className="text-sm text-gray-700 cursor-pointer"
                >
                  Query Window
                </label>
              </div>
            </div>
            {formErrors.modules && (
              <p className="mt-2 text-xs text-red-600">{formErrors.modules}</p>
            )}
          </div>
        </div>

        <div className="flex gap-3 mt-6">
          <Button onClick={handleDialogClose} variant="secondary" fullWidth>
            Cancel
          </Button>
          <Button onClick={handleAddUser} variant="primary" fullWidth>
            Add User
          </Button>
        </div>
      </Dialog>

      {/* View Details Dialog */}
      <Dialog
        open={viewDetailsDialogOpen}
        onClose={() => setViewDetailsDialogOpen(false)}
        title="User Details"
        maxWidth="max-w-2xl"
      >
        {selectedUser && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-500 mb-1">
                Name
              </label>
              <p className="text-base text-gray-800 font-semibold">
                {selectedUser.name}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">
                  Email
                </label>
                <p className="text-base text-gray-800 font-semibold">
                  {selectedUser.email}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">
                  Contact Number
                </label>
                <p className="text-base text-gray-800 font-semibold">
                  {selectedUser.contactNumber}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">
                  Role
                </label>
                <p className="text-base text-gray-800 font-semibold">
                  {selectedUser.role}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">
                  Joined Date
                </label>
                <p className="text-base text-gray-800 font-semibold">
                  {selectedUser.joinedDate}
                </p>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Enabled Modules
              </label>
              <div className="flex flex-wrap gap-2">
                {selectedUser.modules?.map((module, index) => (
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
            </div>
          </div>
        )}
      </Dialog>

      {/* Confirmation Dialog for Status Toggle */}
      <ConfirmationDialog
        open={confirmDialogOpen}
        onOpenChange={setConfirmDialogOpen}
        onConfirm={confirmStatusToggle}
        title={
          pendingToggle?.user?.status === "active"
            ? "Deactivate User"
            : "Activate User"
        }
        description={
          pendingToggle?.user?.status === "active"
            ? `Are you sure you want to deactivate "${pendingToggle?.user?.name}"? This will disable their access.`
            : `Are you sure you want to activate "${pendingToggle?.user?.name}"? This will enable their access.`
        }
        confirmText={
          pendingToggle?.user?.status === "active" ? "Deactivate" : "Activate"
        }
        cancelText="Cancel"
        variant={pendingToggle?.user?.status === "active" ? "warning" : "info"}
      />
    </div>
  );
};

export default OrganizationUsers;
