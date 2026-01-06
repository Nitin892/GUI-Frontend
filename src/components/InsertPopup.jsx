import { useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import * as RadioGroup from "@radix-ui/react-radio-group";
import * as Select from "@radix-ui/react-select";
import * as Label from "@radix-ui/react-label";
import { X } from "lucide-react";

const InsertPopup = ({ onClose, onInsert }) => {
  const [insertType, setInsertType] = useState("phase"); // 'phase' or 'dataset'
  const [sourceType, setSourceType] = useState("uploaded"); // 'uploaded' or 'device'
  const [selectedFile, setSelectedFile] = useState("");
  const [deviceFile, setDeviceFile] = useState(null);

  // Mock uploaded files - replace with actual data
  const uploadedPhases = [
    "Ni.cif",
    "Ni_crystal.cif",
    "Structure.cif",
    "Phase_A.cif",
    "Phase_B.cif",
    "Phase_C.cif",
  ];

  const uploadedDatasets = [
    "Ni_XRD.gr",
    "Ni_PDF.gr",
    "Sample_01.gr",
    "Sample_02.gr",
    "Sample_03.gr",
    "Sample_04.gr",
  ];

  const handleInsert = () => {
    const insertData = {
      type: insertType,
      source: sourceType,
      file: sourceType === "uploaded" ? selectedFile : deviceFile,
    };
    onInsert(insertData);
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setDeviceFile(e.target.files[0]);
    }
  };

  const isInsertDisabled = () => {
    if (sourceType === "uploaded") {
      return !selectedFile;
    } else {
      return !deviceFile;
    }
  };

  return (
    <Dialog.Root open={true} onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black bg-opacity-50 z-50" />
        <Dialog.Content
          className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white rounded-lg shadow-xl w-full max-w-md p-6 z-50"
          onInteractOutside={(e) => e.preventDefault()}
        >
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <Dialog.Title className="text-xl font-semibold text-gray-800">
              Insert
            </Dialog.Title>
            <Dialog.Close asChild>
              <button
                onClick={onClose}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </Dialog.Close>
          </div>

          {/* Insert Type Select */}
          <div className="mb-6">
            <Label.Root className="block text-sm font-medium text-gray-700 mb-2">
              Insert Type
            </Label.Root>
            <Select.Root
              value={insertType}
              onValueChange={(value) => {
                setInsertType(value);
                setSelectedFile("");
              }}
            >
              <Select.Trigger className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none bg-white text-left flex items-center justify-between">
                <Select.Value />
                <Select.Icon>
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                </Select.Icon>
              </Select.Trigger>
              <Select.Portal>
                <Select.Content className="bg-white border border-gray-300 rounded-md shadow-lg z-50">
                  <Select.Viewport className="p-1">
                    <Select.Item
                      value="phase"
                      className="px-3 py-2 cursor-pointer hover:bg-[#E83F24]/5 rounded outline-none data-[highlighted]:bg-[#E83F24]/10"
                    >
                      <Select.ItemText>Insert Phase</Select.ItemText>
                    </Select.Item>
                    <Select.Item
                      value="dataset"
                      className="px-3 py-2 cursor-pointer hover:bg-[#E83F24]/5 rounded outline-none data-[highlighted]:bg-[#E83F24]/10"
                    >
                      <Select.ItemText>Insert Data Set</Select.ItemText>
                    </Select.Item>
                  </Select.Viewport>
                </Select.Content>
              </Select.Portal>
            </Select.Root>
          </div>

          {/* Source Type Radio Buttons */}
          <div className="mb-6">
            <Label.Root className="block text-sm font-medium text-gray-700 mb-3">
              Source
            </Label.Root>
            <RadioGroup.Root
              value={sourceType}
              onValueChange={(value) => {
                setSourceType(value);
                if (value === "uploaded") {
                  setDeviceFile(null);
                } else {
                  setSelectedFile("");
                }
              }}
              className="space-y-3"
            >
              <div className="flex items-center">
                <RadioGroup.Item
                  value="uploaded"
                  id="uploaded"
                  className="w-4 h-4 rounded-full border border-gray-300 focus:outline-none data-[state=checked]:bg-[#E83F24] data-[state=checked]:border-[#E83F24]"
                >
                  <RadioGroup.Indicator className="flex items-center justify-center w-full h-full relative after:content-[''] after:block after:w-2 after:h-2 after:rounded-full after:bg-white" />
                </RadioGroup.Item>
                <Label.Root
                  htmlFor="uploaded"
                  className="ml-2 text-sm text-gray-700 cursor-pointer"
                >
                  Insert from uploaded file
                </Label.Root>
              </div>
              <div className="flex items-center">
                <RadioGroup.Item
                  value="device"
                  id="device"
                  className="w-4 h-4 rounded-full border border-gray-300 focus:outline-none data-[state=checked]:bg-[#E83F24] data-[state=checked]:border-[#E83F24]"
                >
                  <RadioGroup.Indicator className="flex items-center justify-center w-full h-full relative after:content-[''] after:block after:w-2 after:h-2 after:rounded-full after:bg-white" />
                </RadioGroup.Item>
                <Label.Root
                  htmlFor="device"
                  className="ml-2 text-sm text-gray-700 cursor-pointer"
                >
                  Insert from device
                </Label.Root>
              </div>
            </RadioGroup.Root>
          </div>

          {/* File Selection */}
          <div className="mb-6">
            {sourceType === "uploaded" ? (
              <div>
                <Label.Root className="block text-sm font-medium text-gray-700 mb-2">
                  Select File
                </Label.Root>
                <Select.Root
                  value={selectedFile}
                  onValueChange={setSelectedFile}
                >
                  <Select.Trigger className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none bg-white text-left flex items-center justify-between">
                    <Select.Value placeholder="Select a file" />
                    <Select.Icon>
                      <svg
                        className="w-4 h-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M19 9l-7 7-7-7"
                        />
                      </svg>
                    </Select.Icon>
                  </Select.Trigger>
                  <Select.Portal>
                    <Select.Content className="bg-white border border-gray-300 rounded-md shadow-lg z-50 max-h-60 overflow-auto">
                      <Select.Viewport className="p-1">
                        {(insertType === "phase"
                          ? uploadedPhases
                          : uploadedDatasets
                        ).map((file) => (
                          <Select.Item
                            key={file}
                            value={file}
                            className="px-3 py-2 cursor-pointer hover:bg-[#E83F24]/5 rounded outline-none data-[highlighted]:bg-[#E83F24]/10"
                          >
                            <Select.ItemText>{file}</Select.ItemText>
                          </Select.Item>
                        ))}
                      </Select.Viewport>
                    </Select.Content>
                  </Select.Portal>
                </Select.Root>
              </div>
            ) : (
              <div>
                <Label.Root className="block text-sm font-medium text-gray-700 mb-2">
                  Browse File
                </Label.Root>
                <input
                  type="file"
                  onChange={handleFileChange}
                  accept={insertType === "phase" ? ".cif" : ".gr"}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm text-gray-600 file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-medium file:bg-[#E83F24]/5 file:text-[#E83F24] hover:file:bg-[#E83F24]/10 focus:outline-none"
                />
                {deviceFile && (
                  <p className="mt-2 text-sm text-gray-600">
                    Selected: {deviceFile.name}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2 text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleInsert}
              disabled={isInsertDisabled()}
              className={`px-4 py-2 rounded-md transition-colors ${
                isInsertDisabled()
                  ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                  : "bg-[#E83F24] text-white hover:bg-[#d63820]"
              }`}
            >
              Insert
            </button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};

export default InsertPopup;
