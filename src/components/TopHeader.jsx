import React from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "../store/authSlice";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import * as Popover from "@radix-ui/react-popover";
import SimpleBar from "simplebar-react";
import "simplebar-react/dist/simplebar.min.css";
import {
  Bell,
  CircleUser,
  LogOut,
  Settings,
  Menu,
} from "lucide-react";

const TopHeader = ({ onToggleSidebar }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.user);

  // Map routes to page titles
  const getPageTitle = () => {
    const pathToTitle = {
      "/": "Dashboard",
      "/super-admin": "Dashboard",
      "/super-admin/organization-users": "Organizations",
      "/super-admin/individual-users": "Individual Users",
      "/organization": "Organizations",
      "/users": "Users",
      "/upload": "Files",
      "/processing": "Processing",
      "/analysis": "Analysis",
      "/recipe": "Recipe",
      "/stage": "Stage",
      "/query": "Query Window",
    };

    return pathToTitle[location.pathname] || "Dashboard";
  };

  // Mock notifications data
  const notifications = [
    {
      id: 1,
      title: "New file uploaded",
      message: "dataset_2024.csv has been uploaded successfully",
      time: "5 mins ago",
      unread: true,
    },
    {
      id: 2,
      title: "Analysis completed",
      message: "Your XRD analysis is ready to view",
      time: "1 hour ago",
      unread: true,
    },
    {
      id: 3,
      title: "Recipe saved",
      message: "New recipe 'Test_Recipe_01' has been saved",
      time: "2 hours ago",
      unread: false,
    },
  ];

  const unreadCount = notifications.filter((n) => n.unread).length;

  const handleLogout = () => {
    dispatch(logout());
    navigate("/login");
  };

  return (
    <header className="h-[73px] bg-white border-b border-gray-200 flex items-center justify-between px-6 sticky top-0 z-10">
      {/* Left Side - Collapse Button and Page Title */}
      <div className="flex items-center gap-4">
        <button
          onClick={onToggleSidebar}
          className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <Menu className="w-6 h-6" />
        </button>
        <h1 className="text-xl font-semibold text-gray-900">{getPageTitle()}</h1>
      </div>

      {/* Right Side - Notifications and User */}
      <div className="flex items-center gap-4">
        {/* Notifications */}
        <Popover.Root>
          <Popover.Trigger asChild>
            <button className="relative p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
              <Bell className="w-6 h-6" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 w-2 h-2 bg-[#E83F24] rounded-full" />
              )}
            </button>
          </Popover.Trigger>
          <Popover.Portal>
            <Popover.Content
              className="bg-white rounded-lg shadow-lg border border-gray-200 w-80 z-50"
              sideOffset={5}
              align="end"
            >
              {/* Notifications Header */}
              <div className="p-4 border-b border-gray-200 flex items-center justify-between">
                <h3 className="font-semibold text-gray-900">Notifications</h3>
                {unreadCount > 0 && (
                  <span className="text-xs bg-[#E83F24] text-white px-2 py-0.5 rounded-full">
                    {unreadCount} new
                  </span>
                )}
              </div>

              {/* Notifications List */}
              <SimpleBar style={{ maxHeight: "24rem" }}>
                {notifications.map((notification) => (
                  <div
                    key={notification.id}
                    className={`p-4 border-b border-gray-100 hover:bg-gray-50 cursor-pointer ${
                      notification.unread ? "bg-blue-50/50" : ""
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className={`w-2 h-2 rounded-full mt-2 flex-shrink-0 ${
                          notification.unread ? "bg-[#E83F24]" : "bg-gray-300"
                        }`}
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900">
                          {notification.title}
                        </p>
                        <p className="text-sm text-gray-600 mt-1">
                          {notification.message}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          {notification.time}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </SimpleBar>

              {/* View All */}
              <div className="p-3 border-t border-gray-200">
                <button className="w-full text-center text-sm text-[#E83F24] font-medium hover:text-[#d63820]">
                  View all notifications
                </button>
              </div>
            </Popover.Content>
          </Popover.Portal>
        </Popover.Root>

        {/* User Menu */}
        <DropdownMenu.Root>
          <DropdownMenu.Trigger asChild>
            <button className="flex items-center gap-3 p-2 hover:bg-gray-100 rounded-lg transition-colors">
              <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
                <CircleUser className="w-6 h-6 text-gray-600" />
              </div>
              <div className="text-left hidden md:block">
                <p className="text-sm font-medium text-gray-900">
                  {user?.name || "User"}
                </p>
                <p className="text-xs text-gray-500">{user?.role || "Role"}</p>
              </div>
            </button>
          </DropdownMenu.Trigger>
          <DropdownMenu.Portal>
            <DropdownMenu.Content
              className="min-w-[200px] bg-white rounded-lg shadow-lg border border-gray-200 p-1 z-50"
              sideOffset={5}
              align="end"
            >
              {/* User Info in Dropdown */}
              <div className="px-3 py-2 border-b border-gray-200">
                <p className="text-sm font-medium text-gray-900">
                  {user?.name || "User"}
                </p>
                <p className="text-xs text-gray-500">{user?.email || "user@example.com"}</p>
              </div>

              {/* Settings */}
              <DropdownMenu.Item className="flex items-center gap-3 px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded cursor-pointer outline-none">
                <Settings className="w-4 h-4" />
                <span>Settings</span>
              </DropdownMenu.Item>

              {/* Logout */}
              <DropdownMenu.Separator className="h-px bg-gray-200 my-1" />
              <DropdownMenu.Item
                className="flex items-center gap-3 px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded cursor-pointer outline-none"
                onSelect={handleLogout}
              >
                <LogOut className="w-4 h-4" />
                <span>Logout</span>
              </DropdownMenu.Item>
            </DropdownMenu.Content>
          </DropdownMenu.Portal>
        </DropdownMenu.Root>
      </div>
    </header>
  );
};

export default TopHeader;
