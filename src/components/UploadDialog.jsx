import React, { useState, useEffect, useRef } from "react";
import { toast } from "react-toastify";
import JSZip from "jszip";
import * as Dialog from "@radix-ui/react-dialog";
import * as RadioGroup from "@radix-ui/react-radio-group";
import * as Label from "@radix-ui/react-label";
import SimpleBar from "simplebar-react";
import "simplebar-react/dist/simplebar.min.css";
import Button from "./ui/Button";
import ConfirmationDialog from "./ConfirmationDialog";
import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "./ui/Breadcrumb";
import PeriodicTable from "./PeriodicTable";
import {
  FileUp,
  X,
  File as FileIcon,
  FolderOpen,
  FolderArchive,
  Plus,
  Upload as UploadIcon,
  FileText,
  Image,
  FileCode,
  AlertCircle,
} from "lucide-react";

// Atomic number to element symbol mapping
const atomicNumberToSymbol = {
  1: "H", 2: "He", 3: "Li", 4: "Be", 5: "B", 6: "C", 7: "N", 8: "O", 9: "F", 10: "Ne",
  11: "Na", 12: "Mg", 13: "Al", 14: "Si", 15: "P", 16: "S", 17: "Cl", 18: "Ar", 19: "K", 20: "Ca",
  21: "Sc", 22: "Ti", 23: "V", 24: "Cr", 25: "Mn", 26: "Fe", 27: "Co", 28: "Ni", 29: "Cu", 30: "Zn",
  31: "Ga", 32: "Ge", 33: "As", 34: "Se", 35: "Br", 36: "Kr", 37: "Rb", 38: "Sr", 39: "Y", 40: "Zr",
  41: "Nb", 42: "Mo", 43: "Tc", 44: "Ru", 45: "Rh", 46: "Pd", 47: "Ag", 48: "Cd", 49: "In", 50: "Sn",
  51: "Sb", 52: "Te", 53: "I", 54: "Xe", 55: "Cs", 56: "Ba", 57: "La", 58: "Ce", 59: "Pr", 60: "Nd",
  61: "Pm", 62: "Sm", 63: "Eu", 64: "Gd", 65: "Tb", 66: "Dy", 67: "Ho", 68: "Er", 69: "Tm", 70: "Yb",
  71: "Lu", 72: "Hf", 73: "Ta", 74: "W", 75: "Re", 76: "Os", 77: "Ir", 78: "Pt", 79: "Au", 80: "Hg",
  81: "Tl", 82: "Pb", 83: "Bi", 84: "Po", 85: "At", 86: "Rn", 87: "Fr", 88: "Ra", 89: "Ac", 90: "Th",
  91: "Pa", 92: "U", 93: "Np", 94: "Pu", 95: "Am", 96: "Cm", 97: "Bk", 98: "Cf", 99: "Es", 100: "Fm",
  101: "Md", 102: "No", 103: "Lr", 104: "Rf", 105: "Db", 106: "Sg", 107: "Bh", 108: "Hs", 109: "Mt",
  110: "Ds", 111: "Rg", 112: "Cn", 113: "Nh", 114: "Fl", 115: "Mc", 116: "Lv", 117: "Ts", 118: "Og",
};

// Parse element data from txt file content
const parseElementsFromFile = (content) => {
  const lines = content.split("\n").map((line) => line.trim());
  const elements = [];

  let numElementsIndex = -1;
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].toLowerCase().includes("number of element species")) {
      numElementsIndex = i + 1;
      break;
    }
  }

  if (numElementsIndex === -1 || numElementsIndex >= lines.length) return elements;

  const numElements = parseInt(lines[numElementsIndex], 10);
  if (isNaN(numElements) || numElements <= 0) return elements;

  let elementDataStart = -1;
  for (let i = numElementsIndex; i < lines.length; i++) {
    if (lines[i].toLowerCase().includes("atomic number")) {
      elementDataStart = i + 1;
      break;
    }
  }

  if (elementDataStart === -1) return elements;

  for (let i = 0; i < numElements && elementDataStart + i < lines.length; i++) {
    const line = lines[elementDataStart + i];
    if (!line || line.startsWith("//")) continue;

    const parts = line.split(/\s+/);
    if (parts.length >= 2) {
      const atomicNumber = parseInt(parts[0], 10);
      const concentration = parseFloat(parts[1]);

      if (!isNaN(atomicNumber) && atomicNumberToSymbol[atomicNumber]) {
        elements.push({
          symbol: atomicNumberToSymbol[atomicNumber],
          concentration: isNaN(concentration) ? 100 : concentration,
        });
      }
    }
  }

  return elements;
};

