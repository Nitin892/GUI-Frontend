import React from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  Home,
  FolderOpen,
  Settings,
  BarChart3,
  Beaker,
  Layers,
  Search,
  Users,
  Building2,
} from "lucide-react";
import fcCubicLogo from "../assets/fc-cubic-logo.png";
import SimpleBar from "simplebar-react";
import "simplebar-react/dist/simplebar.min.css";

const Sidebar = ({ isCollapsed }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const userRole = useSelector((state) => state.auth.user?.role);

  // Define menu items based on role
  const superAdminMenuItems = [
    { name: "Dashboard", path: "/super-admin", icon: Home },
    {
      name: "Organizations",
      path: "/super-admin/organization-users",
      icon: Building2,
    },
    {
      name: "Individual Users",
      path: "/super-admin/individual-users",
      icon: Users,
    },
  ];

  const orgAdminMenuItems = [
    { name: "Dashboard", path: "/", icon: Home },
    { name: "Users", path: "/users", icon: Users },
  ];

  const regularMenuItems = [
    { name: "Dashboard", path: "/", icon: Home },
    { name: "Files", path: "/upload", icon: FolderOpen },
    { name: "Processing", path: "/processing", icon: Settings },
    { name: "Analysis", path: "/analysis", icon: BarChart3 },
    { name: "Recipe", path: "/recipe", icon: Beaker },
    { name: "Stage", path: "/stage", icon: Layers },
    { name: "Query Window", path: "/query", icon: Search },
  ];

  const getMenuItems = () => {
    if (userRole === "superadmin") return superAdminMenuItems;
    if (userRole === "orgadmin") return orgAdminMenuItems;
    return regularMenuItems;
  };

  const menuItems = getMenuItems();

  const isActive = (path) => {
    return location.pathname === path;
  };

  return (
    <div
      className={`${
        isCollapsed ? "w-20" : "w-64"
      } bg-white border-r border-gray-200 flex flex-col transition-all duration-300 ease-in-out h-screen sticky top-0`}
    >
      {/* Logo */}
      <div className="p-4 border-b border-gray-200 flex items-center justify-center h-[73px]">
        {!isCollapsed && (
          <div className="flex items-center gap-2">
            <img src={fcCubicLogo} alt="FC-Cubic" className="h-8 w-auto" />
            <span className="text-xl font-bold text-gray-900">FC-Cubic</span>
          </div>
        )}
        {isCollapsed && (
          <img src={fcCubicLogo} alt="FC-Cubic" className="h-8 w-auto" />
        )}
      </div>

      {/* Navigation Menu */}
      <SimpleBar className="flex-1">
        <nav className="p-4 space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);
            return (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  active
                    ? "border-2 border-[#E83F24] text-[#E83F24] bg-[#E83F24]/5"
                    : "text-gray-700 hover:bg-gray-100 border-2 border-transparent"
                }`}
                title={isCollapsed ? item.name : ""}
              >
                <Icon className="w-5 h-5 flex-shrink-0" />
                {!isCollapsed && <span>{item.name}</span>}
              </button>
            );
          })}
        </nav>
      </SimpleBar>
    </div>
  );
};

export default Sidebar;
