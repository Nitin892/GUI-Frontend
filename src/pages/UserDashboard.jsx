import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import useAppData from "../hooks/useAppData";
import * as Tabs from "@radix-ui/react-tabs";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import * as Dialog from "@radix-ui/react-dialog";
import * as Popover from "@radix-ui/react-popover";
import * as Tooltip from "@radix-ui/react-tooltip";
import SimpleBar from "simplebar-react";
import "simplebar-react/dist/simplebar.min.css";
import DatePicker from "../components/DatePicker";
import Table from "../components/ui/Table";
import Button from "../components/ui/Button";
import UploadDialog from "../components/UploadDialog";
import { useUpload } from "../context/UploadContext";
import {
  FileUp,
  File,
  Settings,
  ChartLine,
  Search,
  Filter,
  Download,
  Trash2,
  MoreVertical,
  X,
  Info,
  Eye,
  SquarePen,
  FileText,
  ClipboardList,
  TrendingUp,
  Copy,
  Check,
  FileCode,
  FileSpreadsheet,
  Maximize2,
  Minimize2,
  Play,
  CheckCircle,
  Key,
} from "lucide-react";
import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "../components/ui/Breadcrumb";
import PeriodicTable from "../components/PeriodicTable";
import CreateParaFileDialog from "../components/CreateParaFileDialog";
import { parseParaFile, isParaFile, paraDataToConfig } from "../utils/paraFileParser";