const UploadDialog = ({ open, onOpenChange, onUploadComplete, fileOnly = false, targetFolder = null, activeTabLabel = "Files" }) => {
  const [uploadType, setUploadType] = useState("file");
  const [fileCategory, setFileCategory] = useState("raw");
  const [selectedFile, setSelectedFile] = useState(null);
  const [selectedElements, setSelectedElements] = useState([]);
  const [fileElements, setFileElements] = useState([]);
  const [userToggledElements, setUserToggledElements] = useState([]);
  const [fileToElementsMap, setFileToElementsMap] = useState({});
  const [isPeriodicTableOpen, setIsPeriodicTableOpen] = useState(false);
  const [elementInputs, setElementInputs] = useState({});
  const [fileElementConcentrations, setFileElementConcentrations] = useState({}); // Store original concentrations from files
  const fileElementConcentrationsRef = useRef({}); // Ref to avoid stale closure issues
  const [uploadingFiles, setUploadingFiles] = useState([]);
  const [isDragOver, setIsDragOver] = useState(false);
  const [categoryChangeDialogOpen, setCategoryChangeDialogOpen] = useState(false);
  const [pendingUploadType, setPendingUploadType] = useState(null);
  const [fileCategoryChangeDialogOpen, setFileCategoryChangeDialogOpen] = useState(false);
  const [pendingFileCategory, setPendingFileCategory] = useState(null);
  const [duplicateDialogOpen, setDuplicateDialogOpen] = useState(false);
  const [pendingFiles, setPendingFiles] = useState({ duplicates: [], unique: [] });
  const [elementOverlapDialogOpen, setElementOverlapDialogOpen] = useState(false);
  const [pendingElementData, setPendingElementData] = useState({
    overlappingElements: [],
    newElements: [],
    newFileMap: {},
    newInputs: {},
    oldInputs: {},
    elementFileInfo: {},
  });
  const [maxFilesAlertOpen, setMaxFilesAlertOpen] = useState(false);
  const [maxFilesAlertMessage, setMaxFilesAlertMessage] = useState("");
  const [fileContentMap, setFileContentMap] = useState({});
  const MAX_FILES_LIMIT_INDIVIDUAL = 10;
  const MAX_FILES_LIMIT_FOLDER_ZIP = 100;

  // Reset all dialog state to defaults
  const resetDialogState = () => {
    setUploadType("file");
    setFileCategory("raw");
    setSelectedFile(null);
    setSelectedElements([]);
    setFileElements([]);
    setUserToggledElements([]);
    setFileToElementsMap({});
    setFileContentMap({});
    setElementInputs({});
    setFileElementConcentrations({});
    fileElementConcentrationsRef.current = {};
    setUploadingFiles([]);
    setIsDragOver(false);
    setPendingUploadType(null);
    setPendingFileCategory(null);
    setPendingFiles({ duplicates: [], unique: [] });
    setPendingElementData({
      overlappingElements: [],
      newElements: [],
      newFileMap: {},
      newInputs: {},
      oldInputs: {},
      elementFileInfo: {},
    });
    setCategoryChangeDialogOpen(false);
    setFileCategoryChangeDialogOpen(false);
    setDuplicateDialogOpen(false);
    setElementOverlapDialogOpen(false);
    setMaxFilesAlertOpen(false);
    setMaxFilesAlertMessage("");
  };

  // Handle dialog open/close with state reset
  const handleDialogOpenChange = (isOpen) => {
    if (!isOpen) {
      resetDialogState();
    } else {
      setUploadType("file");
    }
    onOpenChange(isOpen);
  };

  // Keep ref in sync with file element concentrations state
  useEffect(() => {
    fileElementConcentrationsRef.current = fileElementConcentrations;
  }, [fileElementConcentrations]);

  // Check if file content indicates a PARA file
  const isParaFileContent = (content) => {
    if (!content) return false;
    const paraMarkers = [
      "signal and background file name",
      "Number of element species",
      "incident energy",
      "density of sample",
      "atomic number, concentration",
    ];
    const lowerContent = content.toLowerCase();
    const matchCount = paraMarkers.filter((marker) =>
      lowerContent.includes(marker.toLowerCase())
    ).length;
    return matchCount >= 2;
  };

  // Check if file is a background file by name convention
  const isBackgroundFileByName = (fileName) => {
    const lowerName = fileName.toLowerCase();
    const baseName = lowerName.split(".")[0];
    // Common background file naming patterns
    return baseName === "bg" || baseName === "background" || baseName.startsWith("bg_") || baseName.endsWith("_bg");
  };

  // Check if file is a background file
  const isBackgroundFile = (fileName, paraContent) => {
    // First check by naming convention (works without PARA file)
    if (isBackgroundFileByName(fileName)) {
      return true;
    }

    // Then check via PARA file reference if available
    if (!paraContent) return false;
    const ext = fileName.toLowerCase().split(".").pop();
    if (ext !== "dat") return false;

    const lines = paraContent.split("\n");
    for (const line of lines) {
      if (line.trim() && !line.trim().startsWith("//") && line.includes(".dat")) {
        const parts = line.trim().split(/\s+/);
        if (parts.length >= 2 && parts[1].toLowerCase() === fileName.toLowerCase()) {
          return true;
        }
      }
    }
    return false;
  };

  // Get folder name based on uploaded files priority
  const getFolderNameFromFiles = (files) => {
    if (!files || files.length === 0) return "Untitled";

    // Priority 1: Check for PARA file by content
    const paraFile = files.find((f) => {
      const content = fileContentMap[f.name.toLowerCase()];
      return content && isParaFileContent(content);
    });
    if (paraFile) {
      return paraFile.name.split(".")[0];
    }

    // Get PARA content if exists (for additional background file detection)
    let paraContent = null;
    for (const f of files) {
      const content = fileContentMap[f.name.toLowerCase()];
      if (content && isParaFileContent(content)) {
        paraContent = content;
        break;
      }
    }

    // Priority 2: Check for data file (not background)
    const dataFile = files.find((f) => {
      const ext = f.name.toLowerCase().split(".").pop();
      if (ext === "dat") {
        // Exclude background files (by name convention or PARA reference)
        if (isBackgroundFile(f.name, paraContent)) {
          return false;
        }
        return true;
      }
      return false;
    });
    if (dataFile) {
      return dataFile.name.split(".")[0];
    }

    // Priority 3: Use first file name (excluding background files)
    const nonBgFile = files.find((f) => {
      if (isBackgroundFile(f.name, paraContent)) {
        return false;
      }
      return true;
    });
    return nonBgFile ? nonBgFile.name.split(".")[0] : files[0].name.split(".")[0];
  };

  // Get current date in YYYY/MM/DD format
  const getCurrentDate = () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    return `${year}/${month}/${day}`;
  };

  // Helper function to get file icon based on extension
  const getFileIcon = (fileName) => {
    const ext = fileName.split(".").pop().toLowerCase();
    if (["jpg", "jpeg", "png", "gif", "svg", "webp"].includes(ext)) {
      return <Image className="w-5 h-5 text-[#E83F24]" />;
    }
    if (["pdf"].includes(ext)) {
      return <FileText className="w-5 h-5 text-[#E83F24]" />;
    }
    if (["js", "jsx", "ts", "tsx", "html", "css", "json", "fig"].includes(ext)) {
      return <FileCode className="w-5 h-5 text-[#E83F24]" />;
    }
    return <FileIcon className="w-5 h-5 text-[#E83F24]" />;
  };

  // Helper function to format file size
  const formatFileSize = (bytes) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i];
  };

  // Helper function to check if file is a ZIP
  const isZipFile = (file) => {
    if (!file || !file.name) return false;
    const fileName = file.name.toLowerCase();
    return fileName.endsWith(".zip");
  };

  // Helper function to extract files from ZIP
  const extractZipFiles = async (zipFile) => {
    try {
      const zip = new JSZip();
      const arrayBuffer = await zipFile.arrayBuffer();
      const contents = await zip.loadAsync(arrayBuffer);
      const extractedFiles = [];

      const entries = Object.entries(contents.files);
      for (const [relativePath, zipEntry] of entries) {
        if (zipEntry.dir) continue;
        if (relativePath.startsWith("__MACOSX") || relativePath.includes("/__MACOSX")) continue;
        if (relativePath.startsWith(".") || relativePath.includes("/.")) continue;

        const fileName = relativePath.split("/").pop();
        if (!fileName) continue;

        const fileData = await zipEntry.async("uint8array");
        const ext = fileName.split(".").pop()?.toLowerCase() || "";
        const mimeTypes = {
          pdf: "application/pdf",
          txt: "text/plain",
          csv: "text/csv",
          json: "application/json",
          xml: "application/xml",
          jpg: "image/jpeg",
          jpeg: "image/jpeg",
          png: "image/png",
          gif: "image/gif",
        };
        const mimeType = mimeTypes[ext] || "application/octet-stream";
        const extractedFile = new File([fileData], fileName, { type: mimeType });
        extractedFiles.push(extractedFile);
      }

      return extractedFiles;
    } catch (error) {
      console.error("Error extracting ZIP file:", error);
      return [];
    }
  };

  // Process files (extract ZIP if needed)
  const processFiles = async (files) => {
    const filesToUpload = [];

    for (const file of files) {
      if (isZipFile(file)) {
        const extractedFiles = await extractZipFiles(file);
        if (extractedFiles.length > 0) {
          filesToUpload.push(...extractedFiles);
        }
      } else {
        filesToUpload.push(file);
      }
    }

    const maxFilesLimit = uploadType === "file" ? MAX_FILES_LIMIT_INDIVIDUAL : MAX_FILES_LIMIT_FOLDER_ZIP;
    const totalFilesAfterUpload = uploadingFiles.length + filesToUpload.length;
    if (totalFilesAfterUpload > maxFilesLimit) {
      const remainingSlots = maxFilesLimit - uploadingFiles.length;
      if (remainingSlots <= 0) {
        setMaxFilesAlertMessage(
          `You have already uploaded ${uploadingFiles.length} files. Maximum limit is ${maxFilesLimit} files.`
        );
      } else {
        setMaxFilesAlertMessage(
          `You can only upload ${remainingSlots} more file${remainingSlots === 1 ? "" : "s"}. Maximum limit is ${maxFilesLimit} files.`
        );
      }
      setMaxFilesAlertOpen(true);
      return;
    }

    if (filesToUpload.length > 0) {
      setSelectedFile(filesToUpload[0]);
      addFilesToUpload(filesToUpload);
    }

    // Read content for text-based files (.txt, .dat, .cif, .gr, .fgr, etc.)
    const textFileExtensions = ["txt", "dat", "cif", "gr", "fgr", "csv", "json", "xml"];
    const newContentMap = {};
    for (const file of filesToUpload) {
      const ext = file.name.toLowerCase().split(".").pop();
      if (textFileExtensions.includes(ext)) {
        try {
          const content = await file.text();
          newContentMap[file.name.toLowerCase()] = content;
        } catch (err) {
          console.error("Error reading file content:", file.name, err);
        }
      }
    }

    if (Object.keys(newContentMap).length > 0) {
      setFileContentMap((prev) => ({ ...prev, ...newContentMap }));
    }

    const extractedElements = [];
    const newFileMap = {};
    const elementToFilesMap = {};

    for (const file of filesToUpload) {
      if (file.name.toLowerCase().endsWith(".txt")) {
        try {
          const content = newContentMap[file.name.toLowerCase()] || await file.text();
          const parsedElements = parseElementsFromFile(content);
          if (parsedElements.length > 0) {
            newFileMap[file.name.toLowerCase()] = parsedElements;
            extractedElements.push(...parsedElements);

            parsedElements.forEach((el) => {
              if (!elementToFilesMap[el.symbol]) {
                elementToFilesMap[el.symbol] = [];
              }
              elementToFilesMap[el.symbol].push({
                fileName: file.name,
                concentration: el.concentration,
              });
            });
          }
        } catch (err) {
          console.error("Error parsing file:", file.name, err);
        }
      }
    }

    if (extractedElements.length > 0) {
      const batchOverlappingElements = Object.entries(elementToFilesMap)
        .filter(([, files]) => files.length > 1)
        .map(([symbol]) => symbol);

      const newInputs = {};
      const newElementSymbols = [];
      const seen = new Set();

      const reversedElements = [...extractedElements].reverse();
      reversedElements.forEach((el) => {
        if (!seen.has(el.symbol)) {
          seen.add(el.symbol);
          newInputs[el.symbol] = String(el.concentration);
        }
      });

      extractedElements.forEach((el) => {
        if (!newElementSymbols.includes(el.symbol)) {
          newElementSymbols.push(el.symbol);
        }
      });

      const existingElements = fileElements;
      const overlappingWithExisting = newElementSymbols.filter((el) =>
        existingElements.includes(el)
      );

      const allOverlappingElements = [...new Set([...overlappingWithExisting, ...batchOverlappingElements])];
      const uniqueNewElements = newElementSymbols.filter(
        (el) => !existingElements.includes(el) && !batchOverlappingElements.includes(el)
      );

      if (allOverlappingElements.length > 0) {
        const newFileMapSymbols = {};
        Object.entries(newFileMap).forEach(([fileName, elements]) => {
          newFileMapSymbols[fileName] = elements.map((el) => el.symbol);
        });

        const oldInputs = {};
        const elementFileInfo = {};

        allOverlappingElements.forEach((el) => {
          if (existingElements.includes(el)) {
            oldInputs[el] = elementInputs[el] || "0";

            let oldFileName = "Existing";
            Object.entries(fileToElementsMap).forEach(([fileName, elements]) => {
              if (elements.includes(el)) {
                oldFileName = fileName;
              }
            });

            const filesWithElement = elementToFilesMap[el] || [];
            const newFileName = filesWithElement.length > 0
              ? filesWithElement[filesWithElement.length - 1].fileName
              : "New File";

            elementFileInfo[el] = { oldFile: oldFileName, newFile: newFileName };
          } else if (elementToFilesMap[el] && elementToFilesMap[el].length > 1) {
            oldInputs[el] = String(elementToFilesMap[el][0].concentration);

            const firstFile = elementToFilesMap[el][0].fileName;
            const lastFile = elementToFilesMap[el][elementToFilesMap[el].length - 1].fileName;

            elementFileInfo[el] = { oldFile: firstFile, newFile: lastFile };
          }
        });

        setPendingElementData({
          overlappingElements: allOverlappingElements,
          newElements: uniqueNewElements,
          newFileMap: newFileMapSymbols,
          newInputs,
          oldInputs,
          elementFileInfo,
        });
        setElementOverlapDialogOpen(true);
      } else {
        const newFileMapSymbols = {};
        Object.entries(newFileMap).forEach(([fileName, elements]) => {
          newFileMapSymbols[fileName] = elements.map((el) => el.symbol);
        });

        setFileToElementsMap((prev) => ({ ...prev, ...newFileMapSymbols }));
        setFileElements((prev) => [...new Set([...prev, ...newElementSymbols])]);
        setSelectedElements((prev) => [...new Set([...prev, ...newElementSymbols])]);
        setElementInputs((prev) => ({ ...prev, ...newInputs }));
        setFileElementConcentrations((prev) => ({ ...prev, ...newInputs })); // Store original file concentrations
        fileElementConcentrationsRef.current = { ...fileElementConcentrationsRef.current, ...newInputs }; // Update ref immediately
        setUserToggledElements([]);
      }
    }
  };

  const confirmElementOverlap = () => {
    const { overlappingElements, newElements, newFileMap, newInputs } = pendingElementData;
    const allNewElements = [...overlappingElements, ...newElements];

    setFileToElementsMap((prev) => ({ ...prev, ...newFileMap }));
    setFileElements((prev) => [...new Set([...prev, ...allNewElements])]);
    setSelectedElements((prev) => [...new Set([...prev, ...allNewElements])]);
    setElementInputs((prev) => ({ ...prev, ...newInputs }));
    setFileElementConcentrations((prev) => ({ ...prev, ...newInputs })); // Store original file concentrations
    fileElementConcentrationsRef.current = { ...fileElementConcentrationsRef.current, ...newInputs }; // Update ref immediately
    setUserToggledElements([]);

    setPendingElementData({ overlappingElements: [], newElements: [], newFileMap: {}, newInputs: {}, oldInputs: {}, elementFileInfo: {} });
    setElementOverlapDialogOpen(false);
  };

  const handleElementOverlapDialogOpenChange = (isOpen) => {
    if (!isOpen) {
      const { overlappingElements, newElements, newFileMap, newInputs, oldInputs } = pendingElementData;

      // When "Keep Existing" is clicked, we need to:
      // 1. Add newElements (unique ones) with their new values
      // 2. Add overlappingElements with their EXISTING/OLD values (not new values)
      const allElementsToAdd = [...overlappingElements, ...newElements];

      if (allElementsToAdd.length > 0) {
        // Include elements from both overlapping and new in file map
        const filteredFileMap = {};
        Object.entries(newFileMap).forEach(([fileName, elements]) => {
          const filteredElements = elements.filter((el) => allElementsToAdd.includes(el));
          if (filteredElements.length > 0) {
            filteredFileMap[fileName] = filteredElements;
          }
        });

        // For overlapping elements, use old values; for new elements, use new values
        const finalInputs = {};
        overlappingElements.forEach((el) => {
          // Use existing value if available, otherwise use old value from pending data
          finalInputs[el] = elementInputs[el] || oldInputs[el] || newInputs[el] || "0";
        });
        newElements.forEach((el) => {
          if (newInputs[el]) {
            finalInputs[el] = newInputs[el];
          }
        });

        setFileToElementsMap((prev) => ({ ...prev, ...filteredFileMap }));
        setFileElements((prev) => [...new Set([...prev, ...allElementsToAdd])]);
        setSelectedElements((prev) => [...new Set([...prev, ...allElementsToAdd])]);
        setElementInputs((prev) => ({ ...prev, ...finalInputs }));
        setFileElementConcentrations((prev) => ({ ...prev, ...finalInputs })); // Store original file concentrations
        fileElementConcentrationsRef.current = { ...fileElementConcentrationsRef.current, ...finalInputs }; // Update ref immediately
      }

      setPendingElementData({ overlappingElements: [], newElements: [], newFileMap: {}, newInputs: {}, oldInputs: {}, elementFileInfo: {} });
    }
    setElementOverlapDialogOpen(isOpen);
  };

  const handleFileSelect = (event) => {
    const files = Array.from(event.target.files || []);
    if (files.length > 0) {
      processFiles(files).catch((err) => {
        console.error("Error processing files:", err);
      });
    }
    if (event.target) {
      event.target.value = "";
    }
  };

  const addFilesToUpload = (files) => {
    const existingFileNames = uploadingFiles.map((f) => f.name.toLowerCase());
    const duplicateFiles = [];
    const uniqueFiles = [];

    files.forEach((file) => {
      if (existingFileNames.includes(file.name.toLowerCase())) {
        duplicateFiles.push(file);
      } else {
        uniqueFiles.push(file);
        existingFileNames.push(file.name.toLowerCase());
      }
    });

    if (duplicateFiles.length > 0) {
      setPendingFiles({ duplicates: duplicateFiles, unique: uniqueFiles });
      setDuplicateDialogOpen(true);
      return;
    }

    processUploadFiles(uniqueFiles);
  };

  const processUploadFiles = (files) => {
    if (files.length === 0) return;

    const newFiles = files.map((file, index) => ({
      id: Date.now() + index,
      name: file.name,
      size: file.size,
      progress: 0,
      status: "uploading",
      timeLeft: Math.floor(Math.random() * 10) + 1,
    }));

    setUploadingFiles((prev) => [...prev, ...newFiles]);
    newFiles.forEach((file) => {
      simulateUpload(file.id);
    });
  };

  const confirmDuplicateReplace = () => {
    const { duplicates, unique } = pendingFiles;
    const duplicateNames = duplicates.map((f) => f.name.toLowerCase());
    setUploadingFiles((prev) =>
      prev.filter((f) => !duplicateNames.includes(f.name.toLowerCase()))
    );
    const allFiles = [...unique, ...duplicates];
    processUploadFiles(allFiles);
    setPendingFiles({ duplicates: [], unique: [] });
    setDuplicateDialogOpen(false);
  };

  const handleDuplicateDialogOpenChange = (isOpen) => {
    if (!isOpen) {
      const { unique } = pendingFiles;
      if (unique.length > 0) {
        processUploadFiles(unique);
      }
      setPendingFiles({ duplicates: [], unique: [] });
    }
    setDuplicateDialogOpen(isOpen);
  };

  const simulateUpload = (fileId) => {
    let tickCount = 0;
    const totalTicks = 5;

    const interval = setInterval(() => {
      tickCount++;
      const isComplete = tickCount >= totalTicks;

      if (isComplete) {
        clearInterval(interval);
      }

      setUploadingFiles((prev) =>
        prev.map((f) => {
          if (f.id === fileId && f.status === "uploading") {
            const progress = isComplete ? 100 : Math.round((tickCount / totalTicks) * 100);
            return {
              ...f,
              progress,
              status: isComplete ? "completed" : "uploading",
              timeLeft: isComplete ? 0 : Math.max(0, totalTicks - tickCount),
            };
          }
          return f;
        })
      );
    }, 200);
  };

  const removeFile = (fileId) => {
    const fileToRemove = uploadingFiles.find((f) => f.id === fileId);

    if (fileToRemove) {
      const fileName = fileToRemove.name.toLowerCase();

      if (fileToElementsMap[fileName]) {
        const elementsFromThisFile = fileToElementsMap[fileName];
        const elementsInOtherFiles = new Set();
        Object.entries(fileToElementsMap).forEach(([mapFileName, elements]) => {
          if (mapFileName !== fileName) {
            elements.forEach((el) => elementsInOtherFiles.add(el));
          }
        });

        const elementsToRemove = elementsFromThisFile.filter(
          (el) => !elementsInOtherFiles.has(el)
        );

        if (elementsToRemove.length > 0) {
          setSelectedElements((prev) => prev.filter((el) => !elementsToRemove.includes(el)));
          setFileElements((prev) => prev.filter((el) => !elementsToRemove.includes(el)));
          setElementInputs((prev) => {
            const newInputs = { ...prev };
            elementsToRemove.forEach((el) => delete newInputs[el]);
            return newInputs;
          });
          setUserToggledElements((prev) => prev.filter((el) => !elementsToRemove.includes(el)));
        }

        setFileToElementsMap((prev) => {
          const newMap = { ...prev };
          delete newMap[fileName];
          return newMap;
        });
      }

      setFileContentMap((prev) => {
        const newMap = { ...prev };
        delete newMap[fileName];
        return newMap;
      });
    }

    setUploadingFiles((prev) => prev.filter((f) => f.id !== fileId));
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    const files = Array.from(e.dataTransfer.files || []);
    if (files.length > 0) {
      processFiles(files);
    }
  };

  const handleUpload = () => {
    if (uploadingFiles.length === 0) return;

    // Use targetFolder if provided (file-only mode for existing folder), otherwise derive from files
    const folderName = targetFolder || getFolderNameFromFiles(uploadingFiles);
    const fileNames = uploadingFiles.map((f) => f.name).join(", ");
    const elementString = selectedElements.join("");

    // Build file contents map for the uploaded files
    const fileContents = {};
    uploadingFiles.forEach((f) => {
      const content = fileContentMap[f.name.toLowerCase()];
      if (content) {
        fileContents[f.name] = content;
      }
    });

    const uploadedData = {
      id: Date.now(),
      folderName,
      element: elementString || "-",
      elementConcentrations: { ...elementInputs },
      fileName: fileNames,
      creationDate: getCurrentDate(),
      uploadType: fileOnly ? "file" : uploadType,
      fileCategory,
      isAddToExistingFolder: !!targetFolder,
      fileContents,
    };

    if (onUploadComplete) {
      onUploadComplete(uploadedData);
    }

    handleDialogOpenChange(false);
    toast.success("Files uploaded successfully!");
  };

  const handleUploadTypeChange = (newType) => {
    if (uploadingFiles.length > 0 && newType !== uploadType) {
      setPendingUploadType(newType);
      setCategoryChangeDialogOpen(true);
    } else {
      setUploadType(newType);
    }
  };

  const confirmCategoryChange = () => {
    // Clear all file and element data when changing upload type
    setUploadingFiles([]);
    setSelectedFile(null);
    setSelectedElements([]);
    setFileElements([]);
    setUserToggledElements([]);
    setFileToElementsMap({});
    setFileContentMap({});
    setElementInputs({});
    setFileElementConcentrations({});
    fileElementConcentrationsRef.current = {};
    setUploadType(pendingUploadType);
    setPendingUploadType(null);
    setCategoryChangeDialogOpen(false);
  };

  const handleCategoryDialogOpenChange = (isOpen) => {
    if (!isOpen) {
      setPendingUploadType(null);
    }
    setCategoryChangeDialogOpen(isOpen);
  };

  const handleFileCategoryChange = (newCategory) => {
    if (uploadingFiles.length > 0 && newCategory !== fileCategory) {
      setPendingFileCategory(newCategory);
      setFileCategoryChangeDialogOpen(true);
    } else {
      setFileCategory(newCategory);
    }
  };

  const confirmFileCategoryChange = () => {
    // Clear all file and element data when changing file category
    setUploadingFiles([]);
    setSelectedFile(null);
    setSelectedElements([]);
    setFileElements([]);
    setUserToggledElements([]);
    setFileToElementsMap({});
    setFileContentMap({});
    setElementInputs({});
    setFileElementConcentrations({});
    fileElementConcentrationsRef.current = {};
    setFileCategory(pendingFileCategory);
    setPendingFileCategory(null);
    setFileCategoryChangeDialogOpen(false);
  };

  const handleFileCategoryDialogOpenChange = (isOpen) => {
    if (!isOpen) {
      setPendingFileCategory(null);
    }
    setFileCategoryChangeDialogOpen(isOpen);
  };

  const handleElementSelect = (elementSymbol, atomicMass) => {
    // Track if user is toggling a file element
    if (fileElements.includes(elementSymbol) && !userToggledElements.includes(elementSymbol)) {
      setUserToggledElements([...userToggledElements, elementSymbol]);
    }

    if (selectedElements.includes(elementSymbol)) {
      setSelectedElements(selectedElements.filter((el) => el !== elementSymbol));
      const newInputs = { ...elementInputs };
      delete newInputs[elementSymbol];
      setElementInputs(newInputs);
    } else {
      setSelectedElements([...selectedElements, elementSymbol]);
      // Use original file concentration if available (from ref to avoid stale closure),
      // otherwise use atomic mass as default
      const fileConcentration = fileElementConcentrationsRef.current[elementSymbol];
      const defaultValue = fileConcentration || (atomicMass ? String(atomicMass) : "100");
      setElementInputs({ ...elementInputs, [elementSymbol]: defaultValue });
    }
  };

  const handleRemoveElement = (elementSymbol) => {
    if (fileElements.includes(elementSymbol) && !userToggledElements.includes(elementSymbol)) {
      setUserToggledElements([...userToggledElements, elementSymbol]);
    }

    setSelectedElements(selectedElements.filter((el) => el !== elementSymbol));
    const newInputs = { ...elementInputs };
    delete newInputs[elementSymbol];
    setElementInputs(newInputs);
  };

  const handlePrefixInputChange = (elementSymbol, value) => {
    const numericValue = value.replace(/[^0-9]/g, "");
    setElementInputs({ ...elementInputs, [elementSymbol]: numericValue });
  };

  return (
    <>
      <Dialog.Root open={open} onOpenChange={handleDialogOpenChange}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 bg-black bg-opacity-50 z-40" />
          <Dialog.Content
            className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white rounded-xl shadow-xl z-50 w-full max-w-lg max-h-[95vh] overflow-hidden flex flex-col"
            onInteractOutside={(e) => e.preventDefault()}
          >
            {/* Header */}
            <div className="flex justify-between items-center px-6 py-4 border-b border-gray-200">
              <div>
                {!targetFolder && (
                  <Dialog.Title className="text-xl font-semibold text-gray-900">
                    Upload Data
                  </Dialog.Title>
                )}
                {targetFolder && (
                  <Breadcrumb>
                    <BreadcrumbList>
                      <BreadcrumbItem>
                        <BreadcrumbLink asChild>
                          <button onClick={() => onOpenChange(false)}>Dashboard</button>
                        </BreadcrumbLink>
                      </BreadcrumbItem>
                      <BreadcrumbSeparator />
                      <BreadcrumbItem>
                        <BreadcrumbLink>{activeTabLabel}</BreadcrumbLink>
                      </BreadcrumbItem>
                      <BreadcrumbSeparator />
                      <BreadcrumbItem>
                        <BreadcrumbPage>{targetFolder}</BreadcrumbPage>
                      </BreadcrumbItem>
                    </BreadcrumbList>
                  </Breadcrumb>
                )}
              </div>
              <div className="flex items-center gap-2">
                {targetFolder && (
                  <FileText className="w-5 h-5 text-gray-400" />
                )}
                <Dialog.Close asChild>
                  <button className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-md transition-colors">
                    <X className="w-5 h-5" />
                  </button>
                </Dialog.Close>
              </div>
            </div>

            {/* Main Content */}
            <SimpleBar className="flex-1" style={{ maxHeight: "calc(90vh - 180px)" }}>
            <div className="p-6">
              <div className="flex flex-col gap-5">
                {/* 1. Upload Type - File/Folder/Zip (hidden when fileOnly mode) */}
                {!fileOnly && (
                  <div>
                    <Label.Root className="block text-sm font-medium text-gray-700 mb-3">
                      Upload Type
                    </Label.Root>
                    <RadioGroup.Root
                      value={uploadType}
                      onValueChange={handleUploadTypeChange}
                      className="flex gap-3"
                    >
                      <RadioGroup.Item
                        value="file"
                        className="flex-1 group flex items-center justify-center gap-2 px-4 py-2.5 border rounded-lg cursor-pointer transition-all data-[state=checked]:border-[#E83F24] data-[state=checked]:bg-[#E83F24]/5 data-[state=checked]:text-[#E83F24] hover:border-gray-400 data-[state=unchecked]:border-gray-300 text-gray-600"
                      >
                        <FileIcon className="w-5 h-5" />
                        <span className="text-sm font-medium">Files</span>
                      </RadioGroup.Item>
                      <RadioGroup.Item
                        value="folder"
                        className="flex-1 group flex items-center justify-center gap-2 px-4 py-2.5 border rounded-lg cursor-pointer transition-all data-[state=checked]:border-[#E83F24] data-[state=checked]:bg-[#E83F24]/5 data-[state=checked]:text-[#E83F24] hover:border-gray-400 data-[state=unchecked]:border-gray-300 text-gray-600"
                      >
                        <FolderOpen className="w-5 h-5" />
                        <span className="text-sm font-medium">Folder</span>
                      </RadioGroup.Item>
                      <RadioGroup.Item
                        value="zip"
                        className="flex-1 group flex items-center justify-center gap-2 px-4 py-2.5 border rounded-lg cursor-pointer transition-all data-[state=checked]:border-[#E83F24] data-[state=checked]:bg-[#E83F24]/5 data-[state=checked]:text-[#E83F24] hover:border-gray-400 data-[state=unchecked]:border-gray-300 text-gray-600"
                      >
                        <FolderArchive className="w-5 h-5" />
                        <span className="text-sm font-medium">Zip</span>
                      </RadioGroup.Item>
                    </RadioGroup.Root>
                  </div>
                )}

                {/* 2. Category Section - Only for file uploads */}
                {(uploadType === "file" || fileOnly) && (
                  <div>
                    <Label.Root className="block text-sm font-medium text-gray-700 mb-3">
                      Category
                    </Label.Root>
                    <RadioGroup.Root
                      value={fileCategory}
                      onValueChange={fileOnly ? setFileCategory : handleFileCategoryChange}
                      className="inline-flex items-center bg-gray-100 border gap-1 p-1 rounded-lg"
                    >
                      <RadioGroup.Item
                        value="raw"
                        className="flex-1 flex items-center justify-center px-6 py-1.5 rounded-md cursor-pointer transition-all text-sm font-medium data-[state=checked]:bg-[#E83F24] data-[state=checked]:text-white data-[state=checked]:shadow-sm data-[state=unchecked]:text-gray-900 data-[state=unchecked]:bg-gray-200"
                      >
                        Raw
                      </RadioGroup.Item>
                      <RadioGroup.Item
                        value="preprocessed"
                        className="flex-1 flex items-center justify-center px-6 py-1.5 rounded-md cursor-pointer transition-all text-sm font-medium data-[state=checked]:bg-[#E83F24] data-[state=checked]:text-white data-[state=checked]:shadow-sm data-[state=unchecked]:text-gray-900 data-[state=unchecked]:bg-gray-200"
                      >
                        Processed
                      </RadioGroup.Item>
                      {fileOnly && (
                        <RadioGroup.Item
                          value="analyze"
                          className="flex-1 flex items-center justify-center px-6 py-1.5 rounded-md cursor-pointer transition-all text-sm font-medium data-[state=checked]:bg-[#E83F24] data-[state=checked]:text-white data-[state=checked]:shadow-sm data-[state=unchecked]:text-gray-900 data-[state=unchecked]:bg-gray-200"
                        >
                          Analyze
                        </RadioGroup.Item>
                      )}
                    </RadioGroup.Root>
                  </div>
                )}

                {/* 3. Composition Section - Always visible */}
                <div className="border border-gray-200 rounded-lg overflow-hidden">
                  <div className="flex items-center justify-between px-4 py-3 bg-gray-50 border-b border-gray-200">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-gray-700">Composition</span>
                      {selectedElements.length > 0 && (
                        <span className="text-xs bg-[#E83F24] text-white px-2 py-0.5 rounded-full">
                          {selectedElements.length}
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsPeriodicTableOpen(true)}
                      disabled={uploadingFiles.length === 0}
                      className={`flex items-center gap-1.5 px-3 py-1.5 text-sm rounded-md transition-colors ${
                        uploadingFiles.length === 0
                          ? "bg-gray-300 text-white cursor-not-allowed"
                          : "bg-[#E83F24] text-white hover:bg-[#d63820]"
                      }`}
                    >
                      <Plus className="w-4 h-4" />
                      Add
                    </button>
                  </div>
                  {selectedElements.length > 0 && (
                    <div className="p-4">
                      <div className="flex flex-wrap gap-2">
                        {selectedElements.map((elementSymbol) => (
                          <div
                            key={elementSymbol}
                            className="relative flex items-center gap-2 pl-3 pr-2 py-2 bg-gray-100 border border-gray-200 rounded-lg"
                          >
                            <span className="w-[21px] text-sm font-semibold text-gray-800 text-center">{elementSymbol}</span>
                            <div className="flex items-center">
                              <input
                                type="text"
                                inputMode="numeric"
                                pattern="[0-9]*"
                                placeholder="0"
                                value={elementInputs[elementSymbol] || ""}
                                onChange={(e) => handlePrefixInputChange(elementSymbol, e.target.value)}
                                className="w-[60px] px-1.5 py-1 text-sm text-center border border-gray-300 rounded-l-md focus:outline-none focus:border-[#E83F24]"
                              />
                              <span className="w-[21px] px-1.5 py-1 text-sm text-center text-gray-500 bg-gray-200 border border-l-0 border-gray-300 rounded-r-md">
                                %
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleRemoveElement(elementSymbol)}
                              className="absolute -top-1.5 -right-1.5 w-[18px] h-[18px] flex items-center justify-center bg-[#E83F24] rounded-full text-white hover:bg-[#d63820] transition-colors shadow-sm"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* 4. Drag and Drop Upload Area */}
                <div
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  className={`relative border-2 border-dashed rounded-lg p-5 text-center transition-all cursor-pointer ${
                    isDragOver
                      ? "border-[#E83F24] bg-[#E83F24]/10"
                      : "border-gray-300 bg-gray-50 hover:border-[#E83F24]/50 hover:bg-[#E83F24]/5"
                  }`}
                >
                  <input
                    type="file"
                    onChange={handleFileSelect}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    accept={uploadType === "zip" ? ".zip" : undefined}
                    multiple={uploadType === "file"}
                    {...(uploadType === "folder" ? { webkitdirectory: "", directory: "" } : {})}
                  />
                  <div className="flex items-center justify-center gap-4">
                    <div className="w-12 h-12 bg-[#E83F24]/10 rounded-lg flex items-center justify-center flex-shrink-0">
                      {uploadType === "folder" ? (
                        <FolderOpen className="w-6 h-6 text-[#E83F24]" />
                      ) : uploadType === "zip" ? (
                        <FolderArchive className="w-6 h-6 text-[#E83F24]" />
                      ) : (
                        <UploadIcon className="w-6 h-6 text-[#E83F24]" />
                      )}
                    </div>
                    <div className="text-left">
                      <p className="text-sm text-gray-700">
                        <span className="text-[#E83F24] font-medium">
                          {uploadType === "folder" ? "Click to Select" : "Click to Upload"}
                        </span>
                        {" or drag and drop"}
                      </p>
                      <p className="text-sm text-gray-400 mt-0.5">
                        {uploadType === "zip"
                          ? "Supported: .zip | Max size: 25 MB"
                          : uploadType === "folder"
                          ? "Select a folder | Max size: 25 MB"
                          : "All file types supported | Max size: 25 MB"}
                      </p>
                    </div>
                  </div>
                </div>

                {/* 5. Uploaded Files List */}
                {uploadingFiles.length > 0 && (
                  <div className="border border-gray-200 rounded-lg overflow-hidden">
                    <div className="flex items-center justify-between px-4 py-3 bg-gray-50 border-b border-gray-200">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-gray-700">Selected Files</span>
                        <span className="text-xs bg-[#E83F24] text-white px-2 py-0.5 rounded-full">
                          {uploadingFiles.length}
                        </span>
                      </div>
                      <span className="text-xs text-gray-500">
                        {uploadingFiles.filter((f) => f.status === "uploading").length > 0
                          ? "Uploading..."
                          : "Completed"}
                      </span>
                    </div>
                    <SimpleBar style={{ maxHeight: "200px" }} className="p-4">
                      <div className="space-y-2">
                        {uploadingFiles.map((file) => (
                          <div
                            key={file.id}
                            className="flex items-center gap-3 bg-gray-50 rounded-lg p-2.5 border border-gray-200"
                          >
                            <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0">
                              {getFileIcon(file.name)}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-gray-800 truncate">{file.name}</p>
                              <div className="flex items-center gap-2 mt-0.5">
                                <span className="text-xs text-gray-500">{formatFileSize(file.size)}</span>
                                {file.status === "uploading" && (
                                  <>
                                    <div className="flex-1 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                                      <div
                                        className="bg-[#E83F24] h-full rounded-full transition-all"
                                        style={{ width: `${file.progress}%` }}
                                      />
                                    </div>
                                    <span className="text-xs text-gray-500">{Math.round(file.progress)}%</span>
                                  </>
                                )}
                                {file.status === "completed" && (
                                  <span className="text-xs text-green-600 font-medium">Done</span>
                                )}
                              </div>
                            </div>
                            <button
                              onClick={() => removeFile(file.id)}
                              className="p-1 text-gray-400 hover:text-gray-600 rounded"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </SimpleBar>
                  </div>
                )}
              </div>
            </div>
            </SimpleBar>

            {/* Footer */}
            <div className="flex justify-end gap-3 px-6 py-4 border-t border-gray-200 bg-gray-50">
              <Dialog.Close asChild>
                <Button variant="secondary" size="md">
                  Cancel
                </Button>
              </Dialog.Close>
              <Button
                variant="primary"
                size="md"
                onClick={handleUpload}
                disabled={uploadingFiles.length === 0}
              >
                Upload
              </Button>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      {/* Periodic Table Dialog */}
      <PeriodicTable
        isOpen={isPeriodicTableOpen}
        onOpenChange={setIsPeriodicTableOpen}
        selectedElements={selectedElements}
        fileElements={fileElements}
        userToggledElements={userToggledElements}
        onElementSelect={handleElementSelect}
        elementValues={elementInputs}
        onElementValueChange={handlePrefixInputChange}
        showTabs={false}
      />

      {/* Category Change Confirmation Dialog */}
      <ConfirmationDialog
        open={categoryChangeDialogOpen}
        onOpenChange={handleCategoryDialogOpenChange}
        onConfirm={confirmCategoryChange}
        title="Change Upload Type"
        description={`Changing the upload type will remove all currently selected files. Are you sure you want to change to "${
          pendingUploadType === "file" ? "Files" : pendingUploadType === "folder" ? "Folder" : "Zip"
        }" upload?`}
        confirmText="Change"
        cancelText="Cancel"
        variant="warning"
      />

      {/* Duplicate File Confirmation Dialog */}
      <ConfirmationDialog
        open={duplicateDialogOpen}
        onOpenChange={handleDuplicateDialogOpenChange}
        onConfirm={confirmDuplicateReplace}
        title="Duplicate File Detected"
        description={`The file${pendingFiles.duplicates.length > 1 ? "s" : ""} "${
          pendingFiles.duplicates.length > 2
            ? `${pendingFiles.duplicates.slice(0, 2).map((f) => f.name).join(", ")} and ${pendingFiles.duplicates.length - 2} more`
            : pendingFiles.duplicates.map((f) => f.name).join(", ")
        }" ${pendingFiles.duplicates.length > 1 ? "are" : "is"} already uploaded. Do you want to replace ${
          pendingFiles.duplicates.length > 1 ? "them" : "it"
        }?`}
        confirmText="Replace"
        cancelText="Skip"
        variant="warning"
      />

      {/* File Category Change Confirmation Dialog */}
      <ConfirmationDialog
        open={fileCategoryChangeDialogOpen}
        onOpenChange={handleFileCategoryDialogOpenChange}
        onConfirm={confirmFileCategoryChange}
        title="Change File Category"
        description={`Changing the file category will remove all currently selected files. Are you sure you want to change to "${
          pendingFileCategory === "raw" ? "Raw" : "Processed"
        }" category?`}
        confirmText="Change"
        cancelText="Cancel"
        variant="warning"
      />

      {/* Element Overlap Confirmation Dialog with Table */}
      <Dialog.Root open={elementOverlapDialogOpen} onOpenChange={handleElementOverlapDialogOpenChange}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 bg-black/60 z-[100]" />
          <Dialog.Content
            className="fixed left-[50%] top-[50%] z-[101] w-full max-w-lg translate-x-[-50%] translate-y-[-50%] bg-white rounded-xl shadow-2xl border border-gray-200 focus:outline-none overflow-hidden"
            onInteractOutside={(e) => e.preventDefault()}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
              <Dialog.Title className="text-lg font-semibold text-gray-900">
                Element Values Already Exist
              </Dialog.Title>
              <Dialog.Close asChild>
                <button className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-md transition-colors focus:outline-none">
                  <X className="w-5 h-5" />
                </button>
              </Dialog.Close>
            </div>

            <div className="px-6 py-5">
              <p className="text-sm text-gray-600 mb-4">
                The following elements have conflicting concentration values from different files. Do you want to replace them with the new values?
              </p>

              <SimpleBar style={{ maxHeight: "300px" }} className="border border-gray-200 rounded-lg">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 sticky top-0">
                    <tr>
                      <th className="px-3 py-3 text-left font-semibold text-gray-700 border-b border-gray-200">Element</th>
                      <th className="px-3 py-3 text-center font-semibold text-gray-700 border-b border-gray-200">Current</th>
                      <th className="px-3 py-3 text-center font-semibold text-gray-700 border-b border-gray-200">New</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pendingElementData.overlappingElements.map((symbol, index) => {
                      const fileInfo = pendingElementData.elementFileInfo?.[symbol] || {};
                      return (
                        <tr key={symbol} className={index % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                          <td className="px-3 py-3 font-medium text-gray-900">{symbol}</td>
                          <td className="px-3 py-2 text-center">
                            <div className="flex flex-col items-center gap-1">
                              <span className="inline-flex items-center px-2 py-0.5 rounded bg-gray-100 text-gray-700 font-medium">
                                {pendingElementData.oldInputs[symbol] || "0"}%
                              </span>
                              {fileInfo.oldFile && (
                                <span className="text-[10px] text-gray-500 truncate max-w-[120px]" title={fileInfo.oldFile}>
                                  {fileInfo.oldFile}
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="px-3 py-2 text-center">
                            <div className="flex flex-col items-center gap-1">
                              <span className="inline-flex items-center px-2 py-0.5 rounded bg-green-100 text-green-700 font-medium">
                                {pendingElementData.newInputs[symbol] || "0"}%
                              </span>
                              {fileInfo.newFile && (
                                <span className="text-[10px] text-gray-500 truncate max-w-[120px]" title={fileInfo.newFile}>
                                  {fileInfo.newFile}
                                </span>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </SimpleBar>
            </div>

            <div className="flex gap-3 justify-end px-6 py-4 bg-gray-50 border-t border-gray-200">
              <Button variant="secondary" onClick={() => handleElementOverlapDialogOpenChange(false)}>
                Keep Existing
              </Button>
              <Button variant="danger" onClick={confirmElementOverlap}>
                Replace All
              </Button>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      {/* Max Files Alert Dialog */}
      <Dialog.Root open={maxFilesAlertOpen} onOpenChange={setMaxFilesAlertOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 bg-black/60 z-[100]" />
          <Dialog.Content
            className="fixed left-[50%] top-[50%] z-[101] w-full max-w-md translate-x-[-50%] translate-y-[-50%] bg-white rounded-xl shadow-2xl border border-gray-200 focus:outline-none overflow-hidden"
            onInteractOutside={(e) => e.preventDefault()}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
              <Dialog.Title className="text-lg font-semibold text-gray-900">
                File Limit Exceeded
              </Dialog.Title>
              <Dialog.Close asChild>
                <button className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-md transition-colors focus:outline-none">
                  <X className="w-5 h-5" />
                </button>
              </Dialog.Close>
            </div>

            <div className="px-6 py-5">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                  <AlertCircle className="w-6 h-6 text-red-600" />
                </div>
                <div className="flex-1 pt-1">
                  <p className="text-sm text-gray-600 leading-relaxed">{maxFilesAlertMessage}</p>
                </div>
              </div>
            </div>

            <div className="flex justify-end px-6 py-4 bg-gray-50 border-t border-gray-200">
              <Button variant="primary" onClick={() => setMaxFilesAlertOpen(false)}>
                OK
              </Button>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
};

export default UploadDialog;
