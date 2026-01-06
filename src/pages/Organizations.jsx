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
  ChevronDown,
  MoreVertical,
  Search,
  Filter,
  Check,
} from "lucide-react";
import DataTable from "../components/ui/DataTable";
import DatePicker from "../components/DatePicker";
import ConfirmationDialog from "../components/ConfirmationDialog";

const Organizations = () => {
  // Get data from Redux via useAppData hook
  const {
    availableModules,
    organizationApprovalRequests,
  } = useAppData();

  const [viewDetailsDialogOpen, setViewDetailsDialogOpen] = useState(false);
  const [selectedRowData, setSelectedRowData] = useState(null);
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
  const [pendingToggle, setPendingToggle] = useState(null);
  const [expandedRows, setExpandedRows] = useState(new Set());
  const [searchTerm, setSearchTerm] = useState("");
  const [fromDate, setFromDate] = useState(null);
  const [toDate, setToDate] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editedData, setEditedData] = useState(null);
  const [userConfirmDialogOpen, setUserConfirmDialogOpen] = useState(false);
  const [pendingUserToggle, setPendingUserToggle] = useState(null);
  const [selectedUser, setSelectedUser] = useState(null);
  const [selectedUserOrgId, setSelectedUserOrgId] = useState(null);
  const [userDetailsDialogOpen, setUserDetailsDialogOpen] = useState(false);
  const [isEditingUser, setIsEditingUser] = useState(false);
  const [editedUserData, setEditedUserData] = useState(null);
  const [userSearchTerms, setUserSearchTerms] = useState({});

  // Use organization approval requests data from Redux store (loaded from JSON via DataWrapper)
  // This data is used for organization approval workflow with pending/approved/rejected status
  const initialOrganizationUsers = organizationApprovalRequests || [];

  // State to manage organization users with localStorage persistence
  const [organizationUsers, setOrganizationUsers] = useState(() => {
    const stored = localStorage.getItem("organizationUsersState");
    if (stored) {
      try {
        const parsedData = JSON.parse(stored);

        // Check if data structure is valid
        let needsMigration =
          parsedData.length > 0 &&
          (!Array.isArray(parsedData[0].admins) ||
            !parsedData[0].organizationContactNumber ||
            !parsedData[0].organizationAddress ||
            !Array.isArray(parsedData[0].usersList) ||
            // Check if usersList has modules array and correct role format
            (parsedData[0].usersList.length > 0 &&
              (!Array.isArray(parsedData[0].usersList[0].modules) ||
                (parsedData[0].usersList[0].role &&
                  parsedData[0].usersList[0].role !== "admin" &&
                  parsedData[0].usersList[0].role !== "user"))));

        // Additional check: Verify users only have modules that organization has
        if (!needsMigration && parsedData.length > 0) {
          for (const org of parsedData) {
            if (org.usersList && org.modules) {
              for (const user of org.usersList) {
                if (user.modules) {
                  // Check if user has any module not in organization's modules
                  const hasInvalidModule = user.modules.some(
                    (userModule) => !org.modules.includes(userModule)
                  );
                  if (hasInvalidModule) {
                    needsMigration = true;
                    console.log(
                      `Found user with invalid modules in ${org.organizationName}`
                    );
                    break;
                  }
                }
              }
              if (needsMigration) break;
            }
          }
        }

        if (needsMigration) {
          console.log(
            "Migrating organization data to sync user modules with organization modules..."
          );
          localStorage.setItem(
            "organizationUsersState",
            JSON.stringify(initialOrganizationUsers)
          );
          return initialOrganizationUsers;
        }
        return parsedData;
      } catch (e) {
        console.error("Error parsing stored data:", e);
        return initialOrganizationUsers;
      }
    }
    return initialOrganizationUsers;
  });

  // Show all users (no filtering)
  const displayUsers = useMemo(() => {
    return organizationUsers;
  }, [organizationUsers]);

  const handleViewDetails = (rowData) => {
    setSelectedRowData(rowData);
    setViewDetailsDialogOpen(true);
  };

  // Edit handlers
  const handleEdit = () => {
    setEditedData({ ...selectedRowData });
    setIsEditing(true);
  };

  const handleSave = () => {
    setOrganizationUsers((prevOrgs) => {
      const updatedOrgs = prevOrgs.map((org) =>
        org.id === editedData.id ? editedData : org
      );
      localStorage.setItem(
        "organizationUsersState",
        JSON.stringify(updatedOrgs)
      );
      return updatedOrgs;
    });
    setSelectedRowData(editedData);
    setIsEditing(false);
    toast.success("Organization details updated successfully");
  };

  const handleCancel = () => {
    setEditedData(null);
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

  // Toggle row expansion
  const toggleRowExpansion = (rowId) => {
    setExpandedRows((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(rowId)) {
        newSet.delete(rowId);
      } else {
        newSet.add(rowId);
      }
      return newSet;
    });
  };

  // Users column render with expand button
  const renderUsersColumn = (userCount, item) => {
    const isExpanded = expandedRows.has(item.id);
    return (
      <button
        onClick={() => toggleRowExpansion(item.id)}
        className="inline-flex items-center gap-2 px-3 py-1.5 bg-gradient-to-r from-gray-100 to-gray-50 hover:from-gray-200 hover:to-gray-100 border border-gray-300 rounded-lg transition-all hover:shadow-sm focus:outline-none group"
      >
        <span className="text-sm font-semibold text-gray-700">{userCount}</span>
        <ChevronDown
          className={`w-4 h-4 text-gray-600 transition-transform ${
            isExpanded ? "rotate-180" : ""
          }`}
        />
      </button>
    );
  };

  // Modules column render with Popover
  const renderModulesColumn = (modules) => (
    <Popover.Root>
      <Popover.Trigger asChild>
        <button className="inline-flex items-center gap-2 px-3 py-1.5 bg-gradient-to-r from-gray-100 to-gray-50 hover:from-gray-200 hover:to-gray-100 border border-gray-300 rounded-lg transition-all hover:shadow-sm focus:outline-none group">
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
    const organization = organizationUsers.find((org) => org.id === id);
    setPendingToggle({ id, organization });
    setConfirmDialogOpen(true);
  };

  // Confirm status toggle
  const confirmStatusToggle = () => {
    if (pendingToggle) {
      const isDeactivating = pendingToggle.organization.status === "approved";
      const orgName = pendingToggle.organization.organizationName;

      setOrganizationUsers((prevUsers) => {
        const updatedUsers = prevUsers.map((user) =>
          user.id === pendingToggle.id
            ? {
                ...user,
                status: user.status === "approved" ? "inactive" : "approved",
              }
            : user
        );
        // Persist to localStorage
        localStorage.setItem(
          "organizationUsersState",
          JSON.stringify(updatedUsers)
        );
        return updatedUsers;
      });

      // Show success toast
      if (isDeactivating) {
        toast.error(`${orgName} has been deactivated`);
      } else {
        toast.success(`${orgName} has been activated`);
      }

      setPendingToggle(null);
    }
  };

  // Handle user status toggle - show confirmation dialog
  const handleUserStatusToggle = (organizationId, user) => {
    const organization = organizationUsers.find((org) => org.id === organizationId);
    setPendingUserToggle({ organizationId, user, organization });
    setUserConfirmDialogOpen(true);
  };

  // Confirm user status toggle
  const confirmUserStatusToggle = () => {
    if (pendingUserToggle) {
      const { organizationId, user } = pendingUserToggle;
      const isDeactivating = user.status === "Active";
      const userName = user.name;

      setOrganizationUsers((prevOrgs) => {
        const updatedOrgs = prevOrgs.map((org) => {
          if (org.id === organizationId) {
            return {
              ...org,
              usersList: org.usersList.map((u) =>
                u.id === user.id
                  ? { ...u, status: u.status === "Active" ? "Inactive" : "Active" }
                  : u
              ),
            };
          }
          return org;
        });
        // Persist to localStorage
        localStorage.setItem("organizationUsersState", JSON.stringify(updatedOrgs));
        return updatedOrgs;
      });

      // Update selected row data if viewing the same organization
      if (selectedRowData && selectedRowData.id === organizationId) {
        setSelectedRowData((prev) => ({
          ...prev,
          usersList: prev.usersList.map((u) =>
            u.id === user.id
              ? { ...u, status: u.status === "Active" ? "Inactive" : "Active" }
              : u
          ),
        }));
      }

      // Show success toast
      if (isDeactivating) {
        toast.error(`${userName} has been deactivated`);
      } else {
        toast.success(`${userName} has been activated`);
      }

      setPendingUserToggle(null);
    }
  };

  // Handle view user details
  const handleViewUser = (user, organizationId) => {
    setSelectedUser(user);
    setSelectedUserOrgId(organizationId);
    setUserDetailsDialogOpen(true);
  };

  // Handle edit user in details dialog
  const handleEditUserDetails = () => {
    setEditedUserData({ ...selectedUser });
    setIsEditingUser(true);
  };

  // Handle save user details
  const handleSaveUserDetails = () => {
    if (!editedUserData || !selectedUser || !selectedUserOrgId) return;

    setOrganizationUsers((prevOrgs) => {
      const updatedOrgs = prevOrgs.map((org) => {
        if (org.id === selectedUserOrgId) {
          return {
            ...org,
            usersList: org.usersList.map((u) =>
              u.id === selectedUser.id && u.email === selectedUser.email
                ? editedUserData
                : u
            ),
          };
        }
        return org;
      });
      localStorage.setItem("organizationUsersState", JSON.stringify(updatedOrgs));
      return updatedOrgs;
    });

    // Update selected row data if viewing the same organization
    if (selectedRowData && selectedRowData.id === selectedUserOrgId) {
      setSelectedRowData((prev) => ({
        ...prev,
        usersList: prev.usersList.map((u) =>
          u.id === selectedUser.id && u.email === selectedUser.email
            ? editedUserData
            : u
        ),
      }));
    }

    setSelectedUser(editedUserData);
    setIsEditingUser(false);
    setEditedUserData(null);
    toast.success("User details updated successfully");
  };

  // Handle cancel user edit
  const handleCancelUserEdit = () => {
    setEditedUserData(null);
    setIsEditingUser(false);
  };

  // Handle user field change
  const handleUserFieldChange = (field, value) => {
    setEditedUserData((prev) => ({ ...prev, [field]: value }));
  };

  // Handle user module toggle
  const handleUserModuleToggle = (module) => {
    setEditedUserData((prev) => ({
      ...prev,
      modules: prev.modules.includes(module)
        ? prev.modules.filter((m) => m !== module)
        : [...prev.modules, module],
    }));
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
      key: "senderName",
      label: "Sender Name",
      sortable: true,
      render: (_, item) => {
        const firstName = item.admins?.[0]?.name.split(" ")[0];
        return <span className="text-sm text-gray-700">{firstName || "N/A"}</span>;
      },
    },
    {
      key: "organizationName",
      label: "Company Name",
      sortable: true,
    },
    {
      key: "email",
      label: "Email",
      sortable: false,
      render: (_, item) => (
        <span className="text-sm text-gray-700">
          {item.admins?.[0]?.email || "N/A"}
        </span>
      ),
    },
    
    {
      key: "users",
      label: "Users",
      align: "left",
      sortable: true,
      render: renderUsersColumn,
    },

    {
      key: "modules",
      label: "Modules",
      sortable: true,
      render: renderModulesColumn,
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
                  All Organizations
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
        <DataTable
          columns={columns}
          data={displayUsers}
          keyField="id"
          searchPlaceholder="Search organizations"
          searchable={false}
          paginated={true}
          defaultItemsPerPage={5}
          rowClassName={(item) =>
            item.status !== "approved" ? "bg-gray-100" : ""
          }
          externalExpandedRows={expandedRows}
          showExpandColumn={false}
          className="shadow-none rounded-none"
          renderSubComponent={(row) => {
            const userSearchTerm = userSearchTerms[row.id] || "";
            const filteredUsersList = row.usersList?.filter((user) => {
              if (!userSearchTerm) return true;
              const term = userSearchTerm.toLowerCase();
              return (
                user.name?.toLowerCase().includes(term) ||
                user.email?.toLowerCase().includes(term) ||
                user.role?.toLowerCase().includes(term)
              );
            }) || [];

            return (
            <div className="bg-white rounded-lg border border-gray-200 p-4">
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-sm font-semibold text-gray-700">
                  Users List ({row.usersList?.length || 0} users)
                </h4>
                <div className="relative" style={{ width: "calc(100% - 180px)", maxWidth: "300px" }}>
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    type="text"
                    placeholder="Search"
                    value={userSearchTerm}
                    onChange={(e) => setUserSearchTerms(prev => ({ ...prev, [row.id]: e.target.value }))}
                    className="w-full pl-9 pr-4 py-1.5 border border-gray-300 rounded-md text-sm focus:outline-none focus:border-gray-400"
                  />
                </div>
              </div>
              <SimpleBar style={{ maxHeight: "350px" }}>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200 sticky top-0 z-10">
                    <tr>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 whitespace-nowrap">
                        Name
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 whitespace-nowrap">
                        Email
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 whitespace-nowrap">
                        Role
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 whitespace-nowrap">
                        Modules
                      </th>
                      <th className="px-4 py-3 text-center text-sm font-semibold text-gray-700 whitespace-nowrap">
                        Active/Inactive
                      </th>
                      <th className="px-4 py-3 text-center text-sm font-semibold text-gray-700 whitespace-nowrap">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {filteredUsersList.map((user) => (
                      <tr
                        key={user.id}
                        className={`transition-colors ${
                          user.status === "Inactive"
                            ? "bg-gray-100 hover:bg-gray-150"
                            : "hover:bg-gray-50"
                        }`}
                      >
                        <td className="px-4 py-4 text-sm text-gray-900">
                          {user.name}
                        </td>
                        <td className="px-4 py-4 text-sm text-gray-600">
                          {user.email}
                        </td>
                        <td className="px-4 py-4 text-sm text-gray-600">
                          {user.role}
                        </td>
                        <td className="px-4 py-4 text-sm text-gray-600">
                          <Popover.Root>
                            <Popover.Trigger asChild>
                              <button className="inline-flex items-center gap-2 px-2 py-1.5 bg-gradient-to-r from-gray-100 to-gray-50 hover:from-gray-200 hover:to-gray-100 border border-gray-300 rounded-lg transition-all hover:shadow-sm focus:outline-none group">
                                <span className="text-sm font-semibold text-gray-700">
                                  {user.modules?.length || 0}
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
                                    {user.modules?.map((module, index) => (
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
                        </td>
                        <td className="px-4 py-4 text-sm text-gray-600">
                          <div className="flex justify-center">
                            <label className="relative inline-flex items-center cursor-pointer">
                              <input
                                type="checkbox"
                                checked={user.status === "Active"}
                                onChange={() => handleUserStatusToggle(row.id, user)}
                                className="sr-only peer"
                              />
                              <div className="w-11 h-6 bg-gray-400 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-[1.25rem] after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all after:shadow-md peer-checked:bg-[#E83F24]"></div>
                            </label>
                          </div>
                        </td>
                        <td className="px-4 py-4 text-sm text-gray-600">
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
                                    onSelect={() => handleViewUser(user, row.id)}
                                  >
                                    <Eye className="w-4 h-4" />
                                    View
                                  </DropdownMenu.Item>
                                </DropdownMenu.Content>
                              </DropdownMenu.Portal>
                            </DropdownMenu.Root>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              </SimpleBar>
            </div>
          );
          }}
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
                  Organization Details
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
                <div className="space-y-6">
                  {/* 2-Column Grid Layout */}
                  <div className="grid grid-cols-2 gap-x-6 gap-y-4">
                     {/* Sender Name */}
                     <div>
                      <label className="block text-sm font-medium text-gray-500 mb-1">
                        Sender Name
                      </label>
                      {isEditing ? (
                        <input
                          type="text"
                          value={selectedRowData.admins?.[0]?.name.split(" ")[0] || ""}
                          readOnly
                          className="w-full h-[38px] px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none bg-gray-50 cursor-not-allowed"
                        />
                      ) : (
                        <p className="text-base text-gray-800 font-semibold">
                          {selectedRowData.admins?.[0]?.name.split(" ")[0] || "N/A"}
                        </p>
                      )}
                    </div>
                    {/* Company Name */}
                    <div>
                      <label className="block text-sm font-medium text-gray-500 mb-1">
                        Company Name
                      </label>
                      {isEditing ? (
                        <input
                          type="text"
                          value={selectedRowData.organizationName}
                          readOnly
                          className="w-full h-[38px] px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none bg-gray-50 cursor-not-allowed"
                        />
                      ) : (
                        <p className="text-base text-gray-800 font-semibold">
                          {selectedRowData.organizationName}
                        </p>
                      )}
                    </div>    
                    {/* Email */}
                    <div>
                      <label className="block text-sm font-medium text-gray-500 mb-1">
                        Email
                      </label>
                      {isEditing ? (
                        <input
                          type="email"
                          value={editedData.admins?.[0]?.email || ""}
                          onChange={(e) => {
                            const newAdmins = [...(editedData.admins || [])];
                            if (newAdmins[0]) {
                              newAdmins[0] = { ...newAdmins[0], email: e.target.value };
                            }
                            handleFieldChange("admins", newAdmins);
                          }}
                          className="w-full h-[38px] px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none"
                        />
                      ) : (
                        <p className="text-base text-gray-800 font-semibold">
                          {selectedRowData.admins?.[0]?.email || "N/A"}
                        </p>
                      )}
                    </div>

                    {/* # of Admins */}
                    <div>
                      <label className="block text-sm font-medium text-gray-500 mb-1">
                        # of Admins
                      </label>
                      {isEditing ? (
                        <input
                          type="number"
                          value={editedData.admins?.length || 0}
                          readOnly
                          className="w-full h-[38px] px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none bg-gray-50 cursor-not-allowed"
                        />
                      ) : (
                        <p className="text-base text-gray-800 font-semibold">
                          {selectedRowData.admins?.length || 0}
                        </p>
                      )}
                    </div>

                    {/* Number of Users */}
                    <div>
                      <label className="block text-sm font-medium text-gray-500 mb-1">
                        Number of Users
                      </label>
                      {isEditing ? (
                        <input
                          type="number"
                          value={editedData.users}
                          onChange={(e) =>
                            handleFieldChange("users", parseInt(e.target.value) || 0)
                          }
                          className="w-full h-[38px] px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none"
                        />
                      ) : (
                        <p className="text-base text-gray-800 font-semibold">
                          {selectedRowData.users}
                        </p>
                      )}
                    </div>

                    {/* Registered Date */}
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
                          {selectedRowData.registeredDate}
                        </p>
                      )}
                    </div>

                    {/* Status */}
                    <div>
                      <label className="block text-sm font-medium text-gray-500 mb-1">
                        Status
                      </label>
                      {isEditing ? (
                        <Select
                          value={editedData.status === "approved" ? "Active" : "Inactive"}
                          onValueChange={(val) =>
                            handleFieldChange(
                              "status",
                              val === "Active" ? "approved" : "inactive"
                            )
                          }
                          options={[
                            { value: "Active", label: "Active" },
                            { value: "Inactive", label: "Inactive" },
                          ]}
                        />
                      ) : (
                        <div className="flex items-center gap-2">
                          {selectedRowData.status === "approved" ? (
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

                    {/* Contact Number */}
                    <div>
                      <label className="block text-sm font-medium text-gray-500 mb-1">
                        Contact Number
                      </label>
                      {isEditing ? (
                        <input
                          type="text"
                          value={editedData.organizationContactNumber}
                          onChange={(e) =>
                            handleFieldChange("organizationContactNumber", e.target.value)
                          }
                          className="w-full h-[38px] px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none"
                        />
                      ) : (
                        <p className="text-base text-gray-800 font-semibold">
                          {selectedRowData.organizationContactNumber}
                        </p>
                      )}
                    </div>

                    {/* Address - Spans 2 columns */}
                    <div className="col-span-2">
                      <label className="block text-sm font-medium text-gray-500 mb-1">
                        Address
                      </label>
                      {isEditing ? (
                        <input
                          type="text"
                          value={editedData.organizationAddress}
                          onChange={(e) =>
                            handleFieldChange("organizationAddress", e.target.value)
                          }
                          className="w-full h-[38px] px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none"
                        />
                      ) : (
                        <p className="text-base text-gray-800 font-semibold">
                          {selectedRowData.organizationAddress}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Modules - Full Width */}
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

                  {/* Admins Table - Full Width */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-3">
                      Admins
                    </label>
                    <div className="border border-gray-200 rounded-lg overflow-hidden">
                      <table className="w-full">
                        <thead className="bg-gray-50 border-b border-gray-200">
                          <tr>
                            <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 whitespace-nowrap">
                              Admin Name
                            </th>
                            <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 whitespace-nowrap">
                              Admin Email
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                          {selectedRowData.admins?.map((admin, index) => (
                            <tr
                              key={index}
                              className="hover:bg-gray-50 transition-colors"
                            >
                              <td className="px-4 py-4 text-sm text-gray-600">
                                {admin.name}
                              </td>
                              <td className="px-4 py-4 text-sm text-gray-600">
                                {admin.email}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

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

        {/* Confirmation Dialog for Status Toggle */}
        <ConfirmationDialog
          open={confirmDialogOpen}
          onOpenChange={setConfirmDialogOpen}
          onConfirm={confirmStatusToggle}
          title={
            pendingToggle?.organization?.status === "approved"
              ? "Deactivate Organization"
              : "Activate Organization"
          }
          description={
            pendingToggle?.organization?.status === "approved"
              ? `Are you sure you want to deactivate "${pendingToggle?.organization?.organizationName}"? This will disable access for all users in this organization.`
              : `Are you sure you want to activate "${pendingToggle?.organization?.organizationName}"? This will enable access for all users in this organization.`
          }
          confirmText={
            pendingToggle?.organization?.status === "approved"
              ? "Deactivate"
              : "Activate"
          }
          cancelText="Cancel"
          variant={
            pendingToggle?.organization?.status === "approved"
              ? "warning"
              : "info"
          }
        />

        {/* Confirmation Dialog for User Status Toggle */}
        <ConfirmationDialog
          open={userConfirmDialogOpen}
          onOpenChange={setUserConfirmDialogOpen}
          onConfirm={confirmUserStatusToggle}
          title={
            pendingUserToggle?.user?.status === "Active"
              ? "Deactivate User"
              : "Activate User"
          }
          description={
            pendingUserToggle?.user?.status === "Active"
              ? `Are you sure you want to deactivate "${pendingUserToggle?.user?.name}" from "${pendingUserToggle?.organization?.organizationName}"? This will disable their access.`
              : `Are you sure you want to activate "${pendingUserToggle?.user?.name}" in "${pendingUserToggle?.organization?.organizationName}"? This will enable their access.`
          }
          confirmText={
            pendingUserToggle?.user?.status === "Active"
              ? "Deactivate"
              : "Activate"
          }
          cancelText="Cancel"
          variant={
            pendingUserToggle?.user?.status === "Active" ? "warning" : "info"
          }
        />

        {/* User Details Dialog */}
        <Dialog.Root
          open={userDetailsDialogOpen}
          onOpenChange={setUserDetailsDialogOpen}
        >
          <Dialog.Portal>
            <Dialog.Overlay className="fixed inset-0 bg-black bg-opacity-50 z-40" />
            <Dialog.Content
              className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white rounded-lg shadow-xl w-full max-w-2xl z-50 max-h-[90vh] flex flex-col"
              onInteractOutside={(e) => e.preventDefault()}
            >
              <div className="flex justify-between items-center p-6 pb-0">
                <Dialog.Title className="text-xl font-semibold text-gray-900">
                  User Details
                </Dialog.Title>
                <div className="flex items-center gap-2">
                  {!isEditingUser && (
                    <button
                      onClick={handleEditUserDetails}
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
              {selectedUser && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-x-6 gap-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-500 mb-1">
                        Name
                      </label>
                      {isEditingUser ? (
                        <input
                          type="text"
                          value={editedUserData.name}
                          onChange={(e) =>
                            handleUserFieldChange("name", e.target.value)
                          }
                          className="w-full h-[38px] px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none"
                        />
                      ) : (
                        <p className="text-base text-gray-800 font-semibold">
                          {selectedUser.name}
                        </p>
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-500 mb-1">
                        Email
                      </label>
                      {isEditingUser ? (
                        <input
                          type="email"
                          value={editedUserData.email}
                          onChange={(e) =>
                            handleUserFieldChange("email", e.target.value)
                          }
                          className="w-full h-[38px] px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none"
                        />
                      ) : (
                        <p className="text-base text-gray-800 font-semibold">
                          {selectedUser.email}
                        </p>
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-500 mb-1">
                        Role
                      </label>
                      {isEditingUser ? (
                        <Select
                          value={editedUserData.role}
                          onValueChange={(val) =>
                            handleUserFieldChange("role", val)
                          }
                          options={[
                            { value: "admin", label: "Admin" },
                            { value: "user", label: "User" },
                          ]}
                        />
                      ) : (
                        <p className="text-base text-gray-800 font-semibold capitalize">
                          {selectedUser.role}
                        </p>
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-500 mb-1">
                        Status
                      </label>
                      {isEditingUser ? (
                        <Select
                          value={editedUserData.status}
                          onValueChange={(val) =>
                            handleUserFieldChange("status", val)
                          }
                          options={[
                            { value: "Active", label: "Active" },
                            { value: "Inactive", label: "Inactive" },
                          ]}
                        />
                      ) : (
                        <div className="flex items-center gap-2">
                          {selectedUser.status === "Active" ? (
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
                  <div>
                    <label className="block text-sm font-medium text-gray-500 mb-2">
                      Enabled Modules
                    </label>
                    {isEditingUser ? (
                      <div className="flex flex-wrap gap-4">
                        {organizationUsers
                          .find((org) => org.id === selectedUserOrgId)
                          ?.modules?.map((module) => (
                            <label
                              key={module}
                              className="flex items-center gap-2 cursor-pointer"
                            >
                              <Checkbox.Root
                                checked={editedUserData.modules?.includes(module)}
                                onCheckedChange={() => handleUserModuleToggle(module)}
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
                    )}
                  </div>

                  {/* Save and Cancel Buttons */}
                  {isEditingUser && (
                    <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
                      <button
                        onClick={handleCancelUserEdit}
                        className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={handleSaveUserDetails}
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
  );
};

export default Organizations;
