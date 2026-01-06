import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "../store/authSlice";
import { useUpload } from "../context/UploadContext";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import * as Popover from "@radix-ui/react-popover";
import SimpleBar from "simplebar-react";
import "simplebar-react/dist/simplebar.min.css";
import {
  Home,
  Upload,
  Settings,
  BarChart3,
  Search,
  User,
  LogOut,
  ChevronDown,
  Bell,
  CircleUser,
} from "lucide-react";
import fcCubicLogo from "../assets/fc-cubic-logo.png";

const UserHeader = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector((state) => state.auth.user);
  const { openUploadDialog } = useUpload();

  // Menu items for regular users - same as sidebar
  const menuItems = [
    { name: "Dashboard", path: "/", icon: Home },
    { name: "Upload Data", path: "/upload", icon: Upload },
    { name: "Processing", path: "/processing", icon: Settings },
    { name: "Analysis", path: "/analysis", icon: BarChart3 },
    { name: "Query Window", path: "/query", icon: Search },
  ];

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
      {/* Left Side - Logo */}
      <div className="flex items-center gap-2">
        <img src={fcCubicLogo} alt="FC-Cubic" className="h-10 w-auto" />
        <span className="text-xl font-bold text-gray-900">FC-Cubic</span>
      </div>

      {/* Center - Navigation Menu */}
      <nav className="flex items-center gap-8">
        {menuItems.map((item) => {
          const Icon = item.icon;

          // Special handling for Upload Data - open dialog instead of navigating
          if (item.name === "Upload Data") {
            return (
              <button
                key={item.path}
                onClick={openUploadDialog}
                className="flex flex-col items-center gap-1 text-sm font-medium transition-colors text-gray-600 hover:text-gray-800"
              >
                <Icon className="w-5 h-5" />
                <span className="text-xs">{item.name}</span>
              </button>
            );
          }

          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex flex-col items-center gap-1 text-sm font-medium transition-colors ${
                  isActive
                    ? "text-[#E83F24]"
                    : "text-gray-600 hover:text-gray-800"
                }`
              }
            >
              <Icon className="w-5 h-5" />
              <span className="text-xs">{item.name}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Right Side - Notifications and User */}
      <div className="flex items-center gap-4">
        {/* Notifications */}
        <Popover.Root>
          <Popover.Trigger asChild>
            <button className="relative p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
              <Bell className="w-5 h-5" />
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
            <button className="flex items-center gap-2 hover:bg-gray-50 px-3 py-2 rounded-lg transition-colors">
              <div className="w-9 h-9 bg-gray-200 rounded-full flex items-center justify-center">
                <CircleUser className="w-6 h-6 text-gray-600" />
              </div>
              <div className="text-left">
                <div className="text-sm font-medium text-gray-900">
                  {/* {user?.name || "User"} */}
                  {"John Smith"}
                </div>
                <div className="text-xs text-gray-500">
                  {user?.role || "User"}
                </div>
              </div>
              <ChevronDown className="w-4 h-4 text-gray-500" />
            </button>
          </DropdownMenu.Trigger>

          <DropdownMenu.Portal>
            <DropdownMenu.Content
              className="min-w-[200px] bg-white rounded-lg shadow-lg border border-gray-200 py-2 z-50"
              sideOffset={5}
              align="end"
            >
              {/* User Info Section */}
              <div className="px-4 py-2">
                <div className="font-medium text-gray-900">User</div>
                <div className="text-sm text-gray-500">
                  {user?.email || "user@example.com"}
                </div>
              </div>

              <DropdownMenu.Separator className="h-px bg-gray-200 my-1" />

              {/* Menu Items */}
              <DropdownMenu.Item className="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 cursor-pointer outline-none">
                <Settings className="w-4 h-4 text-gray-400" />
                Settings
              </DropdownMenu.Item>

              <DropdownMenu.Item
                className="flex items-center gap-3 px-4 py-2 text-sm text-red-600 hover:bg-red-50 cursor-pointer outline-none"
                onSelect={handleLogout}
              >
                <LogOut className="w-4 h-4" />
                Logout
              </DropdownMenu.Item>
            </DropdownMenu.Content>
          </DropdownMenu.Portal>
        </DropdownMenu.Root>
      </div>
    </header>
  );
};

export default UserHeader;
