import React, { useState, useMemo } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import SimpleBar from "simplebar-react";
import "simplebar-react/dist/simplebar.min.css";
import {
  X,
  Search,
  Filter,
  Folder,
  File,
  FileText,
  FileSpreadsheet,
  FileCode,
  Check,
  ChevronDown,
  ChevronRight,
} from "lucide-react";
import Button from "./ui/Button";
import { useUpload } from "../context/UploadContext";

/**
 * FilePickerDialog - A dialog for selecting files from Raw Files
 *
 * @param {object} props
 * @param {boolean} props.open - Whether dialog is open
 * @param {function} props.onOpenChange - Callback when open state changes
 * @param {function} props.onFileSelect - Callback when file is selected (fileName, folderName)
 * @param {string} props.title - Dialog title
 * @param {string} props.selectedFile - Currently selected file name
 * @param {string[]} props.fileFilter - Optional file extensions to filter (e.g., [".dat", ".txt"])
 * @param {string} props.excludeFile - File name to exclude from the list (e.g., already selected in another field)
 */
const FilePickerDialog = ({
  open,
  onOpenChange,
  onFileSelect,
  title = "Select File",
  selectedFile = "",
  fileFilter = [],
  excludeFile = "",
}) => {
  const { fileData } = useUpload();
  const [searchTerm, setSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [expandedFolders, setExpandedFolders] = useState({});
  const [selectedFileData, setSelectedFileData] = useState(null);

  // Get file icon based on extension
  const getFileIcon = (ext) => {
    const extension = ext.toLowerCase();
    switch (extension) {
      case "txt":
        return <FileText className="w-4 h-4 text-blue-500" />;
      case "dat":
        return <FileSpreadsheet className="w-4 h-4 text-gray-500" />;
      case "para":
        return <FileCode className="w-4 h-4 text-green-500" />;
      default:
        return <File className="w-4 h-4 text-gray-500" />;
    }
  };

  // Get type badge color
  const getTypeBadgeClass = (ext) => {
    const extension = ext.toLowerCase();
    switch (extension) {
      case "txt":
        return "bg-blue-100 text-blue-700";
      case "dat":
        return "bg-gray-100 text-gray-700";
      case "para":
        return "bg-green-100 text-green-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  // Process and group files from raw data
  const groupedFiles = useMemo(() => {
    const rawFiles = fileData?.raw || [];
    const groups = {};

    rawFiles.forEach((folder) => {
      const fileNames = folder.fileName
        ? folder.fileName.split(",").map((f) => f.trim())
        : [];

      const files = fileNames
        .map((fileName) => {
          const ext = fileName.split(".").pop()?.toLowerCase() || "";
          return {
            name: fileName,
            type: ext.toUpperCase(),
            ext,
            folderName: folder.folderName,
            date: folder.creationDate,
          };
        })
        .filter((file) => {
          // Exclude file if it matches excludeFile prop
          if (excludeFile && file.name.toLowerCase() === excludeFile.toLowerCase()) {
            return false;
          }
          // Apply file extension filter from props
          if (fileFilter.length > 0) {
            const extWithDot = `.${file.ext}`;
            if (!fileFilter.some((f) => f.toLowerCase() === extWithDot.toLowerCase())) {
              return false;
            }
          }
          // Apply type filter
          if (typeFilter !== "all" && file.ext !== typeFilter) {
            return false;
          }
          // Apply search filter
          if (searchTerm && !file.name.toLowerCase().includes(searchTerm.toLowerCase())) {
            return false;
          }
          return true;
        });

      if (files.length > 0) {
        groups[folder.folderName] = {
          folderName: folder.folderName,
          date: folder.creationDate,
          files,
        };
      }
    });

    return groups;
  }, [fileData?.raw, searchTerm, typeFilter, fileFilter, excludeFile]);

  // Reset state when dialog opens
  React.useEffect(() => {
    if (open) {
      setSelectedFileData(null);
      setSearchTerm("");
      setTypeFilter("all");
    }
  }, [open]);

  // Update expanded folders when groupedFiles changes
  React.useEffect(() => {
    if (open) {
      const initialExpanded = {};
      Object.keys(groupedFiles).forEach((folder) => {
        initialExpanded[folder] = true;
      });
      setExpandedFolders(initialExpanded);
    }
  }, [open, groupedFiles]);

  // Toggle folder expansion
  const toggleFolder = (folderName) => {
    setExpandedFolders((prev) => ({
      ...prev,
      [folderName]: !prev[folderName],
    }));
  };

  // Handle file selection
  const handleFileClick = (file) => {
    setSelectedFileData(file);
  };

  // Handle confirm selection
  const handleConfirm = () => {
    if (selectedFileData) {
      onFileSelect(selectedFileData.name, selectedFileData.folderName);
      onOpenChange(false);
    }
  };

  // Handle cancel
  const handleCancel = () => {
    setSelectedFileData(null);
    onOpenChange(false);
  };

  // Get unique file types for filter
  const availableTypes = useMemo(() => {
    const types = new Set();
    Object.values(groupedFiles).forEach((group) => {
      group.files.forEach((file) => {
        types.add(file.ext);
      });
    });
    return Array.from(types);
  }, [groupedFiles]);

  const totalFiles = Object.values(groupedFiles).reduce(
    (acc, group) => acc + group.files.length,
    0
  );

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/60 z-[100] data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
        <Dialog.Content
          className="fixed left-[50%] top-[50%] z-[101] w-full max-w-2xl max-h-[80vh] translate-x-[-50%] translate-y-[-50%] bg-white rounded-xl shadow-2xl border border-gray-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 focus:outline-none overflow-hidden flex flex-col"
          onInteractOutside={(e) => e.preventDefault()}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
            <div>
              <Dialog.Title className="text-lg font-semibold text-gray-900">
                {title}
              </Dialog.Title>
              <p className="text-sm text-gray-500 mt-0.5">
                Select a file from Raw Files
              </p>
            </div>
            <Dialog.Close asChild>
              <button className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-md transition-colors focus:outline-none">
                <X className="w-5 h-5" />
              </button>
            </Dialog.Close>
          </div>

          {/* Search and Filter */}
          <div className="px-6 py-3 border-b border-gray-200 bg-gray-50">
            <div className="flex items-center justify-center gap-2">
              <div className="relative w-64">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="Search"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full h-[38px] pl-9 pr-4 border border-gray-300 rounded-md text-sm bg-white focus:outline-none focus:border-gray-400 transition-colors"
                />
              </div>
              <DropdownMenu.Root>
                <DropdownMenu.Trigger asChild>
                  <button className="p-2 border border-gray-300 rounded-md hover:bg-white bg-white">
                    <Filter className="w-5 h-5 text-[#E83F24]" />
                  </button>
                </DropdownMenu.Trigger>
                <DropdownMenu.Portal>
                  <DropdownMenu.Content
                    className="min-w-[120px] bg-white rounded-lg shadow-lg border border-gray-200 p-1 z-[110]"
                    sideOffset={5}
                  >
                    <DropdownMenu.Item
                      className={`flex items-center justify-between px-3 py-2 text-sm cursor-pointer hover:bg-gray-100 rounded outline-none ${
                        typeFilter === "all"
                          ? "text-[#E83F24] font-medium"
                          : "text-gray-700"
                      }`}
                      onSelect={() => setTypeFilter("all")}
                    >
                      All Types
                      {typeFilter === "all" && (
                        <Check className="w-4 h-4" />
                      )}
                    </DropdownMenu.Item>
                    <DropdownMenu.Item
                      className={`flex items-center justify-between px-3 py-2 text-sm cursor-pointer hover:bg-gray-100 rounded outline-none ${
                        typeFilter === "txt"
                          ? "text-[#E83F24] font-medium"
                          : "text-gray-700"
                      }`}
                      onSelect={() => setTypeFilter("txt")}
                    >
                      .TXT
                      {typeFilter === "txt" && (
                        <Check className="w-4 h-4" />
                      )}
                    </DropdownMenu.Item>
                    <DropdownMenu.Item
                      className={`flex items-center justify-between px-3 py-2 text-sm cursor-pointer hover:bg-gray-100 rounded outline-none ${
                        typeFilter === "dat"
                          ? "text-[#E83F24] font-medium"
                          : "text-gray-700"
                      }`}
                      onSelect={() => setTypeFilter("dat")}
                    >
                      .DAT
                      {typeFilter === "dat" && (
                        <Check className="w-4 h-4" />
                      )}
                    </DropdownMenu.Item>
                  </DropdownMenu.Content>
                </DropdownMenu.Portal>
              </DropdownMenu.Root>
            </div>
          </div>

          {/* File List */}
          <SimpleBar className="flex-1" style={{ maxHeight: "calc(80vh - 220px)" }}>
            <div className="p-4">
              {Object.keys(groupedFiles).length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-gray-500">
                  <Folder className="w-12 h-12 text-gray-300 mb-3" />
                  <p className="text-sm font-medium">No files found</p>
                  <p className="text-xs text-gray-400 mt-1">
                    {searchTerm ? "Try adjusting your search" : "No raw files available"}
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  {Object.values(groupedFiles).map((group) => (
                    <div
                      key={group.folderName}
                      className="border border-gray-200 rounded-lg overflow-hidden"
                    >
                      {/* Folder Header */}
                      <button
                        onClick={() => toggleFolder(group.folderName)}
                        className="w-full flex items-center gap-3 px-4 py-3 bg-gray-50 hover:bg-gray-100 transition-colors text-left"
                      >
                        {expandedFolders[group.folderName] ? (
                          <ChevronDown className="w-4 h-4 text-gray-500" />
                        ) : (
                          <ChevronRight className="w-4 h-4 text-gray-500" />
                        )}
                        <Folder className="w-5 h-5 text-[#E83F24]" />
                        <span className="text-sm font-medium text-gray-900 flex-1">
                          {group.folderName}
                        </span>
                        <span className="text-xs text-gray-500">
                          {group.files.length} file{group.files.length !== 1 ? "s" : ""}
                        </span>
                      </button>

                      {/* Files */}
                      {expandedFolders[group.folderName] && (
                        <div className="divide-y divide-gray-100">
                          {group.files.map((file, idx) => {
                            const isSelected =
                              selectedFileData?.name === file.name &&
                              selectedFileData?.folderName === file.folderName;

                            return (
                              <button
                                key={`${file.folderName}-${file.name}-${idx}`}
                                onClick={() => handleFileClick(file)}
                                className={`w-full flex items-center gap-3 px-4 py-2.5 pl-11 text-left transition-colors ${
                                  isSelected
                                    ? "bg-red-50 border-l-2 border-[#E83F24]"
                                    : "hover:bg-gray-50"
                                }`}
                              >
                                {/* Radio indicator */}
                                <div
                                  className={`w-4 h-4 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
                                    isSelected
                                      ? "border-[#E83F24] bg-[#E83F24]"
                                      : "border-gray-300"
                                  }`}
                                >
                                  {isSelected && (
                                    <div className="w-1.5 h-1.5 rounded-full bg-white" />
                                  )}
                                </div>

                                {/* File icon */}
                                {getFileIcon(file.ext)}

                                {/* File name */}
                                <span
                                  className={`text-sm flex-1 truncate ${
                                    isSelected ? "text-gray-900 font-medium" : "text-gray-700"
                                  }`}
                                >
                                  {file.name}
                                </span>

                                {/* Type badge */}
                                <span
                                  className={`px-2 py-0.5 rounded text-xs font-medium ${getTypeBadgeClass(
                                    file.ext
                                  )}`}
                                >
                                  {file.type}
                                </span>

                                {/* Date */}
                                <span className="text-xs text-gray-400 w-24 text-right">
                                  {file.date}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </SimpleBar>

          {/* Footer */}
          <div className="flex items-center justify-between px-6 py-4 border-t border-gray-200 bg-gray-50">
            <div className="text-sm text-gray-500">
              {totalFiles} file{totalFiles !== 1 ? "s" : ""} available
              {selectedFileData && (
                <span className="ml-2 text-[#E83F24] font-medium">
                  • Selected: {selectedFileData.name}
                </span>
              )}
            </div>
            <div className="flex gap-3">
              <Button variant="secondary" onClick={handleCancel}>
                Cancel
              </Button>
              <Button
                variant="primary"
                onClick={handleConfirm}
                disabled={!selectedFileData}
              >
                Select File
              </Button>
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};

export default FilePickerDialog;
