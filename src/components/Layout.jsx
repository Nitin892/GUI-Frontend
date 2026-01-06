import React, { useState } from "react";
import { useSelector } from "react-redux";
import Sidebar from "./Sidebar";
import TopHeader from "./TopHeader";
import UserHeader from "./UserHeader";
import UploadDialog from "./UploadDialog";
import { UploadProvider, useUpload } from "../context/UploadContext";
import SimpleBar from "simplebar-react";
import "simplebar-react/dist/simplebar.min.css";

// Inner component that uses the upload context
const UserLayoutContent = ({ children }) => {
  const { isUploadDialogOpen, setIsUploadDialogOpen, handleFilesUploaded } = useUpload();

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      <UserHeader />
      <SimpleBar className="flex-1" style={{ maxHeight: "calc(100vh - 73px)" }}>
        <div className="flex-1">{children}</div>
      </SimpleBar>
      <UploadDialog
        open={isUploadDialogOpen}
        onOpenChange={setIsUploadDialogOpen}
        onUploadComplete={handleFilesUploaded}
      />
    </div>
  );
};

const Layout = ({ children }) => {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const userRole = useSelector((state) => state.auth.user?.role);

  const handleToggleSidebar = () => {
    setIsSidebarCollapsed(!isSidebarCollapsed);
  };

  // Regular users get top menu layout, admins get sidebar layout
  const isRegularUser = userRole === "user" || !userRole;

  if (isRegularUser) {
    return (
      <UploadProvider>
        <UserLayoutContent>{children}</UserLayoutContent>
      </UploadProvider>
    );
  }

  // Sidebar layout for superadmin and orgadmin
  return (
    <div className="min-h-screen bg-gray-100 flex">
      <Sidebar isCollapsed={isSidebarCollapsed} />
      <div className="flex-1 flex flex-col">
        <TopHeader onToggleSidebar={handleToggleSidebar} />
        <SimpleBar className="flex-1" style={{ maxHeight: "calc(100vh - 73px)" }}>
          <div className="flex-1">{children}</div>
        </SimpleBar>
      </div>
    </div>
  );
};

export default Layout;
