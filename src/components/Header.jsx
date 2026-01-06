import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "../store/authSlice";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import {
  LayoutGrid,
  FolderOpen,
  Settings,
  BarChart3,
  Search,
  User,
  LogOut,
  ChevronDown,
  MapPin,
  Building2,
} from "lucide-react";
import fcCubicLogo from "../assets/fc-cubic-logo.png";

const Header = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector((state) => state.auth.user);
  const isSuperAdmin = user?.role === "superadmin";

  const handleLogout = () => {
    dispatch(logout());
    navigate("/login");
  };
  return (
    <header className="flex justify-between items-center px-6 py-3 bg-white border-b border-gray-200">
      {/* Logo */}
      <div className="flex items-center gap-2">
        <img src={fcCubicLogo} alt="FC-Cubic" className="h-12 w-auto" />
      </div>

      {/* Centered Navigation */}
      <nav className="flex gap-10 items-center">
        {isSuperAdmin ? (
          <>
            <NavLink
              to="/super-admin"
              className={({ isActive }) =>
                `flex flex-col items-center gap-1.5 text-sm font-medium transition-colors ${
                  isActive ? "text-[#E83F24]" : "text-gray-600 hover:text-gray-700"
                }`
              }
            >
              <LayoutGrid className="w-6 h-6" />
              Dashboard
            </NavLink>
            <button
              className="flex flex-col items-center gap-1.5 text-sm font-medium transition-colors text-gray-600 hover:text-gray-700"
            >
              <Building2 className="w-6 h-6" />
              Organization
            </button>
          </>
        ) : (
          <>
            <NavLink
              to="/"
              className={({ isActive }) =>
                `flex flex-col items-center gap-1.5 text-sm font-medium transition-colors ${
                  isActive ? "text-[#E83F24]" : "text-gray-600 hover:text-gray-700"
                }`
              }
            >
              <LayoutGrid className="w-6 h-6" />
              Dashboard
            </NavLink>
            <NavLink
              to="/upload"
              className={({ isActive }) =>
                `flex flex-col items-center gap-1.5 text-sm font-medium transition-colors ${
                  isActive ? "text-[#E83F24]" : "text-gray-600 hover:text-gray-700"
                }`
              }
            >
              <FolderOpen className="w-6 h-6" />
              Files
            </NavLink>
            <NavLink
              to="/processing"
              className={({ isActive }) =>
                `flex flex-col items-center gap-1.5 text-sm font-medium transition-colors ${
                  isActive ? "text-[#E83F24]" : "text-gray-600 hover:text-gray-700"
                }`
              }
            >
              <Settings className="w-6 h-6" />
              Processing
            </NavLink>
            <NavLink
              to="/analysis"
              className={({ isActive }) =>
                `flex flex-col items-center gap-1.5 text-sm font-medium transition-colors ${
                  isActive ? "text-[#E83F24]" : "text-gray-600 hover:text-gray-700"
                }`
              }
            >
              <BarChart3 className="w-6 h-6" />
              Analysis
            </NavLink>
            <NavLink
              to="/query"
              className={({ isActive }) =>
                `flex flex-col items-center gap-1.5 text-sm font-medium transition-colors ${
                  isActive ? "text-[#E83F24]" : "text-gray-600 hover:text-gray-700"
                }`
              }
            >
              <Search className="w-6 h-6" />
              Query Window
            </NavLink>
          </>
        )}
      </nav>
      <DropdownMenu.Root>
        <DropdownMenu.Trigger asChild>
          <button className="flex items-center gap-2 hover:bg-gray-50 px-3 py-2 rounded-lg transition-colors">
            <img
              src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop&crop=face"
              alt="User"
              className="w-11 h-11 rounded-full object-cover border-2 border-gray-200"
            />
            <ChevronDown className="w-4 h-4 text-gray-500" />
          </button>
        </DropdownMenu.Trigger>

        <DropdownMenu.Portal>
          <DropdownMenu.Content
            className="min-w-[240px] bg-white rounded-lg shadow-lg border border-gray-200 p-4 z-50"
            sideOffset={5}
            align="end"
          >
            {/* User Info Section */}
            <div className="flex items-center gap-3 mb-3">
              <img
                src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop&crop=face"
                alt="User"
                className="w-12 h-12 rounded-full object-cover border-2 border-gray-200"
              />
              <div>
                <div className="font-semibold text-gray-900">
                  {user?.email || "User"}
                </div>
                <div className="text-sm text-gray-500">Admin</div>
              </div>
            </div>

            <DropdownMenu.Separator className="h-px bg-gray-200 mb-2" />

            {/* Menu Items */}
            <DropdownMenu.Item className="flex items-center gap-3 px-2 py-2.5 text-sm text-gray-700 hover:bg-gray-100 rounded cursor-pointer outline-none">
              <User className="w-5 h-5 text-gray-400" />
              View Profile
            </DropdownMenu.Item>
            <DropdownMenu.Item className="flex items-center gap-3 px-2 py-2.5 text-sm text-gray-700 hover:bg-gray-100 rounded cursor-pointer outline-none">
              <Settings className="w-5 h-5 text-gray-400" />
              Account Settings
            </DropdownMenu.Item>

            <DropdownMenu.Separator className="h-px bg-gray-200 my-2" />

            <DropdownMenu.Item
              className="flex items-center gap-3 px-2 py-2.5 text-sm text-red-600 hover:bg-red-50 rounded cursor-pointer outline-none"
              onSelect={handleLogout}
            >
              <LogOut className="w-5 h-5" />
              Logout
            </DropdownMenu.Item>
          </DropdownMenu.Content>
        </DropdownMenu.Portal>
      </DropdownMenu.Root>
    </header>
  );
};

export default Header;
