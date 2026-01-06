import React, { useState, useEffect } from "react";
import * as Tabs from "@radix-ui/react-tabs";
import * as RadioGroup from "@radix-ui/react-radio-group";
import * as Label from "@radix-ui/react-label";
import { X, BarChart3 } from "lucide-react";
import TabGroup from "./ui/TabGroup";
import PlotModal from "./PlotModal";
import Button from "./ui/Button";

const getInitialTabData = () => ({
  scattererType: "neutron",
  dataSampling: "data",
  dataRange: { from: "0.0", to: "50.0", spacing: "0.01" },
  fitRange: { from: "0.5", to: "40.0", spacing: "0.01" },
  scaleFactor: "1.0",
  qmax: "19.0",
  qdamp: "0.058",
  qbroad: "0.0",
  temperature: "0.0",
  doping: "0.0",
  constraints: {
    scaleFactor: "",
    qmax: "",
    qdamp: "",
    qbroad: "",
    temperature: "",
    doping: "",
    dataRange: { from: "", to: "" },
    fitRange: { from: "", to: "" },
  },
});

const DataSetConfiguration = ({ fitId, insertedFiles = [], onFileRemove }) => {
  const [activeSection, setActiveSection] = useState("configuration");
  const [plotModalOpen, setPlotModalOpen] = useState(false);
  const [selectedPlotFile, setSelectedPlotFile] = useState("");

  // Initialize tabs from inserted files only
  const [openTabs, setOpenTabs] = useState(() => {
    if (insertedFiles.length > 0) {
      return insertedFiles.map(item =>
        item.source === 'uploaded' ? item.file : item.file.name
      );
    }
    return [];
  });

  const [activeTab, setActiveTab] = useState(() => {
    if (insertedFiles.length > 0) {
      const fileName = insertedFiles[0].source === 'uploaded'
        ? insertedFiles[0].file
        : insertedFiles[0].file.name;
      return fileName;
    }
    return "";
  });

  // Store form data per tab to preserve values on tab switch
  const [tabData, setTabData] = useState(() => {
    try {
      if (fitId) {
        const raw = localStorage.getItem(`pdfgui:fit:${fitId}:datasetConfig`);
        if (raw) return JSON.parse(raw);
      }
    } catch (e) {
      console.warn("Failed to load dataset config for fit", fitId, e);
    }

    // Initialize with inserted files only
    const initialData = {};
    if (insertedFiles.length > 0) {
      insertedFiles.forEach(item => {
        const fileName = item.source === 'uploaded' ? item.file : item.file.name;
        initialData[fileName] = getInitialTabData();
      });
    }
    return initialData;
  });

  // Update tabs when insertedFiles change
  useEffect(() => {
    const newFileNames = insertedFiles.map(item =>
      item.source === 'uploaded' ? item.file : item.file.name
    );

    // Sync openTabs with insertedFiles
    setOpenTabs(newFileNames);

    // Update active tab if current one was removed
    setActiveTab(prev => {
      if (newFileNames.length === 0) return "";
      if (!newFileNames.includes(prev)) return newFileNames[0];
      return prev;
    });

    // Initialize tabData for new files
    setTabData(prev => {
      const updated = { ...prev };
      newFileNames.forEach(fileName => {
        if (!updated[fileName]) {
          updated[fileName] = getInitialTabData();
        }
      });
      return updated;
    });
  }, [insertedFiles]);

  const handleCloseTab = (e, tabToClose) => {
    e.stopPropagation();
    const newTabs = openTabs.filter((tab) => tab !== tabToClose);
    setOpenTabs(newTabs);
    if (activeTab === tabToClose && newTabs.length > 0) {
      setActiveTab(newTabs[0]);
    } else if (newTabs.length === 0) {
      setActiveTab("");
    }

    // Remove the file from fit content
    if (onFileRemove) {
      onFileRemove(tabToClose, 'dataset');
    }

    // Clean up tabData for closed tab
    setTabData((prev) => {
      const updated = { ...prev };
      delete updated[tabToClose];
      return updated;
    });
  };

  const updateTabData = (tab, field, value) => {
    setTabData((prev) => ({
      ...prev,
      [tab]: {
        ...prev[tab],
        [field]: value,
      },
    }));
  };

  const updateNestedTabData = (tab, section, field, value) => {
    setTabData((prev) => ({
      ...prev,
      [tab]: {
        ...prev[tab],
        [section]: {
          ...prev[tab][section],
          [field]: value,
        },
      },
    }));
  };

  const updateConstraintField = (tab, field, value) => {
    setTabData((prev) => ({
      ...prev,
      [tab]: {
        ...prev[tab],
        constraints: {
          ...prev[tab].constraints,
          [field]: value,
        },
      },
    }));
  };

  const updateNestedConstraint = (tab, section, field, value) => {
    setTabData((prev) => ({
      ...prev,
      [tab]: {
        ...prev[tab],
        constraints: {
          ...prev[tab].constraints,
          [section]: {
            ...prev[tab].constraints[section],
            [field]: value,
          },
        },
      },
    }));
  };

  // Helper functions to check if a field is constrained
  const isFieldConstrained = (tab, field) => {
    return tabData[tab]?.constraints?.[field] && tabData[tab].constraints[field].trim() !== "";
  };

  const isNestedFieldConstrained = (tab, section, field) => {
    return tabData[tab]?.constraints?.[section]?.[field] &&
           tabData[tab].constraints[section][field].trim() !== "";
  };

  const handleOpenPlotModal = (fileName) => {
    setSelectedPlotFile(fileName);
    setPlotModalOpen(true);
  };

  // Persist tabData per-fit
  useEffect(() => {
    if (!fitId) return;
    try {
      localStorage.setItem(
        `pdfgui:fit:${fitId}:datasetConfig`,
        JSON.stringify(tabData)
      );
    } catch (e) {
      console.warn("Failed to save dataset config for fit", fitId, e);
    }
  }, [tabData, fitId]);

  return (
    <div className="bg-white rounded-lg p-6 shadow-sm border overflow-hidden">
      <TabGroup value={activeSection} onValueChange={setActiveSection}>
        <TabGroup.Tab value="configuration">
          Data Set Configuration
        </TabGroup.Tab>
        <TabGroup.Tab value="constraints">Data Set Constraints</TabGroup.Tab>
        <TabGroup.Tab value="result">Result</TabGroup.Tab>
      </TabGroup>

      {/* Empty State */}
      {openTabs.length === 0 && (
        <div className="flex items-center justify-center py-20">
          <div className="text-center">
            <svg
              className="w-16 h-16 mx-auto mb-4 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
            <p className="text-gray-500 text-base">
              No files added yet. Please add a dataset file to get started.
            </p>
          </div>
        </div>
      )}

      {/* Data Set Configuration Content */}
      {openTabs.length > 0 && activeSection === "configuration" && (
        <Tabs.Root value={activeTab} onValueChange={setActiveTab}>
          <Tabs.List className="flex gap-2 border-b border-gray-200 mb-6">
            {openTabs.map((tab) => (
              <Tabs.Trigger
                key={tab}
                value={tab}
                className="group flex items-center gap-2 px-4 py-2 text-sm data-[state=active]:text-[#E83F24] data-[state=active]:border-b-2 data-[state=active]:border-[#E83F24] data-[state=active]:font-medium text-gray-600 hover:text-gray-900"
              >
                {tab}
                <button
                  onClick={(e) => handleCloseTab(e, tab)}
                  className="p-0.5 rounded hover:bg-gray-200 data-[state=active]:hover:bg-[#E83F24]/10"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </Tabs.Trigger>
            ))}
          </Tabs.List>

          {openTabs.map((tab) => (
            <Tabs.Content key={tab} value={tab}>
              {tabData[tab] ? (
              <div className="space-y-4">
                {/* Top Row: Scatterer Type + Data Sampling | Plot Button */}
                <div className="flex items-start justify-between gap-4">
                  {/* Left Side: Scatterer Type and Data Sampling */}
                  <div className="flex flex-col gap-6">
                    <div>
                      <Label.Root className="block text-sm font-medium text-gray-700 mb-2">
                        Scatterer Type
                      </Label.Root>
                      <RadioGroup.Root
                        value={tabData[tab].scattererType}
                        onValueChange={(value) =>
                          updateTabData(tab, "scattererType", value)
                        }
                        className="flex gap-4"
                      >
                        <div className="flex items-center">
                          <RadioGroup.Item
                            value="neutron"
                            id={`neutron-${tab}`}
                            className="w-4 h-4 rounded-full border border-gray-300 bg-white data-[state=checked]:bg-[#E83F24] data-[state=checked]:border-[#E83F24]"
                          >
                            <RadioGroup.Indicator className="flex items-center justify-center w-full h-full relative after:content-[''] after:block after:w-2 after:h-2 after:rounded-full after:bg-white" />
                          </RadioGroup.Item>
                          <Label.Root
                            htmlFor={`neutron-${tab}`}
                            className="ml-2 text-sm cursor-pointer"
                          >
                            Neutron
                          </Label.Root>
                        </div>
                        <div className="flex items-center">
                          <RadioGroup.Item
                            value="xray"
                            id={`xray-${tab}`}
                            className="w-4 h-4 rounded-full border border-gray-300 bg-white data-[state=checked]:bg-[#E83F24] data-[state=checked]:border-[#E83F24]"
                          >
                            <RadioGroup.Indicator className="flex items-center justify-center w-full h-full relative after:content-[''] after:block after:w-2 after:h-2 after:rounded-full after:bg-white" />
                          </RadioGroup.Item>
                          <Label.Root
                            htmlFor={`xray-${tab}`}
                            className="ml-2 text-sm cursor-pointer"
                          >
                            X-ray
                          </Label.Root>
                        </div>
                      </RadioGroup.Root>
                    </div>

                    <div>
                      <Label.Root className="block text-sm font-medium text-gray-700 mb-2">
                        Data Sampling
                      </Label.Root>
                      <RadioGroup.Root
                        value={tabData[tab].dataSampling}
                        onValueChange={(value) =>
                          updateTabData(tab, "dataSampling", value)
                        }
                        className="flex gap-4"
                      >
                        <div className="flex items-center">
                          <RadioGroup.Item
                            value="data"
                            id={`data-${tab}`}
                            className="w-4 h-4 rounded-full border border-gray-300 bg-white data-[state=checked]:bg-[#E83F24] data-[state=checked]:border-[#E83F24]"
                          >
                            <RadioGroup.Indicator className="flex items-center justify-center w-full h-full relative after:content-[''] after:block after:w-2 after:h-2 after:rounded-full after:bg-white" />
                          </RadioGroup.Item>
                          <Label.Root
                            htmlFor={`data-${tab}`}
                            className="ml-2 text-sm cursor-pointer"
                          >
                            Data
                          </Label.Root>
                        </div>
                        <div className="flex items-center">
                          <RadioGroup.Item
                            value="nyquist"
                            id={`nyquist-${tab}`}
                            className="w-4 h-4 rounded-full border border-gray-300 bg-white data-[state=checked]:bg-[#E83F24] data-[state=checked]:border-[#E83F24]"
                          >
                            <RadioGroup.Indicator className="flex items-center justify-center w-full h-full relative after:content-[''] after:block after:w-2 after:h-2 after:rounded-full after:bg-white" />
                          </RadioGroup.Item>
                          <Label.Root
                            htmlFor={`nyquist-${tab}`}
                            className="ml-2 text-sm cursor-pointer"
                          >
                            Nyquist
                          </Label.Root>
                        </div>
                        <div className="flex items-center">
                          <RadioGroup.Item
                            value="custom"
                            id={`custom-${tab}`}
                            className="w-4 h-4 rounded-full border border-gray-300 bg-white data-[state=checked]:bg-[#E83F24] data-[state=checked]:border-[#E83F24]"
                          >
                            <RadioGroup.Indicator className="flex items-center justify-center w-full h-full relative after:content-[''] after:block after:w-2 after:h-2 after:rounded-full after:bg-white" />
                          </RadioGroup.Item>
                          <Label.Root
                            htmlFor={`custom-${tab}`}
                            className="ml-2 text-sm cursor-pointer"
                          >
                            Custom
                          </Label.Root>
                        </div>
                      </RadioGroup.Root>
                    </div>
                  </div>

                  {/* Right Side: Plot Button */}
                  <div className="flex-shrink-0">
                    <Button
                      variant="outline"
                      icon={<BarChart3 className="w-5 h-5" />}
                      onClick={() => handleOpenPlotModal(tab)}
                    >
                      Plot PDF or Structure
                    </Button>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Data Range
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={tabData[tab].dataRange.from}
                        onChange={(e) =>
                          updateNestedTabData(
                            tab,
                            "dataRange",
                            "from",
                            e.target.value
                          )
                        }
                        disabled={isNestedFieldConstrained(tab, "dataRange", "from")}
                        className={`w-full px-3 py-2 border border-gray-300 rounded text-sm ${
                          isNestedFieldConstrained(tab, "dataRange", "from")
                            ? "bg-gray-100 cursor-not-allowed opacity-60"
                            : ""
                        }`}
                      />
                      <span className="text-sm text-gray-600">to</span>
                      <input
                        type="text"
                        value={tabData[tab].dataRange.to}
                        onChange={(e) =>
                          updateNestedTabData(
                            tab,
                            "dataRange",
                            "to",
                            e.target.value
                          )
                        }
                        disabled={isNestedFieldConstrained(tab, "dataRange", "to")}
                        className={`w-full px-3 py-2 border border-gray-300 rounded text-sm ${
                          isNestedFieldConstrained(tab, "dataRange", "to")
                            ? "bg-gray-100 cursor-not-allowed opacity-60"
                            : ""
                        }`}
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      spacing
                    </label>
                    <input
                      type="text"
                      value={tabData[tab].dataRange.spacing}
                      onChange={(e) =>
                        updateNestedTabData(
                          tab,
                          "dataRange",
                          "spacing",
                          e.target.value
                        )
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Fit Range
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={tabData[tab].fitRange.from}
                        onChange={(e) =>
                          updateNestedTabData(
                            tab,
                            "fitRange",
                            "from",
                            e.target.value
                          )
                        }
                        disabled={isNestedFieldConstrained(tab, "fitRange", "from")}
                        className={`w-full px-3 py-2 border border-gray-300 rounded text-sm ${
                          isNestedFieldConstrained(tab, "fitRange", "from")
                            ? "bg-gray-100 cursor-not-allowed opacity-60"
                            : ""
                        }`}
                      />
                      <span className="text-sm text-gray-600">to</span>
                      <input
                        type="text"
                        value={tabData[tab].fitRange.to}
                        onChange={(e) =>
                          updateNestedTabData(
                            tab,
                            "fitRange",
                            "to",
                            e.target.value
                          )
                        }
                        disabled={isNestedFieldConstrained(tab, "fitRange", "to")}
                        className={`w-full px-3 py-2 border border-gray-300 rounded text-sm ${
                          isNestedFieldConstrained(tab, "fitRange", "to")
                            ? "bg-gray-100 cursor-not-allowed opacity-60"
                            : ""
                        }`}
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      spacing
                    </label>
                    <input
                      type="text"
                      value={tabData[tab].fitRange.spacing}
                      onChange={(e) =>
                        updateNestedTabData(
                          tab,
                          "fitRange",
                          "spacing",
                          e.target.value
                        )
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Scale Factor
                    </label>
                    <input
                      type="text"
                      value={tabData[tab].scaleFactor}
                      onChange={(e) =>
                        updateTabData(tab, "scaleFactor", e.target.value)
                      }
                      disabled={isFieldConstrained(tab, "scaleFactor")}
                      className={`w-full px-3 py-2 border border-gray-300 rounded text-sm ${
                        isFieldConstrained(tab, "scaleFactor")
                          ? "bg-gray-100 cursor-not-allowed opacity-60"
                          : ""
                      }`}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Qmax
                    </label>
                    <input
                      type="text"
                      value={tabData[tab].qmax}
                      onChange={(e) =>
                        updateTabData(tab, "qmax", e.target.value)
                      }
                      disabled={isFieldConstrained(tab, "qmax")}
                      className={`w-full px-3 py-2 border border-gray-300 rounded text-sm ${
                        isFieldConstrained(tab, "qmax")
                          ? "bg-gray-100 cursor-not-allowed opacity-60"
                          : ""
                      }`}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Qdamp
                    </label>
                    <input
                      type="text"
                      value={tabData[tab].qdamp}
                      onChange={(e) =>
                        updateTabData(tab, "qdamp", e.target.value)
                      }
                      disabled={isFieldConstrained(tab, "qdamp")}
                      className={`w-full px-3 py-2 border border-gray-300 rounded text-sm ${
                        isFieldConstrained(tab, "qdamp")
                          ? "bg-gray-100 cursor-not-allowed opacity-60"
                          : ""
                      }`}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Qbroad
                    </label>
                    <input
                      type="text"
                      value={tabData[tab].qbroad}
                      onChange={(e) =>
                        updateTabData(tab, "qbroad", e.target.value)
                      }
                      disabled={isFieldConstrained(tab, "qbroad")}
                      className={`w-full px-3 py-2 border border-gray-300 rounded text-sm ${
                        isFieldConstrained(tab, "qbroad")
                          ? "bg-gray-100 cursor-not-allowed opacity-60"
                          : ""
                      }`}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Temperature
                    </label>
                    <input
                      type="text"
                      value={tabData[tab].temperature}
                      onChange={(e) =>
                        updateTabData(tab, "temperature", e.target.value)
                      }
                      disabled={isFieldConstrained(tab, "temperature")}
                      className={`w-full px-3 py-2 border border-gray-300 rounded text-sm ${
                        isFieldConstrained(tab, "temperature")
                          ? "bg-gray-100 cursor-not-allowed opacity-60"
                          : ""
                      }`}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Doping
                    </label>
                    <input
                      type="text"
                      value={tabData[tab].doping}
                      onChange={(e) =>
                        updateTabData(tab, "doping", e.target.value)
                      }
                      disabled={isFieldConstrained(tab, "doping")}
                      className={`w-full px-3 py-2 border border-gray-300 rounded text-sm ${
                        isFieldConstrained(tab, "doping")
                          ? "bg-gray-100 cursor-not-allowed opacity-60"
                          : ""
                      }`}
                    />
                  </div>
                </div>
              </div>
              ) : (
                <div className="flex items-center justify-center py-8">
                  <p className="text-gray-500">Loading configuration...</p>
                </div>
              )}
            </Tabs.Content>
          ))}
        </Tabs.Root>
      )}

      {/* Data Set Constraints Content */}
      {openTabs.length > 0 && activeSection === "constraints" && (
        <Tabs.Root value={activeTab} onValueChange={setActiveTab}>
          <Tabs.List className="flex gap-2 border-b border-gray-200 mb-6">
            {openTabs.map((tab) => (
              <Tabs.Trigger
                key={tab}
                value={tab}
                className="group flex items-center gap-2 px-4 py-2 text-sm data-[state=active]:text-[#E83F24] data-[state=active]:border-b-2 data-[state=active]:border-[#E83F24] data-[state=active]:font-medium text-gray-600 hover:text-gray-900"
              >
                {tab}
                <button
                  onClick={(e) => handleCloseTab(e, tab)}
                  className="p-0.5 rounded hover:bg-gray-200 data-[state=active]:hover:bg-[#E83F24]/10"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </Tabs.Trigger>
            ))}
          </Tabs.List>

          {openTabs.map((tab) => (
            <Tabs.Content key={tab} value={tab}>
              {tabData[tab] ? (
              <div className="space-y-6">
                <div>
                  <h4 className="text-sm font-semibold text-gray-700 mb-3">
                    Parameter Constraints
                  </h4>
                  <div className="grid grid-cols-3 gap-4 mb-4">
                    <div>
                      <label className="block text-sm text-gray-600 mb-1">
                        Scale Factor
                      </label>
                      <input
                        type="text"
                        value={tabData[tab].constraints.scaleFactor}
                        onChange={(e) =>
                          updateConstraintField(
                            tab,
                            "scaleFactor",
                            e.target.value
                          )
                        }
                        placeholder="e.g., @1"
                        className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-gray-600 mb-1">
                        Qmax
                      </label>
                      <input
                        type="text"
                        value={tabData[tab].constraints.qmax}
                        onChange={(e) =>
                          updateConstraintField(tab, "qmax", e.target.value)
                        }
                        placeholder="e.g., fixed"
                        className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-gray-600 mb-1">
                        Qdamp
                      </label>
                      <input
                        type="text"
                        value={tabData[tab].constraints.qdamp}
                        onChange={(e) =>
                          updateConstraintField(tab, "qdamp", e.target.value)
                        }
                        placeholder="e.g., @2"
                        className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm text-gray-600 mb-1">
                        Qbroad
                      </label>
                      <input
                        type="text"
                        value={tabData[tab].constraints.qbroad}
                        onChange={(e) =>
                          updateConstraintField(tab, "qbroad", e.target.value)
                        }
                        placeholder="e.g., @3"
                        className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-gray-600 mb-1">
                        Temperature
                      </label>
                      <input
                        type="text"
                        value={tabData[tab].constraints.temperature}
                        onChange={(e) =>
                          updateConstraintField(
                            tab,
                            "temperature",
                            e.target.value
                          )
                        }
                        placeholder="e.g., fixed"
                        className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-gray-600 mb-1">
                        Doping
                      </label>
                      <input
                        type="text"
                        value={tabData[tab].constraints.doping}
                        onChange={(e) =>
                          updateConstraintField(tab, "doping", e.target.value)
                        }
                        placeholder="e.g., fixed"
                        className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="text-sm font-semibold text-gray-700 mb-3">
                    Range Constraints
                  </h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm text-gray-600 mb-1">
                        Data Range
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={tabData[tab].constraints.dataRange.from}
                          onChange={(e) =>
                            updateNestedConstraint(
                              tab,
                              "dataRange",
                              "from",
                              e.target.value
                            )
                          }
                          placeholder="min"
                          className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
                        />
                        <span className="text-sm text-gray-600">to</span>
                        <input
                          type="text"
                          value={tabData[tab].constraints.dataRange.to}
                          onChange={(e) =>
                            updateNestedConstraint(
                              tab,
                              "dataRange",
                              "to",
                              e.target.value
                            )
                          }
                          placeholder="max"
                          className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm text-gray-600 mb-1">
                        Fit Range
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={tabData[tab].constraints.fitRange.from}
                          onChange={(e) =>
                            updateNestedConstraint(
                              tab,
                              "fitRange",
                              "from",
                              e.target.value
                            )
                          }
                          placeholder="min"
                          className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
                        />
                        <span className="text-sm text-gray-600">to</span>
                        <input
                          type="text"
                          value={tabData[tab].constraints.fitRange.to}
                          onChange={(e) =>
                            updateNestedConstraint(
                              tab,
                              "fitRange",
                              "to",
                              e.target.value
                            )
                          }
                          placeholder="max"
                          className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              ) : (
                <div className="flex items-center justify-center py-8">
                  <p className="text-gray-500">Loading configuration...</p>
                </div>
              )}
            </Tabs.Content>
          ))}
        </Tabs.Root>
      )}

      {/* Result Section - Readonly View */}
      {openTabs.length > 0 && activeSection === "result" && (
        <Tabs.Root value={activeTab} onValueChange={setActiveTab}>
          <Tabs.List className="flex gap-2 border-b border-gray-200 mb-6">
            {openTabs.map((tab) => (
              <Tabs.Trigger
                key={tab}
                value={tab}
                className="group flex items-center gap-2 px-4 py-2 text-sm data-[state=active]:text-[#E83F24] data-[state=active]:border-b-2 data-[state=active]:border-[#E83F24] data-[state=active]:font-medium text-gray-600 hover:text-gray-900"
              >
                {tab}
                <button
                  onClick={(e) => handleCloseTab(e, tab)}
                  className="p-0.5 rounded hover:bg-gray-200 data-[state=active]:hover:bg-[#E83F24]/10"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </Tabs.Trigger>
            ))}
          </Tabs.List>

          {openTabs.map((tab) => (
            <Tabs.Content key={tab} value={tab}>
              {tabData[tab] ? (
                <div className="space-y-4">
                  <div>
                    <Label.Root className="block text-sm font-medium text-gray-700 mb-2">
                      Scatterer Type
                    </Label.Root>
                    <RadioGroup.Root
                      value={tabData[tab]?.scattererType || "neutron"}
                      disabled
                      className="flex gap-4"
                    >
                      <div className="flex items-center opacity-60">
                        <RadioGroup.Item
                          value="neutron"
                          id={`neutron-result-${tab}`}
                          className="w-4 h-4 rounded-full border border-gray-300 bg-gray-50 data-[state=checked]:bg-[#E83F24] data-[state=checked]:border-[#E83F24] cursor-not-allowed"
                        >
                          <RadioGroup.Indicator className="flex items-center justify-center w-full h-full relative after:content-[''] after:block after:w-2 after:h-2 after:rounded-full after:bg-white" />
                        </RadioGroup.Item>
                        <Label.Root
                          htmlFor={`neutron-result-${tab}`}
                          className="ml-2 text-sm cursor-not-allowed"
                        >
                          Neutron
                        </Label.Root>
                      </div>
                      <div className="flex items-center opacity-60">
                        <RadioGroup.Item
                          value="xray"
                          id={`xray-result-${tab}`}
                          className="w-4 h-4 rounded-full border border-gray-300 bg-gray-50 data-[state=checked]:bg-[#E83F24] data-[state=checked]:border-[#E83F24] cursor-not-allowed"
                        >
                          <RadioGroup.Indicator className="flex items-center justify-center w-full h-full relative after:content-[''] after:block after:w-2 after:h-2 after:rounded-full after:bg-white" />
                        </RadioGroup.Item>
                        <Label.Root
                          htmlFor={`xray-result-${tab}`}
                          className="ml-2 text-sm cursor-not-allowed"
                        >
                          X-ray
                        </Label.Root>
                      </div>
                    </RadioGroup.Root>
                  </div>

                  <div>
                    <Label.Root className="block text-sm font-medium text-gray-700 mb-2">
                      Data Sampling
                    </Label.Root>
                    <RadioGroup.Root
                      value={tabData[tab]?.dataSampling || "data"}
                      disabled
                      className="flex gap-4"
                    >
                      <div className="flex items-center opacity-60">
                        <RadioGroup.Item
                          value="data"
                          id={`data-result-${tab}`}
                          className="w-4 h-4 rounded-full border border-gray-300 bg-gray-50 data-[state=checked]:bg-[#E83F24] data-[state=checked]:border-[#E83F24] cursor-not-allowed"
                        >
                          <RadioGroup.Indicator className="flex items-center justify-center w-full h-full relative after:content-[''] after:block after:w-2 after:h-2 after:rounded-full after:bg-white" />
                        </RadioGroup.Item>
                        <Label.Root
                          htmlFor={`data-result-${tab}`}
                          className="ml-2 text-sm cursor-not-allowed"
                        >
                          Data
                        </Label.Root>
                      </div>
                      <div className="flex items-center opacity-60">
                        <RadioGroup.Item
                          value="nyquist"
                          id={`nyquist-result-${tab}`}
                          className="w-4 h-4 rounded-full border border-gray-300 bg-gray-50 data-[state=checked]:bg-[#E83F24] data-[state=checked]:border-[#E83F24] cursor-not-allowed"
                        >
                          <RadioGroup.Indicator className="flex items-center justify-center w-full h-full relative after:content-[''] after:block after:w-2 after:h-2 after:rounded-full after:bg-white" />
                        </RadioGroup.Item>
                        <Label.Root
                          htmlFor={`nyquist-result-${tab}`}
                          className="ml-2 text-sm cursor-not-allowed"
                        >
                          Nyquist
                        </Label.Root>
                      </div>
                      <div className="flex items-center opacity-60">
                        <RadioGroup.Item
                          value="custom"
                          id={`custom-result-${tab}`}
                          className="w-4 h-4 rounded-full border border-gray-300 bg-gray-50 data-[state=checked]:bg-[#E83F24] data-[state=checked]:border-[#E83F24] cursor-not-allowed"
                        >
                          <RadioGroup.Indicator className="flex items-center justify-center w-full h-full relative after:content-[''] after:block after:w-2 after:h-2 after:rounded-full after:bg-white" />
                        </RadioGroup.Item>
                        <Label.Root
                          htmlFor={`custom-result-${tab}`}
                          className="ml-2 text-sm cursor-not-allowed"
                        >
                          Custom
                        </Label.Root>
                      </div>
                    </RadioGroup.Root>
                  </div>

                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Data Range
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={tabData[tab]?.dataRange.from || ""}
                          readOnly
                          className="w-full px-3 py-2 border border-gray-300 rounded text-sm bg-gray-50 cursor-not-allowed"
                        />
                        <span className="text-sm text-gray-600">to</span>
                        <input
                          type="text"
                          value={tabData[tab]?.dataRange.to || ""}
                          readOnly
                          className="w-full px-3 py-2 border border-gray-300 rounded text-sm bg-gray-50 cursor-not-allowed"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        spacing
                      </label>
                      <input
                        type="text"
                        value={tabData[tab]?.dataRange.spacing || ""}
                        readOnly
                        className="w-full px-3 py-2 border border-gray-300 rounded text-sm bg-gray-50 cursor-not-allowed"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Fit Range
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={tabData[tab]?.fitRange.from || ""}
                          readOnly
                          className="w-full px-3 py-2 border border-gray-300 rounded text-sm bg-gray-50 cursor-not-allowed"
                        />
                        <span className="text-sm text-gray-600">to</span>
                        <input
                          type="text"
                          value={tabData[tab]?.fitRange.to || ""}
                          readOnly
                          className="w-full px-3 py-2 border border-gray-300 rounded text-sm bg-gray-50 cursor-not-allowed"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        spacing
                      </label>
                      <input
                        type="text"
                        value={tabData[tab]?.fitRange.spacing || ""}
                        readOnly
                        className="w-full px-3 py-2 border border-gray-300 rounded text-sm bg-gray-50 cursor-not-allowed"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Scale Factor
                      </label>
                      <input
                        type="text"
                        value={tabData[tab]?.scaleFactor || ""}
                        readOnly
                        className="w-full px-3 py-2 border border-gray-300 rounded text-sm bg-gray-50 cursor-not-allowed"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Qmax
                      </label>
                      <input
                        type="text"
                        value={tabData[tab]?.qmax || ""}
                        readOnly
                        className="w-full px-3 py-2 border border-gray-300 rounded text-sm bg-gray-50 cursor-not-allowed"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Qdamp
                      </label>
                      <input
                        type="text"
                        value={tabData[tab]?.qdamp || ""}
                        readOnly
                        className="w-full px-3 py-2 border border-gray-300 rounded text-sm bg-gray-50 cursor-not-allowed"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Qbroad
                      </label>
                      <input
                        type="text"
                        value={tabData[tab]?.qbroad || ""}
                        readOnly
                        className="w-full px-3 py-2 border border-gray-300 rounded text-sm bg-gray-50 cursor-not-allowed"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Temperature
                      </label>
                      <input
                        type="text"
                        value={tabData[tab]?.temperature || ""}
                        readOnly
                        className="w-full px-3 py-2 border border-gray-300 rounded text-sm bg-gray-50 cursor-not-allowed"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Doping
                      </label>
                      <input
                        type="text"
                        value={tabData[tab]?.doping || ""}
                        readOnly
                        className="w-full px-3 py-2 border border-gray-300 rounded text-sm bg-gray-50 cursor-not-allowed"
                      />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-center py-8">
                  <p className="text-gray-500">Loading configuration...</p>
                </div>
              )}
            </Tabs.Content>
          ))}
        </Tabs.Root>
      )}

      {/* Plot Modal */}
      <PlotModal
        isOpen={plotModalOpen}
        onClose={() => setPlotModalOpen(false)}
        fileName={selectedPlotFile}
      />
    </div>
  );
};

export default DataSetConfiguration;
