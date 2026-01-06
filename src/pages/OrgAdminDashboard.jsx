import React, { useState } from "react";
import useAppData from "../hooks/useAppData";
import * as Popover from "@radix-ui/react-popover";
import * as Dialog from "@radix-ui/react-dialog";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { Badge } from "@radix-ui/themes";
import SimpleBar from "simplebar-react";
import "simplebar-react/dist/simplebar.min.css";
import Table from "../components/ui/Table";
import {
  X,
  Eye,
  Info,
  FileUp,
  File,
  Settings,
  Beaker,
  MoreVertical,
} from "lucide-react";

const OrgAdminDashboard = () => {
  // Get data from Redux via useAppData hook
  const { orgAdminPendingUsers, dashboardStats } = useAppData();

  const [viewDetailsDialogOpen, setViewDetailsDialogOpen] = useState(false);
  const [selectedRowData, setSelectedRowData] = useState(null);

  // Use data from Redux store
  const pendingUsers = orgAdminPendingUsers;

  // Stats from Redux store
  const stats = {
    totalUploadedFiles: dashboardStats.userDashboard?.totalUploadedFiles || 156,
    rawFiles: dashboardStats.userDashboard?.rawFiles || 45,
    preProcessedFiles: dashboardStats.userDashboard?.processedFiles || 89,
    fileAnalyzed: dashboardStats.userDashboard?.fileAnalyzed || 72,
  };

  const overviewCards = [
    {
      title: "Total Uploaded Files",
      value: stats.totalUploadedFiles,
      icon: FileUp,
      bgColor: "bg-purple-50",
      iconColor: "text-purple-500",
    },
    {
      title: "Raw Files",
      value: stats.rawFiles,
      icon: File,
      bgColor: "bg-indigo-50",
      iconColor: "text-indigo-500",
    },
    {
      title: "Pre-processed Files",
      value: stats.preProcessedFiles,
      icon: Settings,
      bgColor: "bg-teal-50",
      iconColor: "text-teal-500",
    },
    {
      title: "File Analyzed",
      value: stats.fileAnalyzed,
      icon: Beaker,
      bgColor: "bg-orange-50",
      iconColor: "text-orange-500",
    },
  ];

  const handleViewDetails = (rowData) => {
    setSelectedRowData(rowData);
    setViewDetailsDialogOpen(true);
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

  // Actions column render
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
      key: "createdDate",
      label: "Created Date",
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

      {/* Pending Users Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        {/* Header */}
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-2xl font-bold text-gray-900">
            Pending User Requests
          </h2>
        </div>

        {/* Table */}
        <Table
          columns={columns}
          data={pendingUsers}
          keyField="id"
          searchPlaceholder="Search users"
          searchable={true}
          paginated={true}
          defaultItemsPerPage={5}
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
              <Dialog.Close asChild>
                <button className="text-gray-400 hover:text-gray-600 transition-colors">
                  <X className="w-6 h-6" />
                </button>
              </Dialog.Close>
            </div>

            <SimpleBar className="flex-1 px-6 pb-6" style={{ maxHeight: "calc(90vh - 80px)" }}>
            {selectedRowData && (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-1">
                    Name
                  </label>
                  <p className="text-base text-gray-800 font-semibold">
                    {selectedRowData.firstName} {selectedRowData.lastName}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-500 mb-1">
                      Email
                    </label>
                    <p className="text-base text-gray-800 font-semibold">
                      {selectedRowData.email}
                    </p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-500 mb-1">
                      Contact Number
                    </label>
                    <p className="text-base text-gray-800 font-semibold">
                      {selectedRowData.contactNumber}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-500 mb-1">
                      Role
                    </label>
                    <p className="text-base text-gray-800 font-semibold">
                      {selectedRowData.role}
                    </p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-500 mb-1">
                      Created Date
                    </label>
                    <p className="text-base text-gray-800 font-semibold">
                      {selectedRowData.createdDate}
                    </p>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    Enabled Modules
                  </label>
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
                </div>
              </div>
            )}
            </SimpleBar>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
};

export default OrgAdminDashboard;