const UserDashboard = () => {
  const navigate = useNavigate();

  // Get stats and file data from Redux via useAppData hook
  const { dashboardStats, userFileData } = useAppData();

  const {
    setIsUploadDialogOpen,
    setOnUploadComplete,
    consumePendingUploads,
    syncUploadedFiles,
    fileData,
    setFileData,
    fileContentsMap,
    setFileContentsMap,
    isInitialized,
    initializeData,
    setPreprocessingFile,
  } = useUpload();

  // Use stats from Redux store
  const stats = {
    totalUploadedFiles: dashboardStats.userDashboard?.totalUploadedFiles || 156,
    rawFiles: dashboardStats.userDashboard?.rawFiles || 45,
    processedFiles: dashboardStats.userDashboard?.processedFiles || 89,
    fileAnalyzed: dashboardStats.userDashboard?.fileAnalyzed || 72,
  };

  const overviewCards = [
    {
      title: "Raw Files",
      value: stats.totalUploadedFiles,
      subtitle: "",
      icon: FileText,
      borderColor: "border-purple-500",
      bgColor: "bg-purple-50",
      iconColor: "text-purple-500",
    },
    {
      title: "Processed Files",
      value: stats.rawFiles,
      subtitle: "",
      icon: Settings,
      borderColor: "border-indigo-500",
      bgColor: "bg-indigo-50",
      iconColor: "text-indigo-500",
    },
    {
      title: "Total Recipes",
      value: stats.processedFiles,
      subtitle: "",
      icon: ClipboardList,
      borderColor: "border-teal-500",
      bgColor: "bg-teal-50",
      iconColor: "text-teal-500",
    },
    {
      title: "Files Analyzed",
      value: stats.fileAnalyzed,
      subtitle: "",
      icon: ChartLine,
      borderColor: "border-orange-500",
      bgColor: "bg-orange-50",
      iconColor: "text-orange-500",
    },
  ];

  // File overview state
  const [searchTerm, setSearchTerm] = useState("");
  const [fromDate, setFromDate] = useState(null);
  const [toDate, setToDate] = useState(null);
  const [activeTab, setActiveTab] = useState("uploaded");
  const [viewFilesDialogOpen, setViewFilesDialogOpen] = useState(false);
  const [selectedFolderData, setSelectedFolderData] = useState(null);

  // View Files Dialog state
  const [viewFilesActiveTab, setViewFilesActiveTab] = useState("all");
  const [viewFilesSearchTerm, setViewFilesSearchTerm] = useState("");
  const [viewFilesTypeFilter, setViewFilesTypeFilter] = useState("all");
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);
  const [folderUploadDialogOpen, setFolderUploadDialogOpen] = useState(false);
  const [uploadTargetFolder, setUploadTargetFolder] = useState(null);

  // Edit Elements state
  const [editElementsDialogOpen, setEditElementsDialogOpen] = useState(false);
  const [itemToEditElements, setItemToEditElements] = useState(null);
  const [editSelectedElements, setEditSelectedElements] = useState([]);
  const [editElementInputs, setEditElementInputs] = useState({});
  const editCancelledRef = React.useRef(false);

  // File Viewer state
  const [fileViewerOpen, setFileViewerOpen] = useState(false);
  const [viewingFile, setViewingFile] = useState(null);
  const [fileViewerTab, setFileViewerTab] = useState("info");
  const [copied, setCopied] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [viewFilesWasOpen, setViewFilesWasOpen] = useState(false);

  // PARA File Dialog state
  const [paraFileDialogOpen, setParaFileDialogOpen] = useState(false);
  const [itemForParaFile, setItemForParaFile] = useState(null);

  // Non-PARA file dialog state (shown when clicking preprocessing on non-PARA file)
  const [notParaFileDialogOpen, setNotParaFileDialogOpen] = useState(false);
  const [selectedFileForPreprocessing, setSelectedFileForPreprocessing] = useState(null);

  // Initialize data on first mount if not already initialized
  // Uses userFileData from Redux store (loaded via DataWrapper from JSON)
  useEffect(() => {
    if (!isInitialized && userFileData) {
      initializeData(userFileData, {});
    }
  }, [isInitialized, initializeData, userFileData]);

  const tabs = [
    { id: "uploaded", label: "Uploaded Files" },
    { id: "raw", label: "Raw Files" },
    { id: "processed", label: "Processed Files" },
    { id: "cif", label: "CIF Files" },
    { id: "metadata", label: "Metadata" },
    { id: "analysis", label: "Analysis Report" },
    { id: "recipes", label: "Recipes" },
    { id: "stage", label: "Stage" },
  ];

  const handleDownload = (item) => {
    try {
      // Get all file names from the item (comma-separated)
      const fileNames = item.fileName
        ? item.fileName.split(",").map((f) => f.trim())
        : [];

      if (fileNames.length === 0) {
        toast.error("No files to download");
        return;
      }

      // For single file, download directly
      // For multiple files, we would typically zip them on the server
      // Here we'll download each file (in a real app, this would call an API)
      fileNames.forEach((fileName) => {
        // Create a mock download - in production, this would be an API call
        // Example: const response = await api.downloadFile(item.id, fileName);

        // For demo purposes, create a mock file with metadata
        const mockContent = `File: ${fileName}\nFolder: ${item.folderName}\nElements: ${item.element}\nCreated: ${item.creationDate}`;
        const blob = new Blob([mockContent], { type: "text/plain" });
        const url = window.URL.createObjectURL(blob);

        // Create temporary link and trigger download
        const link = document.createElement("a");
        link.href = url;
        link.download = fileName;
        document.body.appendChild(link);
        link.click();

        // Cleanup
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
      });

      toast.success(
        fileNames.length > 1
          ? `Downloaded ${fileNames.length} files`
          : `Downloaded ${fileNames[0]}`
      );
    } catch (error) {
      console.error("Download error:", error);
      toast.error("Failed to download file");
    }
  };

  const handleDelete = (item) => {
    setItemToDelete(item);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = () => {
    if (!itemToDelete) return;

    // Remove the item from ALL tabs where it exists (by folder name)
    setFileData((prev) => ({
      uploaded: prev.uploaded.filter(
        (item) => item.folderName !== itemToDelete.folderName
      ),
      raw: prev.raw.filter(
        (item) => item.folderName !== itemToDelete.folderName
      ),
      processed: prev.processed.filter(
        (item) => item.folderName !== itemToDelete.folderName
      ),
      cif: prev.cif.filter(
        (item) => item.folderName !== itemToDelete.folderName
      ),
      metadata: prev.metadata.filter(
        (item) => item.folderName !== itemToDelete.folderName
      ),
      analysis: prev.analysis.filter(
        (item) => item.folderName !== itemToDelete.folderName
      ),
      recipes: prev.recipes.filter(
        (item) => item.folderName !== itemToDelete.folderName
      ),
      stage: prev.stage.filter(
        (item) => item.folderName !== itemToDelete.folderName
      ),
    }));

    toast.success(`Deleted "${itemToDelete.folderName}" successfully`);
    setDeleteDialogOpen(false);
    setItemToDelete(null);
  };

  const cancelDelete = () => {
    setDeleteDialogOpen(false);
    setItemToDelete(null);
  };

  const handleViewFiles = (item) => {
    setSelectedFolderData(item);
    setViewFilesActiveTab("all");
    setViewFilesSearchTerm("");
    setViewFilesTypeFilter("all");
    setViewFilesDialogOpen(true);
  };

  const handleUploadToFolder = (item) => {
    setUploadTargetFolder(item);
    setFolderUploadDialogOpen(true);
  };

  // PARA File handler
  const handleCreateParaFile = (item) => {
    setItemForParaFile(item);
    setParaFileDialogOpen(true);
  };

  // Handle preprocessing click - check if file is PARA file
  const handlePreprocessingClick = (file) => {
    const folderName = selectedFolderData?.folderName;
    const fileName = file.name;
    const fileContent = folderName && fileName ? fileContentsMap[folderName]?.[fileName] : null;

    if (fileContent && isParaFile(fileContent)) {
      // It's a PARA file - parse and navigate to preprocessing
      const paraData = parseParaFile(fileContent);
      const config = paraDataToConfig(paraData);

      setPreprocessingFile({
        fileName,
        folderName,
        content: fileContent,
        isParaFile: true,
        paraData,
        config,
      });

      // Close View Files dialog and navigate to preprocessing
      setViewFilesDialogOpen(false);
      navigate("/processing");
    } else {
      // Not a PARA file - close View Files dialog first, then show confirmation dialog
      setViewFilesDialogOpen(false);
      setSelectedFileForPreprocessing({ file, folderName, fileName, content: fileContent });
      setNotParaFileDialogOpen(true);
    }
  };

  // Handle "Use default PARA file" option
  const handleUseDefaultParaFile = () => {
    setPreprocessingFile({
      fileName: selectedFileForPreprocessing?.fileName,
      folderName: selectedFileForPreprocessing?.folderName,
      content: selectedFileForPreprocessing?.content,
      isParaFile: false,
      useDefault: true,
    });
    // Clear selected file first to prevent View Files dialog from reopening
    setSelectedFileForPreprocessing(null);
    setNotParaFileDialogOpen(false);
    navigate("/processing");
  };

  // Handle "Create PARA file" option
  const handleCreateParaFileFromDialog = () => {
    // Clear selected file first to prevent View Files dialog from reopening
    setSelectedFileForPreprocessing(null);
    setNotParaFileDialogOpen(false);
    // Open the Create PARA File dialog with the selected folder data
    setItemForParaFile(selectedFolderData);
    setParaFileDialogOpen(true);
  };

  // Edit Elements handlers
  const handleEditElements = (item) => {
    // Parse current elements from the item
    const currentElements =
      item.element && item.element !== "-"
        ? item.element.match(/[A-Z][a-z]*/g) || []
        : [];

    // Load saved concentrations or use default "100"
    const savedConcentrations = item.elementConcentrations || {};
    const inputs = {};
    currentElements.forEach((el) => {
      inputs[el] = savedConcentrations[el] || "100";
    });

    editCancelledRef.current = false; // Reset the cancel flag
    setItemToEditElements(item);
    setEditSelectedElements(currentElements);
    setEditElementInputs(inputs);
    setEditElementsDialogOpen(true);
  };

  const handleEditElementSelect = (elementSymbol, atomicMass) => {
    if (editSelectedElements.includes(elementSymbol)) {
      // Remove element
      setEditSelectedElements(
        editSelectedElements.filter((el) => el !== elementSymbol)
      );
      const newInputs = { ...editElementInputs };
      delete newInputs[elementSymbol];
      setEditElementInputs(newInputs);
    } else {
      // Add element with atomic mass as default value
      setEditSelectedElements([...editSelectedElements, elementSymbol]);
      setEditElementInputs({
        ...editElementInputs,
        [elementSymbol]: atomicMass ? String(Math.round(atomicMass)) : "100",
      });
    }
  };

  const handleEditElementInputChange = (elementSymbol, value) => {
    const numericValue = value.replace(/[^0-9]/g, "");
    setEditElementInputs({
      ...editElementInputs,
      [elementSymbol]: numericValue,
    });
  };

  const handleSaveElements = () => {
    if (!itemToEditElements) return;

    // Create new element string from selected elements
    const newElementString =
      editSelectedElements.length > 0 ? editSelectedElements.join("") : "-";
    const newConcentrations = { ...editElementInputs };
    // Update the item in all tabs
    setFileData((prev) => {
      const updateItem = (items) =>
        items.map((item) =>
          item.id === itemToEditElements.id &&
          item.folderName === itemToEditElements.folderName
            ? {
                ...item,
                element: newElementString,
                elementConcentrations: newConcentrations,
              }
            : item
        );

      return {
        uploaded: updateItem(prev.uploaded),
        raw: updateItem(prev.raw),
        processed: updateItem(prev.processed),
        cif: updateItem(prev.cif),
        metadata: updateItem(prev.metadata),
        analysis: updateItem(prev.analysis),
        recipes: updateItem(prev.recipes),
        stage: updateItem(prev.stage),
      };
    });

    toast.success(`Composition updated for "${itemToEditElements.folderName}"`);
    setEditElementsDialogOpen(false);
    setItemToEditElements(null);
    setEditSelectedElements([]);
    setEditElementInputs({});
  };

  const handleCancelEditElements = () => {
    editCancelledRef.current = true;
    setEditElementsDialogOpen(false);
    setItemToEditElements(null);
    setEditSelectedElements([]);
    setEditElementInputs({});
  };

  // Get unique folder name (increment if exists)
  const getUniqueFolderName = (baseName, existingNames) => {
    if (!existingNames.includes(baseName)) {
      return baseName;
    }

    // Find the next available number
    let counter = 1;
    let newName = `${baseName}(${counter})`;
    while (existingNames.includes(newName)) {
      counter++;
      newName = `${baseName}(${counter})`;
    }
    return newName;
  };

  // Get unique file name (increment if exists)
  const getUniqueFileName = (fileName, existingFileNames) => {
    const lowerExisting = existingFileNames.map((f) => f.toLowerCase());
    if (!lowerExisting.includes(fileName.toLowerCase())) {
      return fileName;
    }

    // Split filename into name and extension
    const lastDotIndex = fileName.lastIndexOf(".");
    const name =
      lastDotIndex > 0 ? fileName.substring(0, lastDotIndex) : fileName;
    const ext = lastDotIndex > 0 ? fileName.substring(lastDotIndex) : "";

    // Find the next available number
    let counter = 1;
    let newName = `${name}(${counter})${ext}`;
    while (lowerExisting.includes(newName.toLowerCase())) {
      counter++;
      newName = `${name}(${counter})${ext}`;
    }
    return newName;
  };

  // Handle files uploaded from the upload dialog
  const handleFilesUploaded = useCallback(
    (uploadedData) => {
      // Check if this is an upload to an existing folder
      if (uploadedData.isAddToExistingFolder) {
        // Update existing folder entries with new files appended
        setFileData((prev) => {
          const updateFolder = (items) =>
            items.map((item) => {
              if (item.folderName === uploadedData.folderName) {
                // Append new files to existing fileName
                const existingFiles = item.fileName
                  ? item.fileName.split(",").map((f) => f.trim())
                  : [];
                const newFiles = uploadedData.fileName
                  ? uploadedData.fileName.split(",").map((f) => f.trim())
                  : [];

                // Add unique new files to existing files list (handle duplicates)
                const allFiles = [...existingFiles];
                newFiles.forEach((newFile) => {
                  const uniqueFileName = getUniqueFileName(newFile, allFiles);
                  allFiles.push(uniqueFileName);
                });

                // Merge elements
                const existingElements =
                  item.element && item.element !== "-" ? item.element : "";
                const newElements =
                  uploadedData.element && uploadedData.element !== "-"
                    ? uploadedData.element
                    : "";
                const mergedElements = existingElements + newElements;
                // Get unique elements
                const uniqueElements = mergedElements
                  ? [
                      ...new Set(mergedElements.match(/[A-Z][a-z]*/g) || []),
                    ].join("")
                  : "-";

                // Merge element concentrations (new values override existing ones)
                const mergedConcentrations = {
                  ...(item.elementConcentrations || {}),
                  ...(uploadedData.elementConcentrations || {}),
                };

                return {
                  ...item,
                  fileName: allFiles.join(", "),
                  element: uniqueElements || "-",
                  elementConcentrations: mergedConcentrations,
                };
              }
              return item;
            });

          return {
            uploaded: updateFolder(prev.uploaded),
            raw: updateFolder(prev.raw),
            processed: updateFolder(prev.processed),
            cif: updateFolder(prev.cif),
            metadata: updateFolder(prev.metadata),
            analysis: updateFolder(prev.analysis),
            recipes: updateFolder(prev.recipes),
            stage: updateFolder(prev.stage),
          };
        });

        // Store file contents for the existing folder
        if (
          uploadedData.fileContents &&
          Object.keys(uploadedData.fileContents).length > 0
        ) {
          setFileContentsMap((prev) => ({
            ...prev,
            [uploadedData.folderName]: {
              ...(prev[uploadedData.folderName] || {}),
              ...uploadedData.fileContents,
            },
          }));
        }

        setFolderUploadDialogOpen(false);
        setUploadTargetFolder(null);
        return;
      }

      // Determine the category-specific tab (raw or processed)
      const categoryTab =
        uploadedData.fileCategory === "processed" ? "processed" : "raw";

      // Track the unique folder name for storing file contents
      let finalFolderName = uploadedData.folderName;

      // Use functional update to get fresh state and avoid stale closure
      setFileData((prev) => {
        // Collect all existing folder names from all tabs using prev state
        const allExistingFolderNames = [
          ...prev.uploaded,
          ...prev.raw,
          ...prev.processed,
          ...prev.cif,
          ...prev.metadata,
          ...prev.analysis,
          ...prev.recipes,
          ...prev.stage,
        ].map((item) => item.folderName);

        // Get unique folder name
        const uniqueFolderName = getUniqueFolderName(
          uploadedData.folderName,
          allExistingFolderNames
        );
        finalFolderName = uniqueFolderName;

        const newFile = {
          id: uploadedData.id,
          folderName: uniqueFolderName,
          element: uploadedData.element,
          elementConcentrations: uploadedData.elementConcentrations || {},
          fileName: uploadedData.fileName,
          creationDate: uploadedData.creationDate,
        };

        return {
          ...prev,
          // Add to "uploaded" tab (prepend to show on top)
          uploaded: [newFile, ...prev.uploaded],
          // Also add to the category-specific tab (raw or processed)
          [categoryTab]: [newFile, ...prev[categoryTab]],
        };
      });

      // Store file contents for the new folder
      if (
        uploadedData.fileContents &&
        Object.keys(uploadedData.fileContents).length > 0
      ) {
        setFileContentsMap((prev) => ({
          ...prev,
          [finalFolderName]: {
            ...(prev[finalFolderName] || {}),
            ...uploadedData.fileContents,
          },
        }));
      }

      // Switch to the uploaded tab to show the newly uploaded file
      setActiveTab("uploaded");
      setIsUploadDialogOpen(false);
    },
    [setIsUploadDialogOpen]
  );

  // Register the upload complete callback when component mounts
  useEffect(() => {
    setOnUploadComplete(handleFilesUploaded);
  }, [setOnUploadComplete, handleFilesUploaded]);

  // Process any pending uploads that occurred while Dashboard was not mounted
  useEffect(() => {
    const pending = consumePendingUploads();
    pending.forEach((uploadedData) => {
      handleFilesUploaded(uploadedData);
    });
  }, []);

  // Sync uploaded files with context for use in other components (e.g., AddFileDialog)
  useEffect(() => {
    // Combine all file categories for AddFileDialog
    const allFiles = [
      ...fileData.uploaded,
      ...fileData.raw,
      ...fileData.processed,
    ].map((file) => {
      // Get file content from fileContentsMap if available
      const folderContent = fileContentsMap[file.folderName] || {};
      const content = folderContent[file.fileName] || null;

      return {
        id: file.id,
        name: file.fileName,
        folderName: file.folderName,
        size: file.size || "-",
        date: file.creationDate,
        content, // Include file content for PARA file parsing
      };
    });
    syncUploadedFiles(allFiles);
  }, [fileData, fileContentsMap, syncUploadedFiles]);

  const getColumns = (tabId) => [
    {
      key: "sno",
      label: "S.No.",
      width: "w-16",
      align: "left",
      render: (_, __, index) => index + 1,
    },
    {
      key: "folderName",
      label: "Folder Name",
      sortable: true,
    },
    {
      key: "element",
      label: "Composition",
      sortable: true,
      render: (element, item) => {
        // Only parse elements if value exists and is not "-" or empty
        const elements =
          element && element !== "-" ? element.match(/[A-Z][a-z]*/g) || [] : [];
        const displayElements = elements.slice(0, 8);
        const hasMore = elements.length > 8;

        return (
          <div className="flex items-center gap-2">
            <Tooltip.Provider delayDuration={200}>
              <Tooltip.Root>
                <Tooltip.Trigger asChild>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleEditElements(item);
                    }}
                    className="p-1 text-[#E83F24] hover:bg-red-50 rounded transition-colors focus:outline-none"
                  >
                    <SquarePen className="w-4 h-4" />
                  </button>
                </Tooltip.Trigger>
                <Tooltip.Portal>
                  <Tooltip.Content
                    className="bg-gray-800 text-white text-xs px-2 py-1 rounded shadow-lg z-50"
                    sideOffset={5}
                  >
                    {displayElements.length > 0 ? "Edit Composition" : "Add Composition"}
                    <Tooltip.Arrow className="fill-gray-800" />
                  </Tooltip.Content>
                </Tooltip.Portal>
              </Tooltip.Root>
            </Tooltip.Provider>
            {displayElements.length > 0 ? (
              <span className="text-sm text-gray-700">
                {displayElements.join(", ")}
                {hasMore && (
                  <span className="text-gray-500">
                    {" "}
                    +{elements.length - 8}
                  </span>
                )}
              </span>
            ) : (
              <span className="text-sm text-gray-400">-</span>
            )}
          </div>
        );
      },
    },
    {
      key: "fileName",
      label: "File Names",
      sortable: true,
      align: "left",
      render: (fileName) => {
        const files = fileName ? fileName.split(",").map((f) => f.trim()) : [];
        if (files.length === 0) return "-";
        // Remove file extension from each file name
        const removeExtension = (name) => name.replace(/\.[^/.]+$/, "");
        const displayFiles = files.slice(0, 2).map(removeExtension);
        const remaining = files.length - 2;
        return (
          <span className="text-sm text-gray-700">
            {displayFiles.join(", ")}
            {remaining > 0 && (
              <span className="text-gray-400"> +{remaining} more</span>
            )}
          </span>
        );
      },
    },
    {
      key: "creationDate",
      label: "Creation Date",
      sortable: true,
    },
    {
      key: "actions",
      label: "Action",
      width: "w-[5%]",
      align: "center",
      render: (_, item) => {
        // Tab-specific action menus
        const renderActionMenu = () => {
          // Uploaded Files: View, Upload Files, Edit Composition, Delete
          if (tabId === "uploaded") {
            return (
              <>
                <DropdownMenu.Item
                  className="flex items-center gap-2 px-3 py-2 text-sm text-gray-700 cursor-pointer hover:bg-gray-100 rounded outline-none"
                  onSelect={() => handleViewFiles(item)}
                >
                  <Eye className="w-4 h-4" />
                  View
                </DropdownMenu.Item>
                <DropdownMenu.Item
                  className="flex items-center gap-2 px-3 py-2 text-sm text-gray-700 cursor-pointer hover:bg-gray-100 rounded outline-none"
                  onSelect={() => handleUploadToFolder(item)}
                >
                  <FileUp className="w-4 h-4" />
                  Upload Files
                </DropdownMenu.Item>
                <DropdownMenu.Item
                  className="flex items-center gap-2 px-3 py-2 text-sm text-gray-700 cursor-pointer hover:bg-gray-100 rounded outline-none"
                  onSelect={() => handleEditElements(item)}
                >
                  <SquarePen className="w-4 h-4" />
                  Edit Composition
                </DropdownMenu.Item>
                <DropdownMenu.Item
                  className="flex items-center gap-2 px-3 py-2 text-sm text-red-600 cursor-pointer hover:bg-red-50 rounded outline-none"
                  onSelect={() => handleDelete(item)}
                >
                  <Trash2 className="w-4 h-4" />
                  Delete
                </DropdownMenu.Item>
              </>
            );
          }

          // Raw Files: View, Upload Files, Edit Composition, Create PARA File, Delete
          if (tabId === "raw") {
            return (
              <>
                <DropdownMenu.Item
                  className="flex items-center gap-2 px-3 py-2 text-sm text-gray-700 cursor-pointer hover:bg-gray-100 rounded outline-none"
                  onSelect={() => handleViewFiles(item)}
                >
                  <Eye className="w-4 h-4" />
                  View
                </DropdownMenu.Item>
                <DropdownMenu.Item
                  className="flex items-center gap-2 px-3 py-2 text-sm text-gray-700 cursor-pointer hover:bg-gray-100 rounded outline-none"
                  onSelect={() => handleUploadToFolder(item)}
                >
                  <FileUp className="w-4 h-4" />
                  Upload Files
                </DropdownMenu.Item>
                <DropdownMenu.Item
                  className="flex items-center gap-2 px-3 py-2 text-sm text-gray-700 cursor-pointer hover:bg-gray-100 rounded outline-none"
                  onSelect={() => handleEditElements(item)}
                >
                  <SquarePen className="w-4 h-4" />
                  Edit Composition
                </DropdownMenu.Item>
                <DropdownMenu.Item
                  className="flex items-center gap-2 px-3 py-2 text-sm text-gray-700 cursor-pointer hover:bg-gray-100 rounded outline-none"
                  onSelect={() => handleCreateParaFile(item)}
                >
                  <FileCode className="w-4 h-4" />
                  Create PARA File
                </DropdownMenu.Item>
                <DropdownMenu.Item
                  className="flex items-center gap-2 px-3 py-2 text-sm text-red-600 cursor-pointer hover:bg-red-50 rounded outline-none"
                  onSelect={() => handleDelete(item)}
                >
                  <Trash2 className="w-4 h-4" />
                  Delete
                </DropdownMenu.Item>
              </>
            );
          }

          // Processed Files: View, Upload Files, Edit Composition, Delete
          if (tabId === "processed") {
            return (
              <>
                <DropdownMenu.Item
                  className="flex items-center gap-2 px-3 py-2 text-sm text-gray-700 cursor-pointer hover:bg-gray-100 rounded outline-none"
                  onSelect={() => handleViewFiles(item)}
                >
                  <Eye className="w-4 h-4" />
                  View
                </DropdownMenu.Item>
                <DropdownMenu.Item
                  className="flex items-center gap-2 px-3 py-2 text-sm text-gray-700 cursor-pointer hover:bg-gray-100 rounded outline-none"
                  onSelect={() => handleUploadToFolder(item)}
                >
                  <FileUp className="w-4 h-4" />
                  Upload Files
                </DropdownMenu.Item>
                <DropdownMenu.Item
                  className="flex items-center gap-2 px-3 py-2 text-sm text-gray-700 cursor-pointer hover:bg-gray-100 rounded outline-none"
                  onSelect={() => handleEditElements(item)}
                >
                  <SquarePen className="w-4 h-4" />
                  Edit Composition
                </DropdownMenu.Item>
                <DropdownMenu.Item
                  className="flex items-center gap-2 px-3 py-2 text-sm text-red-600 cursor-pointer hover:bg-red-50 rounded outline-none"
                  onSelect={() => handleDelete(item)}
                >
                  <Trash2 className="w-4 h-4" />
                  Delete
                </DropdownMenu.Item>
              </>
            );
          }

          // Recipes: Access, Delete
          if (tabId === "recipes") {
            return (
              <>
                <DropdownMenu.Item
                  className="flex items-center gap-2 px-3 py-2 text-sm text-gray-700 cursor-pointer hover:bg-gray-100 rounded outline-none"
                  onSelect={() => {
                    toast.info(`Accessing recipe: ${item.folderName}`);
                  }}
                >
                  <Key className="w-4 h-4" />
                  Access
                </DropdownMenu.Item>
                <DropdownMenu.Item
                  className="flex items-center gap-2 px-3 py-2 text-sm text-red-600 cursor-pointer hover:bg-red-50 rounded outline-none"
                  onSelect={() => handleDelete(item)}
                >
                  <Trash2 className="w-4 h-4" />
                  Delete
                </DropdownMenu.Item>
              </>
            );
          }

          // Stage: Open Stage, Complete Stage
          if (tabId === "stage") {
            return (
              <>
                <DropdownMenu.Item
                  className="flex items-center gap-2 px-3 py-2 text-sm text-gray-700 cursor-pointer hover:bg-gray-100 rounded outline-none"
                  onSelect={() => {
                    toast.info(`Opening stage: ${item.folderName}`);
                  }}
                >
                  <Play className="w-4 h-4" />
                  Open Stage
                </DropdownMenu.Item>
                <DropdownMenu.Item
                  className="flex items-center gap-2 px-3 py-2 text-sm text-green-600 cursor-pointer hover:bg-green-50 rounded outline-none"
                  onSelect={() => {
                    toast.success(`Stage completed: ${item.folderName}`);
                  }}
                >
                  <CheckCircle className="w-4 h-4" />
                  Complete Stage
                </DropdownMenu.Item>
              </>
            );
          }

          // Default fallback
          return (
            <DropdownMenu.Item
              className="flex items-center gap-2 px-3 py-2 text-sm text-gray-700 cursor-pointer hover:bg-gray-100 rounded outline-none"
              onSelect={() => handleViewFiles(item)}
            >
              <Eye className="w-4 h-4" />
              View
            </DropdownMenu.Item>
          );
        };

        // For metadata, cif, analysis tabs - render direct View icon
        if (tabId === "metadata" || tabId === "cif" || tabId === "analysis") {
          return (
            <div className="flex justify-center">
              <Tooltip.Provider delayDuration={200}>
                <Tooltip.Root>
                  <Tooltip.Trigger asChild>
                    <button
                      onClick={() => handleViewFiles(item)}
                      className="p-2 hover:bg-gray-100 rounded-md transition-colors focus:outline-none"
                    >
                      <Eye className="w-5 h-5 text-gray-600" />
                    </button>
                  </Tooltip.Trigger>
                  <Tooltip.Portal>
                    <Tooltip.Content
                      className="bg-gray-800 text-white text-xs px-2 py-1 rounded shadow-lg z-50"
                      sideOffset={5}
                    >
                      View
                      <Tooltip.Arrow className="fill-gray-800" />
                    </Tooltip.Content>
                  </Tooltip.Portal>
                </Tooltip.Root>
              </Tooltip.Provider>
            </div>
          );
        }

        // For recipes tab - render direct Access and Delete icons
        if (tabId === "recipes") {
          return (
            <Tooltip.Provider delayDuration={200}>
              <div className="flex justify-center gap-1">
                <Tooltip.Root>
                  <Tooltip.Trigger asChild>
                    <button
                      onClick={() => toast.info(`Accessing recipe: ${item.folderName}`)}
                      className="p-2 hover:bg-gray-100 rounded-md transition-colors focus:outline-none"
                    >
                      <Key className="w-5 h-5 text-gray-600" />
                    </button>
                  </Tooltip.Trigger>
                  <Tooltip.Portal>
                    <Tooltip.Content
                      className="bg-gray-800 text-white text-xs px-2 py-1 rounded shadow-lg z-50"
                      sideOffset={5}
                    >
                      Access
                      <Tooltip.Arrow className="fill-gray-800" />
                    </Tooltip.Content>
                  </Tooltip.Portal>
                </Tooltip.Root>
                <Tooltip.Root>
                  <Tooltip.Trigger asChild>
                    <button
                      onClick={() => handleDelete(item)}
                      className="p-2 hover:bg-red-50 rounded-md transition-colors focus:outline-none"
                    >
                      <Trash2 className="w-5 h-5 text-red-600" />
                    </button>
                  </Tooltip.Trigger>
                  <Tooltip.Portal>
                    <Tooltip.Content
                      className="bg-gray-800 text-white text-xs px-2 py-1 rounded shadow-lg z-50"
                      sideOffset={5}
                    >
                      Delete
                      <Tooltip.Arrow className="fill-gray-800" />
                    </Tooltip.Content>
                  </Tooltip.Portal>
                </Tooltip.Root>
              </div>
            </Tooltip.Provider>
          );
        }

        // For stage tab - render direct Open Stage and Complete Stage icons
        if (tabId === "stage") {
          return (
            <Tooltip.Provider delayDuration={200}>
              <div className="flex justify-center gap-1">
                <Tooltip.Root>
                  <Tooltip.Trigger asChild>
                    <button
                      onClick={() => toast.info(`Opening stage: ${item.folderName}`)}
                      className="p-2 hover:bg-gray-100 rounded-md transition-colors focus:outline-none"
                    >
                      <Play className="w-5 h-5 text-gray-600" />
                    </button>
                  </Tooltip.Trigger>
                  <Tooltip.Portal>
                    <Tooltip.Content
                      className="bg-gray-800 text-white text-xs px-2 py-1 rounded shadow-lg z-50"
                      sideOffset={5}
                    >
                      Open Stage
                      <Tooltip.Arrow className="fill-gray-800" />
                    </Tooltip.Content>
                  </Tooltip.Portal>
                </Tooltip.Root>
                <Tooltip.Root>
                  <Tooltip.Trigger asChild>
                    <button
                      onClick={() => toast.success(`Stage completed: ${item.folderName}`)}
                      className="p-2 hover:bg-green-50 rounded-md transition-colors focus:outline-none"
                    >
                      <CheckCircle className="w-5 h-5 text-green-600" />
                    </button>
                  </Tooltip.Trigger>
                  <Tooltip.Portal>
                    <Tooltip.Content
                      className="bg-gray-800 text-white text-xs px-2 py-1 rounded shadow-lg z-50"
                      sideOffset={5}
                    >
                      Complete Stage
                      <Tooltip.Arrow className="fill-gray-800" />
                    </Tooltip.Content>
                  </Tooltip.Portal>
                </Tooltip.Root>
              </div>
            </Tooltip.Provider>
          );
        }

        return (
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
                  {renderActionMenu()}
                </DropdownMenu.Content>
              </DropdownMenu.Portal>
            </DropdownMenu.Root>
          </div>
        );
      },
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* Overview Cards */}
      <div className="grid grid-cols-4 gap-6 mb-8">
        {overviewCards.map((card, index) => (
          <div key={index} className="bg-white rounded-lg shadow px-5 py-4">
            <div className="flex items-center justify-between">
              <div className="flex flex-col">
                <div className="mb-2">
                  <card.icon className={`w-7 h-7 ${card.iconColor}`} />
                </div>
                <div className="text-gray-600 text-sm font-medium">
                  {card.title}
                </div>
              </div>
              <div className="text-3xl font-bold text-gray-900 text-right">
                {card.value}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Files Overview Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <Tabs.Root value={activeTab} onValueChange={setActiveTab}>
          <Tabs.List className="flex overflow-x-auto justify-center gap-2 p-4 bg-gray-50 border-b border-gray-200">
            {tabs.map((tab) => (
              <Tabs.Trigger
                key={tab.id}
                value={tab.id}
                className="px-4 py-2 text-sm font-medium whitespace-nowrap rounded-lg border transition-all data-[state=active]:bg-[#E83F24] data-[state=active]:text-white data-[state=active]:border-[#E83F24] data-[state=inactive]:bg-white data-[state=inactive]:text-gray-600 data-[state=inactive]:border-gray-300 hover:data-[state=inactive]:border-gray-400 hover:data-[state=inactive]:text-gray-900"
              >
                {tab.label}
              </Tabs.Trigger>
            ))}
          </Tabs.List>

          {tabs.map((tab) => (
            <Tabs.Content key={tab.id} value={tab.id}>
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
                      <DropdownMenu.Item className="px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded cursor-pointer">
                        All Files
                      </DropdownMenu.Item>
                      <DropdownMenu.Item className="px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded cursor-pointer">
                        Today
                      </DropdownMenu.Item>
                      <DropdownMenu.Item className="px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded cursor-pointer">
                        This Week
                      </DropdownMenu.Item>
                      <DropdownMenu.Item className="px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded cursor-pointer">
                        This Month
                      </DropdownMenu.Item>
                    </DropdownMenu.Content>
                  </DropdownMenu.Portal>
                </DropdownMenu.Root>
              </div>

              {/* Table */}
              <div className="overflow-x-auto">
                <Table
                  columns={getColumns(tab.id)}
                  data={fileData[tab.id] || []}
                  keyField="id"
                  searchable={false}
                  paginated={true}
                  defaultItemsPerPage={5}
                  className="shadow-none rounded-none"
                />
              </div>
            </Tabs.Content>
          ))}
        </Tabs.Root>
      </div>

      {/* View Files Dialog */}
      <Dialog.Root
        open={viewFilesDialogOpen}
        onOpenChange={setViewFilesDialogOpen}
      >
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 bg-black/60 z-[100] data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
          <Dialog.Content
            className="fixed left-[50%] top-[50%] z-[101] w-full max-w-5xl translate-x-[-50%] translate-y-[-50%] bg-white rounded-xl shadow-2xl border border-gray-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 focus:outline-none overflow-hidden"
            onInteractOutside={(e) => e.preventDefault()}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
              {/* Breadcrumb */}
              <div>
                <Breadcrumb>
                  <BreadcrumbList>
                    <BreadcrumbItem>
                      <BreadcrumbLink asChild>
                        <button onClick={() => setViewFilesDialogOpen(false)}>
                          Dashboard
                        </button>
                      </BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem>
                      <BreadcrumbLink>
                        {tabs.find((t) => t.id === activeTab)?.label || "Files"}
                      </BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem>
                      <BreadcrumbPage>
                        {selectedFolderData?.folderName || "Folder"}
                      </BreadcrumbPage>
                    </BreadcrumbItem>
                  </BreadcrumbList>
                </Breadcrumb>
              </div>
              {/* Tabs and Close */}
              <div className="flex items-center gap-4">
                <div className="flex items-center bg-gray-100 border gap-1 p-1 rounded-lg">
                  {[
                    { id: "all", label: "All" },
                    { id: "default", label: "Default" },
                    { id: "new", label: "New" },
                  ].map((tab, index, arr) => (
                    <React.Fragment key={tab.id}>
                      <button
                        onClick={() => setViewFilesActiveTab(tab.id)}
                        className={`px-4 py-1.5 text-sm font-medium rounded-md transition-all ${
                          viewFilesActiveTab === tab.id
                            ? "bg-[#E83F24] text-white shadow-sm"
                            : "text-gray-900 bg-gray-200"
                        }`}
                      >
                        {tab.label}
                      </button>
                    </React.Fragment>
                  ))}
                </div>
                <Dialog.Close asChild>
                  <button className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-md transition-colors focus:outline-none">
                    <X className="w-5 h-5" />
                  </button>
                </Dialog.Close>
              </div>
            </div>

            {/* Body */}
            <div className="p-6">
              {/* Search and Filter */}
              <div className="flex items-center justify-center gap-4 mb-4">
                <div className="relative w-64">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    type="text"
                    placeholder="Search"
                    value={viewFilesSearchTerm}
                    onChange={(e) => setViewFilesSearchTerm(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-gray-400"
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
                      className="min-w-[140px] bg-white rounded-lg shadow-lg border border-gray-200 p-1 z-[110]"
                      sideOffset={5}
                    >
                      <DropdownMenu.Item
                        className={`flex items-center justify-between px-4 py-2 text-sm cursor-pointer hover:bg-gray-100 rounded outline-none ${
                          viewFilesTypeFilter === "all"
                            ? "text-[#E83F24] font-medium"
                            : "text-gray-700"
                        }`}
                        onSelect={() => setViewFilesTypeFilter("all")}
                      >
                        All Types
                        {viewFilesTypeFilter === "all" && (
                          <Check className="w-4 h-4" />
                        )}
                      </DropdownMenu.Item>
                      <DropdownMenu.Item
                        className={`flex items-center justify-between px-4 py-2 text-sm cursor-pointer hover:bg-gray-100 rounded outline-none ${
                          viewFilesTypeFilter === "txt"
                            ? "text-[#E83F24] font-medium"
                            : "text-gray-700"
                        }`}
                        onSelect={() => setViewFilesTypeFilter("txt")}
                      >
                        .TXT
                        {viewFilesTypeFilter === "txt" && (
                          <Check className="w-4 h-4" />
                        )}
                      </DropdownMenu.Item>
                      <DropdownMenu.Item
                        className={`flex items-center justify-between px-4 py-2 text-sm cursor-pointer hover:bg-gray-100 rounded outline-none ${
                          viewFilesTypeFilter === "dat"
                            ? "text-[#E83F24] font-medium"
                            : "text-gray-700"
                        }`}
                        onSelect={() => setViewFilesTypeFilter("dat")}
                      >
                        .DAT
                        {viewFilesTypeFilter === "dat" && (
                          <Check className="w-4 h-4" />
                        )}
                      </DropdownMenu.Item>
                    </DropdownMenu.Content>
                  </DropdownMenu.Portal>
                </DropdownMenu.Root>
              </div>

              <Table
                columns={[
                  {
                    key: "sno",
                    label: "S.No.",
                    width: "w-16",
                    align: "left",
                    render: (_, __, index) => index + 1,
                  },
                  {
                    key: "name",
                    label: "File Name",
                    sortable: true,
                  },
                  {
                    key: "type",
                    label: "Type",
                    sortable: true,
                    render: (type) => (
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-700">
                        {type || "FILE"}
                      </span>
                    ),
                  },
                  {
                    key: "fileType",
                    label: "Status",
                    sortable: true,
                    render: (fileType) => (
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                          fileType === "new"
                            ? "bg-green-100 text-green-700"
                            : "bg-red-50 text-[#E83F24]"
                        }`}
                      >
                        {fileType === "new" ? "New" : "Default"}
                      </span>
                    ),
                  },
                  {
                    key: "uploadedDate",
                    label: "Uploaded Date",
                    sortable: true,
                  },
                  {
                    key: "actions",
                    label: "Action",
                    width: "w-[10%]",
                    align: "center",
                    render: (_, file) => {
                      // Raw Files popup: Preprocessing only
                      if (activeTab === "raw") {
                        return (
                          <div className="flex items-center justify-center">
                            <Tooltip.Provider delayDuration={200}>
                              <Tooltip.Root>
                                <Tooltip.Trigger asChild>
                                  <button
                                    onClick={() => handlePreprocessingClick(file)}
                                    className="p-1.5 hover:bg-gray-100 rounded-md transition-colors focus:outline-none"
                                  >
                                    <Settings className="w-5 h-5 text-gray-600" />
                                  </button>
                                </Tooltip.Trigger>
                                <Tooltip.Portal>
                                  <Tooltip.Content
                                    className="bg-gray-800 text-white text-xs px-2 py-1 rounded shadow-lg z-[150]"
                                    sideOffset={5}
                                  >
                                    Processed
                                    <Tooltip.Arrow className="fill-gray-800" />
                                  </Tooltip.Content>
                                </Tooltip.Portal>
                              </Tooltip.Root>
                            </Tooltip.Provider>
                          </div>
                        );
                      }

                      // Processed Files popup: Analysis only
                      if (activeTab === "processed") {
                        return (
                          <div className="flex items-center justify-center">
                            <Tooltip.Provider delayDuration={200}>
                              <Tooltip.Root>
                                <Tooltip.Trigger asChild>
                                  <button
                                    onClick={() => {
                                      navigate("/analysis");
                                    }}
                                    className="p-1.5 hover:bg-gray-100 rounded-md transition-colors focus:outline-none"
                                  >
                                    <ChartLine className="w-5 h-5 text-gray-600" />
                                  </button>
                                </Tooltip.Trigger>
                                <Tooltip.Portal>
                                  <Tooltip.Content
                                    className="bg-gray-800 text-white text-xs px-2 py-1 rounded shadow-lg z-[150]"
                                    sideOffset={5}
                                  >
                                    Analysis
                                    <Tooltip.Arrow className="fill-gray-800" />
                                  </Tooltip.Content>
                                </Tooltip.Portal>
                              </Tooltip.Root>
                            </Tooltip.Provider>
                          </div>
                        );
                      }

                      // Uploaded, Metadata, Cif, Analysis Report popup: View, Download
                      return (
                        <Tooltip.Provider delayDuration={200}>
                          <div className="flex items-center justify-center gap-2">
                            <Tooltip.Root>
                              <Tooltip.Trigger asChild>
                                <button
                                  onClick={() => {
                                    setViewingFile(file);
                                    setViewFilesWasOpen(true);
                                    setViewFilesDialogOpen(false);
                                    setFileViewerOpen(true);
                                  }}
                                  className="p-1.5 hover:bg-gray-100 rounded-md transition-colors focus:outline-none"
                                >
                                  <Eye className="w-5 h-5 text-gray-600" />
                                </button>
                              </Tooltip.Trigger>
                              <Tooltip.Portal>
                                <Tooltip.Content
                                  className="bg-gray-800 text-white text-xs px-2 py-1 rounded shadow-lg z-[150]"
                                  sideOffset={5}
                                >
                                  View
                                  <Tooltip.Arrow className="fill-gray-800" />
                                </Tooltip.Content>
                              </Tooltip.Portal>
                            </Tooltip.Root>
                            <Tooltip.Root>
                              <Tooltip.Trigger asChild>
                                <button
                                  onClick={() => {
                                    const mockContent = `File: ${file.name}\nFolder: ${selectedFolderData?.folderName}\nUploaded: ${file.uploadedDate}`;
                                    const blob = new Blob([mockContent], {
                                      type: "text/plain",
                                    });
                                    const url = window.URL.createObjectURL(blob);
                                    const link = document.createElement("a");
                                    link.href = url;
                                    link.download = file.name;
                                    document.body.appendChild(link);
                                    link.click();
                                    document.body.removeChild(link);
                                    window.URL.revokeObjectURL(url);
                                    toast.success(`Downloaded ${file.name}`);
                                  }}
                                  className="p-1.5 hover:bg-gray-100 rounded-md transition-colors focus:outline-none"
                                >
                                  <Download className="w-5 h-5 text-gray-600" />
                                </button>
                              </Tooltip.Trigger>
                              <Tooltip.Portal>
                                <Tooltip.Content
                                  className="bg-gray-800 text-white text-xs px-2 py-1 rounded shadow-lg z-[150]"
                                  sideOffset={5}
                                >
                                  Download
                                  <Tooltip.Arrow className="fill-gray-800" />
                                </Tooltip.Content>
                              </Tooltip.Portal>
                            </Tooltip.Root>
                          </div>
                        </Tooltip.Provider>
                      );
                    },
                  },
                ]}
                data={
                  selectedFolderData?.fileName
                    ? selectedFolderData.fileName
                        .split(",")
                        .map((f, idx) => {
                          const fileName = f.trim();
                          const ext =
                            fileName.split(".").pop()?.toLowerCase() || "";
                          return {
                            id: idx + 1,
                            name: fileName,
                            type: ext.toUpperCase(),
                            fileType: idx === 0 ? "default" : "new", // First file is default, rest are new
                            uploadedDate:
                              selectedFolderData?.creationDate || "-",
                          };
                        })
                        .filter((file) => {
                          // Filter by tab
                          if (
                            viewFilesActiveTab === "default" &&
                            file.fileType !== "default"
                          )
                            return false;
                          if (
                            viewFilesActiveTab === "new" &&
                            file.fileType !== "new"
                          )
                            return false;
                          // Filter by search
                          if (
                            viewFilesSearchTerm &&
                            !file.name
                              .toLowerCase()
                              .includes(viewFilesSearchTerm.toLowerCase())
                          )
                            return false;
                          // Filter by file type
                          if (
                            viewFilesTypeFilter &&
                            viewFilesTypeFilter !== "all"
                          ) {
                            if (file.type.toLowerCase() !== viewFilesTypeFilter)
                              return false;
                          }
                          return true;
                        })
                    : []
                }
                keyField="id"
                searchable={false}
                paginated={false}
                className="shadow-none rounded-lg border border-gray-200"
              />
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      {/* Upload to Folder Dialog (file-only mode) */}
      <UploadDialog
        open={folderUploadDialogOpen}
        onOpenChange={(open) => {
          setFolderUploadDialogOpen(open);
          if (!open) setUploadTargetFolder(null);
        }}
        onUploadComplete={handleFilesUploaded}
        fileOnly={true}
        targetFolder={uploadTargetFolder?.folderName}
        activeTabLabel={tabs.find((t) => t.id === activeTab)?.label || "Files"}
      />

      {/* Delete Confirmation Dialog */}
      <Dialog.Root open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 bg-black/60 z-[100] data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
          <Dialog.Content
            className="fixed left-[50%] top-[50%] z-[101] w-full max-w-md translate-x-[-50%] translate-y-[-50%] bg-white rounded-xl shadow-2xl border border-gray-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 focus:outline-none overflow-hidden"
            onInteractOutside={(e) => e.preventDefault()}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
              <Dialog.Title className="text-lg font-semibold text-gray-900">
                Confirm Delete
              </Dialog.Title>
              <Dialog.Close asChild>
                <button className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-md transition-colors focus:outline-none">
                  <X className="w-5 h-5" />
                </button>
              </Dialog.Close>
            </div>

            {/* Body */}
            <div className="px-6 py-5">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                  <Trash2 className="w-6 h-6 text-red-600" />
                </div>
                <div className="flex-1 pt-1">
                  <p className="text-sm text-gray-600 leading-relaxed">
                    Are you sure you want to delete{" "}
                    <span className="font-semibold text-gray-900">
                      "{itemToDelete?.folderName}"
                    </span>
                    ? This action cannot be undone.
                  </p>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="flex gap-3 justify-end px-6 py-4 bg-gray-50 border-t border-gray-200">
              <Button variant="secondary" onClick={cancelDelete}>
                Cancel
              </Button>
              <Button variant="danger" onClick={confirmDelete}>
                Delete
              </Button>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      {/* Edit Elements Dialog with Periodic Table */}
      <PeriodicTable
        isOpen={editElementsDialogOpen}
        onOpenChange={(open) => {
          if (!open) {
            // Only save if Cancel wasn't clicked
            if (!editCancelledRef.current) {
              handleSaveElements();
            }
            editCancelledRef.current = false; // Reset the flag
          }
        }}
        onCancel={handleCancelEditElements}
        selectedElements={editSelectedElements}
        fileElements={[]}
        userToggledElements={editSelectedElements}
        onElementSelect={handleEditElementSelect}
        elementValues={editElementInputs}
        onElementValueChange={handleEditElementInputChange}
        showTabs={true}
      />

      {/* Edit Elements Confirmation Footer - shown when periodic table is open */}
      {editElementsDialogOpen && (
        <div className="fixed bottom-0 left-0 right-0 z-[102] bg-white border-t border-gray-200 shadow-lg">
          <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
            <div className="text-sm text-gray-600">
              Editing composition for:{" "}
              <span className="font-semibold text-gray-900">
                {itemToEditElements?.folderName}
              </span>
              <span className="ml-4">
                Selected:{" "}
                <span className="font-semibold text-[#E83F24]">
                  {editSelectedElements.length}
                </span>{" "}
                element(s)
              </span>
            </div>
            <div className="flex gap-3">
              <Button variant="secondary" onClick={handleCancelEditElements}>
                Cancel
              </Button>
              <Button variant="primary" onClick={handleSaveElements}>
                Save Changes
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* File Viewer Dialog */}
      <Dialog.Root
        open={fileViewerOpen}
        onOpenChange={(open) => {
          setFileViewerOpen(open);
          if (!open) {
            setFileViewerTab("info");
            setCopied(false);
            setIsExpanded(false);
            // Reopen View Files dialog if it was open before
            if (viewFilesWasOpen) {
              setViewFilesDialogOpen(true);
              setViewFilesWasOpen(false);
            }
          }
        }}
      >
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 bg-black/70 z-[100] data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
          <Dialog.Content
            className={`fixed left-[50%] top-[50%] z-[101] translate-x-[-50%] translate-y-[-50%] bg-white rounded-xl shadow-2xl border border-gray-200 focus:outline-none overflow-hidden flex flex-col data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 transition-all duration-200 ${
              isExpanded
                ? "w-[95vw] h-[95vh] max-w-none max-h-none"
                : "w-full max-w-3xl max-h-[85vh]"
            }`}
            onInteractOutside={(e) => e.preventDefault()}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-3 bg-gradient-to-r from-gray-50 to-white border-b border-gray-200 flex-shrink-0">
              <div className="flex items-center gap-3">
                {/* File Icon */}
                <div
                  className={`p-2.5 rounded-lg ${
                    viewingFile?.type === "TXT"
                      ? "bg-blue-100"
                      : viewingFile?.type === "DAT"
                      ? "bg-purple-100"
                      : viewingFile?.type === "CIF"
                      ? "bg-green-100"
                      : viewingFile?.type === "GR"
                      ? "bg-orange-100"
                      : viewingFile?.type === "FGR"
                      ? "bg-red-100"
                      : "bg-gray-100"
                  }`}
                >
                  {viewingFile?.type === "TXT" ? (
                    <FileText className="w-5 h-5 text-blue-600" />
                  ) : viewingFile?.type === "DAT" ? (
                    <FileSpreadsheet className="w-5 h-5 text-purple-600" />
                  ) : viewingFile?.type === "CIF" ? (
                    <FileCode className="w-5 h-5 text-green-600" />
                  ) : (
                    <File className="w-5 h-5 text-gray-600" />
                  )}
                </div>
                <div>
                  <Dialog.Title className="text-base font-semibold text-gray-900">
                    {viewingFile?.name}
                  </Dialog.Title>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {selectedFolderData?.folderName} •{" "}
                    {viewingFile?.uploadedDate}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setIsExpanded(!isExpanded)}
                  className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-all focus:outline-none"
                  title={isExpanded ? "Exit fullscreen" : "Fullscreen"}
                >
                  {isExpanded ? (
                    <Minimize2 className="w-4 h-4" />
                  ) : (
                    <Maximize2 className="w-4 h-4" />
                  )}
                </button>
                <button
                  onClick={() => {
                    setFileViewerOpen(false);
                    setFileViewerTab("info");
                    setCopied(false);
                    setIsExpanded(false);
                    // Reopen View Files dialog if it was open before
                    if (viewFilesWasOpen) {
                      setViewFilesDialogOpen(true);
                      setViewFilesWasOpen(false);
                    }
                  }}
                  className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-all focus:outline-none"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Tabs & Actions Bar */}
            <div className="flex items-center justify-between px-5 py-2.5 border-b border-gray-200 bg-white flex-shrink-0">
              <div className="flex items-center bg-gray-100 border gap-1 p-1 rounded-lg">
                {[
                  { id: "info", label: "File Info" },
                  { id: "raw", label: "Raw Content" },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setFileViewerTab(tab.id)}
                    className={`px-4 py-1.5 text-sm font-medium rounded-md transition-all ${
                      fileViewerTab === tab.id
                        ? "bg-[#E83F24] text-white shadow-sm"
                        : "text-gray-900 bg-gray-200"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    const folderName = selectedFolderData?.folderName;
                    const fileName = viewingFile?.name;
                    const content =
                      folderName && fileName
                        ? fileContentsMap[folderName]?.[fileName] ||
                          "No content available"
                        : "No content available";
                    const blob = new Blob([content], {
                      type: "text/plain",
                    });
                    const url = window.URL.createObjectURL(blob);
                    const link = document.createElement("a");
                    link.href = url;
                    link.download = viewingFile?.name;
                    document.body.appendChild(link);
                    link.click();
                    document.body.removeChild(link);
                    window.URL.revokeObjectURL(url);
                    toast.success(`Downloaded ${viewingFile?.name}`);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-white bg-[#E83F24] hover:bg-[#d63820] rounded-lg transition-all"
                >
                  <Download className="w-4 h-4" />
                  Download
                </button>
              </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-hidden">
              {fileViewerTab === "raw" ? (
                <div className="p-4">
                  <div className="bg-gray-50 rounded-lg overflow-hidden border border-gray-200">
                    {/* Code Editor Style Header */}
                    <div className="flex items-center gap-2 px-4 py-2 bg-gray-100 border-b border-gray-200">
                      <FileText className="w-4 h-4 text-[#E83F24]" />
                      <span className="text-xs font-medium text-gray-700">
                        {viewingFile?.name}
                      </span>
                    </div>
                    {/* Content with Line Numbers */}
                    <SimpleBar
                      style={{ maxHeight: "50vh" }}
                      className="bg-white"
                    >
                      <table className="w-full">
                        <tbody>
                          {(() => {
                            // Get actual file content from fileContentsMap
                            const folderName = selectedFolderData?.folderName;
                            const fileName = viewingFile?.name;
                            const fileContent =
                              folderName && fileName
                                ? fileContentsMap[folderName]?.[fileName]
                                : null;

                            // Split content into lines, or show placeholder if no content
                            const lines = fileContent
                              ? fileContent.split("\n")
                              : [
                                  "# No content available",
                                  "",
                                  "File content was not stored during upload.",
                                ];

                            return lines.map((line, idx) => (
                              <tr key={idx} className="hover:bg-gray-50 group">
                                <td className="px-4 py-0.5 text-right text-xs text-gray-400 select-none border-r border-gray-200 w-12 bg-gray-50">
                                  {idx + 1}
                                </td>
                                <td className="px-4 py-0.5 font-mono text-sm text-gray-700 whitespace-pre">
                                  {line.startsWith("#") ? (
                                    <span className="text-green-600">
                                      {line}
                                    </span>
                                  ) : line === "" ? (
                                    <span>&nbsp;</span>
                                  ) : (
                                    <span className="text-gray-800">
                                      {line}
                                    </span>
                                  )}
                                </td>
                              </tr>
                            ));
                          })()}
                        </tbody>
                      </table>
                    </SimpleBar>
                  </div>
                </div>
              ) : (
                <div className="p-5">
                  <div className="grid grid-cols-2 gap-4">
                    {/* File Details Card */}
                    <div className="bg-gradient-to-br from-gray-50 to-white rounded-xl border border-gray-200 p-5 hover:shadow-md transition-shadow">
                      <h3 className="text-sm font-semibold text-gray-900 mb-4 flex items-center gap-2">
                        <FileText className="w-4 h-4 text-[#E83F24]" />
                        File Details
                      </h3>
                      <dl className="space-y-3">
                        <div className="flex justify-between">
                          <dt className="text-sm text-gray-500">File Name</dt>
                          <dd className="text-sm font-medium text-gray-900">
                            {viewingFile?.name}
                          </dd>
                        </div>
                        <div className="flex justify-between">
                          <dt className="text-sm text-gray-500">Type</dt>
                          <dd className="text-sm font-medium text-gray-900">
                            {viewingFile?.type}
                          </dd>
                        </div>
                        <div className="flex justify-between">
                          <dt className="text-sm text-gray-500">Size</dt>
                          <dd className="text-sm font-medium text-gray-900">
                            2.4 KB
                          </dd>
                        </div>
                        <div className="flex justify-between">
                          <dt className="text-sm text-gray-500">Lines</dt>
                          <dd className="text-sm font-medium text-gray-900">
                            19
                          </dd>
                        </div>
                      </dl>
                    </div>

                    {/* Location Card */}
                    <div className="bg-gradient-to-br from-gray-50 to-white rounded-xl border border-gray-200 p-5 hover:shadow-md transition-shadow">
                      <h3 className="text-sm font-semibold text-gray-900 mb-4 flex items-center gap-2">
                        <File className="w-4 h-4 text-[#E83F24]" />
                        Location
                      </h3>
                      <dl className="space-y-3">
                        <div className="flex justify-between">
                          <dt className="text-sm text-gray-500">Folder</dt>
                          <dd className="text-sm font-medium text-gray-900">
                            {selectedFolderData?.folderName}
                          </dd>
                        </div>
                        <div className="flex justify-between">
                          <dt className="text-sm text-gray-500">Status</dt>
                          <dd>
                            <span
                              className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                                viewingFile?.fileType === "new"
                                  ? "bg-green-100 text-green-700"
                                  : "bg-red-50 text-[#E83F24]"
                              }`}
                            >
                              {viewingFile?.fileType === "new"
                                ? "New"
                                : "Default"}
                            </span>
                          </dd>
                        </div>
                        <div className="flex justify-between">
                          <dt className="text-sm text-gray-500">Uploaded</dt>
                          <dd className="text-sm font-medium text-gray-900">
                            {viewingFile?.uploadedDate}
                          </dd>
                        </div>
                      </dl>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      {/* Create PARA File Dialog */}
      <CreateParaFileDialog
        open={paraFileDialogOpen}
        onOpenChange={(open) => {
          setParaFileDialogOpen(open);
          if (!open) setItemForParaFile(null);
        }}
        item={itemForParaFile}
        activeTabLabel={tabs.find((t) => t.id === activeTab)?.label || "Raw Files"}
      />

      {/* Not a PARA File Dialog */}
      <Dialog.Root
        open={notParaFileDialogOpen}
        onOpenChange={(open) => {
          setNotParaFileDialogOpen(open);
          // If dialog is closed without action, reopen View Files dialog
          if (!open && selectedFileForPreprocessing) {
            setViewFilesDialogOpen(true);
            setSelectedFileForPreprocessing(null);
          }
        }}
      >
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 bg-black/60 z-[100] data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
          <Dialog.Content
            className="fixed left-[50%] top-[50%] z-[101] w-full max-w-md translate-x-[-50%] translate-y-[-50%] bg-white rounded-xl shadow-2xl border border-gray-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 focus:outline-none overflow-hidden"
            onInteractOutside={(e) => e.preventDefault()}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
              <Dialog.Title className="text-lg font-semibold text-gray-900">
                File Type Notice
              </Dialog.Title>
              <Dialog.Close asChild>
                <button className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-md transition-colors focus:outline-none">
                  <X className="w-5 h-5" />
                </button>
              </Dialog.Close>
            </div>

            {/* Body */}
            <div className="px-6 py-5">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
                  <Info className="w-6 h-6 text-orange-600" />
                </div>
                <div className="flex-1 pt-1">
                  <p className="text-sm text-gray-600 leading-relaxed">
                    The file{" "}
                    <span className="font-semibold text-gray-900">
                      "{selectedFileForPreprocessing?.fileName}"
                    </span>{" "}
                    is not a PARA file. Please choose an option to proceed:
                  </p>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="flex gap-3 justify-end px-6 py-4 bg-gray-50 border-t border-gray-200">
              <Button variant="secondary" onClick={handleUseDefaultParaFile}>
                Use Default PARA File
              </Button>
              <Button variant="primary" onClick={handleCreateParaFileFromDialog}>
                Create PARA File
              </Button>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
};

export default UserDashboard;
