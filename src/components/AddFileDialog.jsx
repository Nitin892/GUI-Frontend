import React, { useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import * as Checkbox from "@radix-ui/react-checkbox";
import SimpleBar from "simplebar-react";
import "simplebar-react/dist/simplebar.min.css";
import Button from "./ui/Button";
import { useUpload } from "../context/UploadContext";
import { parseParaFile, isParaFile, paraDataToConfig } from "../utils/paraFileParser";
import {
  X,
  FileText,
  Check,
  FolderX,
} from "lucide-react";

const AddFileDialog = ({ open, onOpenChange, onFileSelect }) => {
  const { fileData } = useUpload();
  const [selectedFiles, setSelectedFiles] = useState([]);

  // Transform raw files from fileData.raw to a flat list for display
  const rawFiles = (fileData?.raw || []).flatMap((folder) => {
    const fileNames = folder.fileName ? folder.fileName.split(",").map(f => f.trim()) : [];
    return fileNames.map((name, index) => ({
      id: `raw-${folder.folderName}-${index}`,
      name: name,
      size: folder.size || "-",
      date: folder.date || "-",
      folderName: folder.folderName,
    }));
  });

  const handleClose = () => {
    setSelectedFiles([]);
    onOpenChange(false);
  };

  // Toggle file selection
  const toggleFileSelection = (file) => {
    setSelectedFiles((prev) => {
      const isSelected = prev.some((f) => f.id === file.id);
      if (isSelected) {
        return prev.filter((f) => f.id !== file.id);
      } else {
        return [...prev, file];
      }
    });
  };

  // Select/Deselect all files
  const toggleSelectAll = () => {
    if (selectedFiles.length === rawFiles.length) {
      setSelectedFiles([]);
    } else {
      setSelectedFiles([...rawFiles]);
    }
  };

  const handleAddFile = () => {
    if (selectedFiles.length > 0) {
      // Process each selected file
      const filesData = selectedFiles.map((file) => {
        const fileDataItem = {
          type: "uploaded",
          file: file,
        };

        // Check if uploaded file has content and is a PARA file
        if (file.content && isParaFile(file.content)) {
          const paraData = parseParaFile(file.content);
          const config = paraDataToConfig(paraData);
          fileDataItem.isParaFile = true;
          fileDataItem.paraData = paraData;
          fileDataItem.config = config;
        }

        return fileDataItem;
      });

      // Call onFileSelect with array of files
      onFileSelect(filesData);
    }
    handleClose();
  };

  const isAddDisabled = selectedFiles.length === 0;

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/50 z-40 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
        <Dialog.Content
          className="fixed left-[50%] top-[50%] z-50 w-full max-w-lg translate-x-[-50%] translate-y-[-50%] bg-white rounded-xl shadow-xl data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 focus:outline-none overflow-hidden flex flex-col max-h-[85vh]"
          onInteractOutside={(e) => e.preventDefault()}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
            <Dialog.Title className="text-lg font-semibold text-gray-900">
              Add File
            </Dialog.Title>
            <Dialog.Close asChild>
              <button
                onClick={handleClose}
                className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-md transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </Dialog.Close>
          </div>

          {/* Raw Files Content */}
          <div className="p-6">
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm text-gray-500">
                Select files from your Raw files
              </p>
              {rawFiles.length > 0 && (
                <button
                  onClick={toggleSelectAll}
                  className="text-sm text-[#E83F24] hover:text-[#c4321d] font-medium"
                >
                  {selectedFiles.length === rawFiles.length ? "Deselect All" : "Select All"}
                </button>
              )}
            </div>
            <div className="border border-gray-200 rounded-lg overflow-hidden">
              {rawFiles.length > 0 ? (
                <SimpleBar style={{ maxHeight: "280px" }}>
                  <div className="divide-y divide-gray-100">
                    {rawFiles.map((file) => {
                      const isSelected = selectedFiles.some((f) => f.id === file.id);
                      return (
                        <div
                          key={file.id}
                          onClick={() => toggleFileSelection(file)}
                          className={`flex items-center gap-3 px-4 py-3 cursor-pointer transition-colors ${
                            isSelected
                              ? "bg-[#E83F24]/5 border-l-2 border-l-[#E83F24]"
                              : "hover:bg-gray-50"
                          }`}
                        >
                          <Checkbox.Root
                            checked={isSelected}
                            onCheckedChange={() => toggleFileSelection(file)}
                            onClick={(e) => e.stopPropagation()}
                            className="w-5 h-5 rounded border-2 border-gray-300 flex items-center justify-center flex-shrink-0 transition-colors data-[state=checked]:bg-[#E83F24] data-[state=checked]:border-[#E83F24]"
                          >
                            <Checkbox.Indicator>
                              <Check className="w-3 h-3 text-white" />
                            </Checkbox.Indicator>
                          </Checkbox.Root>
                          <div
                            className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                              isSelected
                                ? "bg-[#E83F24]/10"
                                : "bg-gray-100"
                            }`}
                          >
                            <FileText
                              className={`w-4 h-4 ${
                                isSelected
                                  ? "text-[#E83F24]"
                                  : "text-gray-500"
                              }`}
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p
                              className={`text-sm font-medium truncate ${
                                isSelected
                                  ? "text-[#E83F24]"
                                  : "text-gray-800"
                              }`}
                            >
                              {file.name}
                            </p>
                            <p className="text-xs text-gray-400">
                              {file.size} - {file.date}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </SimpleBar>
              ) : (
                <div className="flex flex-col items-center justify-center py-12 px-6 text-center">
                  <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mb-3">
                    <FolderX className="w-6 h-6 text-gray-400" />
                  </div>
                  <p className="text-sm font-medium text-gray-600 mb-1">
                    No raw files available
                  </p>
                  <p className="text-xs text-gray-400">
                    Add raw files from your dashboard to see them here
                  </p>
                </div>
              )}
            </div>
            {selectedFiles.length > 0 && (
              <p className="text-sm text-gray-500 mt-3">
                {selectedFiles.length} file{selectedFiles.length > 1 ? "s" : ""} selected
              </p>
            )}
          </div>

          {/* Footer */}
          <div className="flex gap-3 justify-end px-6 py-4 border-t border-gray-200 bg-gray-50">
            <Button variant="secondary" onClick={handleClose}>
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={handleAddFile}
              disabled={isAddDisabled}
            >
              Add File
            </Button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};

export default AddFileDialog;
