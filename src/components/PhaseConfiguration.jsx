import React, { useState, useCallback, useRef, useEffect } from "react";
import * as Tabs from "@radix-ui/react-tabs";
import * as Label from "@radix-ui/react-label";
import { X } from "lucide-react";
import TabGroup from "./ui/TabGroup";

// Column fields for the atoms table
const ATOM_COLUMNS = ["elem", "x", "y", "z", "ui1", "ui2", "ui3", "occ"];

// Column fields for the position constraints table (excluding 'atom' which is read-only)
const POSITION_CONSTRAINT_COLUMNS = ["x", "y", "z", "occ"];

const getInitialTabData = () => ({
  lattice: {
    a: "3.55",
    b: "3.55",
    c: "3.55",
    alpha: "90.0",
    beta: "90.0",
    gamma: "90.0",
  },
  additional: {
    scaleFactor: "1.0",
    delta1: "3.55",
    delta2: "3.55",
    spediameter: "3.55",
    sratio: "3.55",
    rcut: "3.55",
    stepcut: "1.0",
  },
  atoms: [
    {
      elem: "Ni",
      x: "0.0",
      y: "0.0",
      z: "0.0",
      ui1: "0.005",
      ui2: "0.005",
      ui3: "0.005",
      occ: "1.0",
    },
    {
      elem: "Ni",
      x: "0.0",
      y: "0.0",
      z: "0.0",
      ui1: "0.005",
      ui2: "0.005",
      ui3: "0.005",
      occ: "1.0",
    },
    {
      elem: "Ni",
      x: "0.0",
      y: "0.0",
      z: "0.0",
      ui1: "0.005",
      ui2: "0.005",
      ui3: "0.005",
      occ: "1.0",
    },
  ],
  constraints: {
    lattice: { a: "", b: "", c: "", alpha: "", beta: "", gamma: "" },
    adp: { uiso: "", u11u22u33: "" },
    positions: [
      { x: "", y: "", z: "", occ: "" },
      { x: "", y: "", z: "", occ: "" },
      { x: "", y: "", z: "", occ: "" },
    ],
  },
});

const PhaseConfiguration = ({ fitId, insertedFiles = [], onFileRemove }) => {
  const [activeSection, setActiveSection] = useState("configuration");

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

  // Load persisted per-fit tabData if available
  useEffect(() => {
    if (!fitId) return;
    try {
      const raw = localStorage.getItem(`pdfgui:fit:${fitId}:phaseConfig`);
      if (raw) {
        setTabData(JSON.parse(raw));
      }
    } catch (e) {
      console.warn("Failed to load phase config for fit", fitId, e);
    }
  }, [fitId]);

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

  // Persist tabData per-fit
  useEffect(() => {
    if (!fitId) return;
    try {
      localStorage.setItem(
        `pdfgui:fit:${fitId}:phaseConfig`,
        JSON.stringify(tabData)
      );
    } catch (e) {
      console.warn("Failed to save phase config for fit", fitId, e);
    }
  }, [tabData, fitId]);

  // Multi-select state for Atomic Positions table
  const [selectedCells, setSelectedCells] = useState([]); // Array of {rowIndex, field}
  const [selectionAnchor, setSelectionAnchor] = useState(null); // For shift+click range
  const [isDragging, setIsDragging] = useState(false);
  const tableRef = useRef(null);

  // Multi-select state for Position Constraints table
  const [selectedConstraintCells, setSelectedConstraintCells] = useState([]);
  const [constraintSelectionAnchor, setConstraintSelectionAnchor] =
    useState(null);
  const [isConstraintDragging, setIsConstraintDragging] = useState(false);
  const constraintTableRef = useRef(null);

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
      onFileRemove(tabToClose, 'phase');
    }

    // Clean up tabData for closed tab
    setTabData((prev) => {
      const updated = { ...prev };
      delete updated[tabToClose];
      return updated;
    });
  };

  const updateTabData = (tab, section, field, value) => {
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

  const updateConstraintData = (tab, section, field, value) => {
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

  const updatePositionConstraint = (tab, posIndex, field, value) => {
    setTabData((prev) => ({
      ...prev,
      [tab]: {
        ...prev[tab],
        constraints: {
          ...prev[tab].constraints,
          positions: prev[tab].constraints.positions.map((pos, idx) =>
            idx === posIndex ? { ...pos, [field]: value } : pos
          ),
        },
      },
    }));
  };

  // Helper functions to check if a field is constrained
  const isLatticeFieldConstrained = (tab, field) => {
    return tabData[tab]?.constraints?.lattice?.[field] &&
           tabData[tab].constraints.lattice[field].trim() !== "";
  };

  const isAdditionalFieldConstrained = (tab, field) => {
    // Additional parameters don't have constraints in the current structure
    return false;
  };

  const isAtomFieldConstrained = (tab, rowIndex, field) => {
    // Check if the corresponding position constraint exists
    return tabData[tab]?.constraints?.positions?.[rowIndex]?.[field] &&
           tabData[tab].constraints.positions[rowIndex][field].trim() !== "";
  };

  // Check if a cell is selected
  const isCellSelected = useCallback(
    (rowIndex, field) => {
      return selectedCells.some(
        (cell) => cell.rowIndex === rowIndex && cell.field === field
      );
    },
    [selectedCells]
  );

  // Get cells in range between two cells
  const getCellsInRange = useCallback((start, end) => {
    const cells = [];
    const startRowIdx = Math.min(start.rowIndex, end.rowIndex);
    const endRowIdx = Math.max(start.rowIndex, end.rowIndex);
    const startColIdx = ATOM_COLUMNS.indexOf(start.field);
    const endColIdx = ATOM_COLUMNS.indexOf(end.field);
    const minColIdx = Math.min(startColIdx, endColIdx);
    const maxColIdx = Math.max(startColIdx, endColIdx);

    for (let row = startRowIdx; row <= endRowIdx; row++) {
      for (let col = minColIdx; col <= maxColIdx; col++) {
        cells.push({ rowIndex: row, field: ATOM_COLUMNS[col] });
      }
    }
    return cells;
  }, []);

  // Handle cell mouse down for selection
  const handleCellMouseDown = useCallback(
    (e, rowIndex, field) => {
      // Only handle if clicking on the cell itself, not the input
      if (e.target.tagName === "INPUT") return;

      e.preventDefault();
      const cellId = { rowIndex, field };

      if (e.ctrlKey || e.metaKey) {
        // Ctrl+Click: Toggle individual cell selection
        setSelectedCells((prev) => {
          const isSelected = prev.some(
            (c) => c.rowIndex === rowIndex && c.field === field
          );
          if (isSelected) {
            return prev.filter(
              (c) => !(c.rowIndex === rowIndex && c.field === field)
            );
          } else {
            return [...prev, cellId];
          }
        });
        setSelectionAnchor(cellId);
      } else if (e.shiftKey && selectionAnchor) {
        // Shift+Click: Select range from anchor to current cell
        const rangeCells = getCellsInRange(selectionAnchor, cellId);
        setSelectedCells(rangeCells);
      } else {
        // Regular click: Start new selection and enable dragging
        setSelectedCells([cellId]);
        setSelectionAnchor(cellId);
        setIsDragging(true);
      }
    },
    [selectionAnchor, getCellsInRange]
  );

  // Handle cell mouse enter for drag selection
  const handleCellMouseEnter = useCallback(
    (rowIndex, field) => {
      if (isDragging && selectionAnchor) {
        const rangeCells = getCellsInRange(selectionAnchor, {
          rowIndex,
          field,
        });
        setSelectedCells(rangeCells);
      }
    },
    [isDragging, selectionAnchor, getCellsInRange]
  );

  // Handle mouse up to stop dragging
  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  // Update all selected cells with a value
  const updateSelectedCells = useCallback(
    (value) => {
      if (selectedCells.length === 0) return;

      setTabData((prev) => {
        const newAtoms = [...prev[activeTab].atoms];
        selectedCells.forEach(({ rowIndex, field }) => {
          if (newAtoms[rowIndex]) {
            newAtoms[rowIndex] = { ...newAtoms[rowIndex], [field]: value };
          }
        });
        return {
          ...prev,
          [activeTab]: {
            ...prev[activeTab],
            atoms: newAtoms,
          },
        };
      });
    },
    [selectedCells, activeTab]
  );

  // Handle keyboard input when cells are selected (only when not in an input)
  const handleKeyDown = useCallback(
    (e) => {
      // Don't handle if focus is on an input - let the input handle it
      if (e.target.tagName === "INPUT") return;

      if (selectedCells.length === 0) return;

      if (e.key === "Escape") {
        setSelectedCells([]);
        setSelectionAnchor(null);
      } else if (e.key === "Delete" || e.key === "Backspace") {
        e.preventDefault();
        updateSelectedCells("");
      }
    },
    [selectedCells, updateSelectedCells]
  );

  // Clear selection when clicking outside
  const handleTableClick = useCallback((e) => {
    if (e.target === tableRef.current) {
      setSelectedCells([]);
      setSelectionAnchor(null);
    }
  }, []);

  // ============ Position Constraints Table Multi-Select Handlers ============

  // Check if a constraint cell is selected
  const isConstraintCellSelected = useCallback(
    (rowIndex, field) => {
      return selectedConstraintCells.some(
        (cell) => cell.rowIndex === rowIndex && cell.field === field
      );
    },
    [selectedConstraintCells]
  );

  // Get constraint cells in range between two cells
  const getConstraintCellsInRange = useCallback((start, end) => {
    const cells = [];
    const startRowIdx = Math.min(start.rowIndex, end.rowIndex);
    const endRowIdx = Math.max(start.rowIndex, end.rowIndex);
    const startColIdx = POSITION_CONSTRAINT_COLUMNS.indexOf(start.field);
    const endColIdx = POSITION_CONSTRAINT_COLUMNS.indexOf(end.field);
    const minColIdx = Math.min(startColIdx, endColIdx);
    const maxColIdx = Math.max(startColIdx, endColIdx);

    for (let row = startRowIdx; row <= endRowIdx; row++) {
      for (let col = minColIdx; col <= maxColIdx; col++) {
        cells.push({ rowIndex: row, field: POSITION_CONSTRAINT_COLUMNS[col] });
      }
    }
    return cells;
  }, []);

  // Handle constraint cell mouse down for selection
  const handleConstraintCellMouseDown = useCallback(
    (e, rowIndex, field) => {
      if (e.target.tagName === "INPUT") return;

      e.preventDefault();
      const cellId = { rowIndex, field };

      if (e.ctrlKey || e.metaKey) {
        setSelectedConstraintCells((prev) => {
          const isSelected = prev.some(
            (c) => c.rowIndex === rowIndex && c.field === field
          );
          if (isSelected) {
            return prev.filter(
              (c) => !(c.rowIndex === rowIndex && c.field === field)
            );
          } else {
            return [...prev, cellId];
          }
        });
        setConstraintSelectionAnchor(cellId);
      } else if (e.shiftKey && constraintSelectionAnchor) {
        const rangeCells = getConstraintCellsInRange(
          constraintSelectionAnchor,
          cellId
        );
        setSelectedConstraintCells(rangeCells);
      } else {
        setSelectedConstraintCells([cellId]);
        setConstraintSelectionAnchor(cellId);
        setIsConstraintDragging(true);
      }
    },
    [constraintSelectionAnchor, getConstraintCellsInRange]
  );

  // Handle constraint cell mouse enter for drag selection
  const handleConstraintCellMouseEnter = useCallback(
    (rowIndex, field) => {
      if (isConstraintDragging && constraintSelectionAnchor) {
        const rangeCells = getConstraintCellsInRange(
          constraintSelectionAnchor,
          { rowIndex, field }
        );
        setSelectedConstraintCells(rangeCells);
      }
    },
    [isConstraintDragging, constraintSelectionAnchor, getConstraintCellsInRange]
  );

  // Handle constraint mouse up to stop dragging
  const handleConstraintMouseUp = useCallback(() => {
    setIsConstraintDragging(false);
  }, []);

  // Update all selected constraint cells with a value
  const updateSelectedConstraintCells = useCallback(
    (value) => {
      if (selectedConstraintCells.length === 0) return;

      setTabData((prev) => {
        const newPositions = [...prev[activeTab].constraints.positions];
        selectedConstraintCells.forEach(({ rowIndex, field }) => {
          if (newPositions[rowIndex]) {
            newPositions[rowIndex] = {
              ...newPositions[rowIndex],
              [field]: value,
            };
          }
        });
        return {
          ...prev,
          [activeTab]: {
            ...prev[activeTab],
            constraints: {
              ...prev[activeTab].constraints,
              positions: newPositions,
            },
          },
        };
      });
    },
    [selectedConstraintCells, activeTab]
  );

  // Handle keyboard input for constraint cells
  const handleConstraintKeyDown = useCallback(
    (e) => {
      if (e.target.tagName === "INPUT") return;

      if (selectedConstraintCells.length === 0) return;

      if (e.key === "Escape") {
        setSelectedConstraintCells([]);
        setConstraintSelectionAnchor(null);
      } else if (e.key === "Delete" || e.key === "Backspace") {
        e.preventDefault();
        updateSelectedConstraintCells("");
      }
    },
    [selectedConstraintCells, updateSelectedConstraintCells]
  );

  // Clear constraint selection when clicking outside
  const handleConstraintTableClick = useCallback((e) => {
    if (e.target === constraintTableRef.current) {
      setSelectedConstraintCells([]);
      setConstraintSelectionAnchor(null);
    }
  }, []);

  return (
    <div className="bg-white rounded-lg p-6 shadow-sm border overflow-hidden">
      <TabGroup value={activeSection} onValueChange={setActiveSection}>
        <TabGroup.Tab value="configuration">Phase Configuration</TabGroup.Tab>
        <TabGroup.Tab value="constraints">Phase Constraints</TabGroup.Tab>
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
                d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 008 10.586V5L7 4z"
              />
            </svg>
            <p className="text-gray-500 text-base">
              No files added yet. Please add a phase file to get started.
            </p>
          </div>
        </div>
      )}

      {/* Phase Configuration Content */}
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
                <div className="space-y-6">
                  <div>
                    <h4 className="text-sm font-semibold text-gray-700 mb-3">
                      Lattice Parameters
                    </h4>
                  <div className="grid grid-cols-3 gap-4 mb-4">
                    <div>
                      <label className="block text-sm text-gray-600 mb-1">
                        a
                      </label>
                      <input
                        type="text"
                        value={tabData[tab].lattice.a}
                        onChange={(e) =>
                          updateTabData(tab, "lattice", "a", e.target.value)
                        }
                        disabled={isLatticeFieldConstrained(tab, "a")}
                        className={`w-full px-3 py-2 border border-gray-300 rounded text-sm ${
                          isLatticeFieldConstrained(tab, "a")
                            ? "bg-gray-100 cursor-not-allowed opacity-60"
                            : ""
                        }`}
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-gray-600 mb-1">
                        b
                      </label>
                      <input
                        type="text"
                        value={tabData[tab].lattice.b}
                        onChange={(e) =>
                          updateTabData(tab, "lattice", "b", e.target.value)
                        }
                        disabled={isLatticeFieldConstrained(tab, "b")}
                        className={`w-full px-3 py-2 border border-gray-300 rounded text-sm ${
                          isLatticeFieldConstrained(tab, "b")
                            ? "bg-gray-100 cursor-not-allowed opacity-60"
                            : ""
                        }`}
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-gray-600 mb-1">
                        c
                      </label>
                      <input
                        type="text"
                        value={tabData[tab].lattice.c}
                        onChange={(e) =>
                          updateTabData(tab, "lattice", "c", e.target.value)
                        }
                        disabled={isLatticeFieldConstrained(tab, "c")}
                        className={`w-full px-3 py-2 border border-gray-300 rounded text-sm ${
                          isLatticeFieldConstrained(tab, "c")
                            ? "bg-gray-100 cursor-not-allowed opacity-60"
                            : ""
                        }`}
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm text-gray-600 mb-1">
                        alpha
                      </label>
                      <input
                        type="text"
                        value={tabData[tab].lattice.alpha}
                        onChange={(e) =>
                          updateTabData(tab, "lattice", "alpha", e.target.value)
                        }
                        disabled={isLatticeFieldConstrained(tab, "alpha")}
                        className={`w-full px-3 py-2 border border-gray-300 rounded text-sm ${
                          isLatticeFieldConstrained(tab, "alpha")
                            ? "bg-gray-100 cursor-not-allowed opacity-60"
                            : ""
                        }`}
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-gray-600 mb-1">
                        beta
                      </label>
                      <input
                        type="text"
                        value={tabData[tab].lattice.beta}
                        onChange={(e) =>
                          updateTabData(tab, "lattice", "beta", e.target.value)
                        }
                        disabled={isLatticeFieldConstrained(tab, "beta")}
                        className={`w-full px-3 py-2 border border-gray-300 rounded text-sm ${
                          isLatticeFieldConstrained(tab, "beta")
                            ? "bg-gray-100 cursor-not-allowed opacity-60"
                            : ""
                        }`}
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-gray-600 mb-1">
                        gamma
                      </label>
                      <input
                        type="text"
                        value={tabData[tab].lattice.gamma}
                        onChange={(e) =>
                          updateTabData(tab, "lattice", "gamma", e.target.value)
                        }
                        disabled={isLatticeFieldConstrained(tab, "gamma")}
                        className={`w-full px-3 py-2 border border-gray-300 rounded text-sm ${
                          isLatticeFieldConstrained(tab, "gamma")
                            ? "bg-gray-100 cursor-not-allowed opacity-60"
                            : ""
                        }`}
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="text-sm font-semibold text-gray-700 mb-3">
                    Additional Parameters
                  </h4>
                  <div className="grid grid-cols-3 gap-4 mb-4">
                    <div>
                      <label className="block text-sm text-gray-600 mb-1">
                        Scale Factor
                      </label>
                      <input
                        type="text"
                        value={tabData[tab].additional.scaleFactor}
                        onChange={(e) =>
                          updateTabData(
                            tab,
                            "additional",
                            "scaleFactor",
                            e.target.value
                          )
                        }
                        className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-gray-600 mb-1">
                        delta1
                      </label>
                      <input
                        type="text"
                        value={tabData[tab].additional.delta1}
                        onChange={(e) =>
                          updateTabData(
                            tab,
                            "additional",
                            "delta1",
                            e.target.value
                          )
                        }
                        className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-gray-600 mb-1">
                        delta2
                      </label>
                      <input
                        type="text"
                        value={tabData[tab].additional.delta2}
                        onChange={(e) =>
                          updateTabData(
                            tab,
                            "additional",
                            "delta2",
                            e.target.value
                          )
                        }
                        className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-4 mb-4">
                    <div>
                      <label className="block text-sm text-gray-600 mb-1">
                        spediameter
                      </label>
                      <input
                        type="text"
                        value={tabData[tab].additional.spediameter}
                        onChange={(e) =>
                          updateTabData(
                            tab,
                            "additional",
                            "spediameter",
                            e.target.value
                          )
                        }
                        className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-gray-600 mb-1">
                        sratio
                      </label>
                      <input
                        type="text"
                        value={tabData[tab].additional.sratio}
                        onChange={(e) =>
                          updateTabData(
                            tab,
                            "additional",
                            "sratio",
                            e.target.value
                          )
                        }
                        className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-gray-600 mb-1">
                        rcut
                      </label>
                      <input
                        type="text"
                        value={tabData[tab].additional.rcut}
                        onChange={(e) =>
                          updateTabData(
                            tab,
                            "additional",
                            "rcut",
                            e.target.value
                          )
                        }
                        className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm text-gray-600 mb-1">
                        stepcut
                      </label>
                      <input
                        type="text"
                        value={tabData[tab].additional.stepcut}
                        onChange={(e) =>
                          updateTabData(
                            tab,
                            "additional",
                            "stepcut",
                            e.target.value
                          )
                        }
                        className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="text-sm font-semibold text-gray-700 mb-3">
                    Atomic Positions
                  </h4>
                  <p className="text-xs text-gray-500 mb-2">
                    Tip: Click+Drag to select range, Ctrl+Click to toggle,
                    Shift+Click for range selection
                  </p>
                  <div
                    className="overflow-x-auto"
                    ref={tableRef}
                    onMouseUp={handleMouseUp}
                    onMouseLeave={handleMouseUp}
                    onKeyDown={handleKeyDown}
                    onClick={handleTableClick}
                    tabIndex={0}
                  >
                    <table className="w-full border-collapse select-none">
                      <thead>
                        <tr className="bg-gray-50">
                          <th className="text-left px-3 py-2 font-semibold text-gray-600 text-xs border border-gray-200 whitespace-nowrap">
                            Elem
                          </th>
                          <th className="text-left px-3 py-2 font-semibold text-gray-600 text-xs border border-gray-200 whitespace-nowrap">
                            x
                          </th>
                          <th className="text-left px-3 py-2 font-semibold text-gray-600 text-xs border border-gray-200 whitespace-nowrap">
                            y
                          </th>
                          <th className="text-left px-3 py-2 font-semibold text-gray-600 text-xs border border-gray-200 whitespace-nowrap">
                            z
                          </th>
                          <th className="text-left px-3 py-2 font-semibold text-gray-600 text-xs border border-gray-200 whitespace-nowrap">
                            ui1
                          </th>
                          <th className="text-left px-3 py-2 font-semibold text-gray-600 text-xs border border-gray-200 whitespace-nowrap">
                            ui2
                          </th>
                          <th className="text-left px-3 py-2 font-semibold text-gray-600 text-xs border border-gray-200 whitespace-nowrap">
                            ui3
                          </th>
                          <th className="text-left px-3 py-2 font-semibold text-gray-600 text-xs border border-gray-200 whitespace-nowrap">
                            occ
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {tabData[tab].atoms.map((row, index) => (
                          <tr key={index}>
                            {ATOM_COLUMNS.map((field) => (
                              <td
                                key={field}
                                className={`px-3 py-2 border border-gray-200 cursor-pointer ${
                                  isCellSelected(index, field)
                                    ? "bg-[#E83F24]/10 ring-2 ring-[#E83F24] ring-inset"
                                    : ""
                                }`}
                                onMouseDown={(e) =>
                                  handleCellMouseDown(e, index, field)
                                }
                                onMouseEnter={() =>
                                  handleCellMouseEnter(index, field)
                                }
                              >
                                <input
                                  type="text"
                                  value={row[field]}
                                  disabled={isAtomFieldConstrained(tab, index, field)}
                                  onChange={(e) => {
                                    const newValue = e.target.value;
                                    const currentTab = tab;

                                    // Check if current cell is part of multi-selection
                                    const isCurrentSelected =
                                      selectedCells.some(
                                        (c) =>
                                          c.rowIndex === index &&
                                          c.field === field
                                      );

                                    if (
                                      isCurrentSelected &&
                                      selectedCells.length > 1
                                    ) {
                                      // Update all selected cells with the new value
                                      setTabData((prev) => {
                                        const newAtoms = prev[
                                          currentTab
                                        ].atoms.map((atom, rowIdx) => {
                                          const cellsInThisRow =
                                            selectedCells.filter(
                                              (c) => c.rowIndex === rowIdx
                                            );
                                          if (cellsInThisRow.length > 0) {
                                            const updatedAtom = { ...atom };
                                            cellsInThisRow.forEach((c) => {
                                              updatedAtom[c.field] = newValue;
                                            });
                                            return updatedAtom;
                                          }
                                          return atom;
                                        });
                                        return {
                                          ...prev,
                                          [currentTab]: {
                                            ...prev[currentTab],
                                            atoms: newAtoms,
                                          },
                                        };
                                      });
                                    } else {
                                      // Just update the current cell
                                      setTabData((prev) => ({
                                        ...prev,
                                        [currentTab]: {
                                          ...prev[currentTab],
                                          atoms: prev[currentTab].atoms.map(
                                            (atom, idx) =>
                                              idx === index
                                                ? { ...atom, [field]: newValue }
                                                : atom
                                          ),
                                        },
                                      }));
                                    }
                                  }}
                                  onBlur={(e) => {
                                    // Format number with one decimal on blur (skip for 'elem' field)
                                    if (field === "elem") return;
                                    const value = e.target.value;
                                    const num = parseFloat(value);
                                    if (!isNaN(num)) {
                                      const formatted = num.toFixed(1);
                                      const currentTab = tab;

                                      // Check if current cell is part of multi-selection
                                      const isCurrentSelected =
                                        selectedCells.some(
                                          (c) =>
                                            c.rowIndex === index &&
                                            c.field === field
                                        );

                                      if (
                                        isCurrentSelected &&
                                        selectedCells.length > 1
                                      ) {
                                        // Format all selected cells
                                        setTabData((prev) => {
                                          const newAtoms = prev[
                                            currentTab
                                          ].atoms.map((atom, rowIdx) => {
                                            const cellsInThisRow =
                                              selectedCells.filter(
                                                (c) =>
                                                  c.rowIndex === rowIdx &&
                                                  c.field !== "elem"
                                              );
                                            if (cellsInThisRow.length > 0) {
                                              const updatedAtom = { ...atom };
                                              cellsInThisRow.forEach((c) => {
                                                const cellNum = parseFloat(
                                                  updatedAtom[c.field]
                                                );
                                                if (!isNaN(cellNum)) {
                                                  updatedAtom[c.field] =
                                                    cellNum.toFixed(1);
                                                }
                                              });
                                              return updatedAtom;
                                            }
                                            return atom;
                                          });
                                          return {
                                            ...prev,
                                            [currentTab]: {
                                              ...prev[currentTab],
                                              atoms: newAtoms,
                                            },
                                          };
                                        });
                                      } else {
                                        // Just format the current cell
                                        setTabData((prev) => ({
                                          ...prev,
                                          [currentTab]: {
                                            ...prev[currentTab],
                                            atoms: prev[currentTab].atoms.map(
                                              (atom, idx) =>
                                                idx === index
                                                  ? {
                                                      ...atom,
                                                      [field]: formatted,
                                                    }
                                                  : atom
                                            ),
                                          },
                                        }));
                                      }
                                    }
                                  }}
                                  onClick={(e) => {
                                    // Select this cell when clicking on input
                                    if (e.ctrlKey || e.metaKey) {
                                      // Ctrl+Click: Toggle selection
                                      setSelectedCells((prev) => {
                                        const isSelected = prev.some(
                                          (c) =>
                                            c.rowIndex === index &&
                                            c.field === field
                                        );
                                        if (isSelected) {
                                          return prev.filter(
                                            (c) =>
                                              !(
                                                c.rowIndex === index &&
                                                c.field === field
                                              )
                                          );
                                        }
                                        return [
                                          ...prev,
                                          { rowIndex: index, field },
                                        ];
                                      });
                                      setSelectionAnchor({
                                        rowIndex: index,
                                        field,
                                      });
                                    } else if (e.shiftKey && selectionAnchor) {
                                      // Shift+Click: Range selection
                                      const rangeCells = getCellsInRange(
                                        selectionAnchor,
                                        { rowIndex: index, field }
                                      );
                                      setSelectedCells(rangeCells);
                                    }
                                    // Normal click without modifier - don't change selection, let user edit
                                  }}
                                  className={`w-full px-2 py-1 border rounded text-xs ${
                                    isCellSelected(index, field)
                                      ? "border-[#E83F24]/60 bg-[#E83F24]/5"
                                      : "border-gray-300"
                                  } ${
                                    isAtomFieldConstrained(tab, index, field)
                                      ? "bg-gray-100 cursor-not-allowed opacity-60"
                                      : ""
                                  }`}
                                />
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {selectedCells.length > 0 && (
                    <div className="mt-2 flex items-center gap-2">
                      <span className="text-xs text-gray-600">
                        {selectedCells.length} cell(s) selected
                      </span>
                      <input
                        type="text"
                        placeholder="Enter value for all selected"
                        className="px-2 py-1 border border-gray-300 rounded text-xs"
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            updateSelectedCells(e.target.value);
                            e.target.value = "";
                          }
                        }}
                      />
                      <button
                        onClick={() => {
                          setSelectedCells([]);
                          setSelectionAnchor(null);
                        }}
                        className="px-2 py-1 text-xs text-gray-600 hover:text-gray-800 border border-gray-300 rounded"
                      >
                        Clear Selection
                      </button>
                    </div>
                  )}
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

      {/* Phase Constraints Content */}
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
                      Lattice Constraints
                    </h4>
                  <div className="grid grid-cols-3 gap-4 mb-4">
                    <div>
                      <label className="block text-sm text-gray-600 mb-1">
                        a
                      </label>
                      <input
                        type="text"
                        value={tabData[tab].constraints.lattice.a}
                        onChange={(e) =>
                          updateConstraintData(
                            tab,
                            "lattice",
                            "a",
                            e.target.value
                          )
                        }
                        placeholder="e.g., @1"
                        className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-gray-600 mb-1">
                        b
                      </label>
                      <input
                        type="text"
                        value={tabData[tab].constraints.lattice.b}
                        onChange={(e) =>
                          updateConstraintData(
                            tab,
                            "lattice",
                            "b",
                            e.target.value
                          )
                        }
                        placeholder="e.g., =a"
                        className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-gray-600 mb-1">
                        c
                      </label>
                      <input
                        type="text"
                        value={tabData[tab].constraints.lattice.c}
                        onChange={(e) =>
                          updateConstraintData(
                            tab,
                            "lattice",
                            "c",
                            e.target.value
                          )
                        }
                        placeholder="e.g., =a"
                        className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm text-gray-600 mb-1">
                        alpha
                      </label>
                      <input
                        type="text"
                        value={tabData[tab].constraints.lattice.alpha}
                        onChange={(e) =>
                          updateConstraintData(
                            tab,
                            "lattice",
                            "alpha",
                            e.target.value
                          )
                        }
                        placeholder="e.g., fixed"
                        className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-gray-600 mb-1">
                        beta
                      </label>
                      <input
                        type="text"
                        value={tabData[tab].constraints.lattice.beta}
                        onChange={(e) =>
                          updateConstraintData(
                            tab,
                            "lattice",
                            "beta",
                            e.target.value
                          )
                        }
                        placeholder="e.g., fixed"
                        className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-gray-600 mb-1">
                        gamma
                      </label>
                      <input
                        type="text"
                        value={tabData[tab].constraints.lattice.gamma}
                        onChange={(e) =>
                          updateConstraintData(
                            tab,
                            "lattice",
                            "gamma",
                            e.target.value
                          )
                        }
                        placeholder="e.g., fixed"
                        className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="text-sm font-semibold text-gray-700 mb-3">
                    ADP Constraints
                  </h4>
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm text-gray-600 mb-1">
                        Uiso
                      </label>
                      <input
                        type="text"
                        value={tabData[tab].constraints.adp.uiso}
                        onChange={(e) =>
                          updateConstraintData(
                            tab,
                            "adp",
                            "uiso",
                            e.target.value
                          )
                        }
                        placeholder="e.g., @2"
                        className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-gray-600 mb-1">
                        U11 = U22 = U33
                      </label>
                      <input
                        type="text"
                        value={tabData[tab].constraints.adp.u11u22u33}
                        onChange={(e) =>
                          updateConstraintData(
                            tab,
                            "adp",
                            "u11u22u33",
                            e.target.value
                          )
                        }
                        placeholder="e.g., =Uiso"
                        className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="text-sm font-semibold text-gray-700 mb-3">
                    Position Constraints
                  </h4>
                  <p className="text-xs text-gray-500 mb-2">
                    Tip: Click+Drag to select range, Ctrl+Click to toggle,
                    Shift+Click for range selection
                  </p>
                  <div
                    className="overflow-x-auto"
                    ref={constraintTableRef}
                    onMouseUp={handleConstraintMouseUp}
                    onMouseLeave={handleConstraintMouseUp}
                    onKeyDown={handleConstraintKeyDown}
                    onClick={handleConstraintTableClick}
                    tabIndex={0}
                  >
                    <table className="w-full border-collapse select-none">
                      <thead>
                        <tr className="bg-gray-50">
                          <th className="text-left px-3 py-2 font-semibold text-gray-600 text-xs border border-gray-200 whitespace-nowrap">
                            Atom
                          </th>
                          <th className="text-left px-3 py-2 font-semibold text-gray-600 text-xs border border-gray-200 whitespace-nowrap">
                            x
                          </th>
                          <th className="text-left px-3 py-2 font-semibold text-gray-600 text-xs border border-gray-200 whitespace-nowrap">
                            y
                          </th>
                          <th className="text-left px-3 py-2 font-semibold text-gray-600 text-xs border border-gray-200 whitespace-nowrap">
                            z
                          </th>
                          <th className="text-left px-3 py-2 font-semibold text-gray-600 text-xs border border-gray-200 whitespace-nowrap">
                            occ
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {tabData[tab].atoms.map((row, index) => (
                          <tr key={index}>
                            <td className="px-3 py-2 border border-gray-200 text-sm">
                              {row.elem}
                            </td>
                            {POSITION_CONSTRAINT_COLUMNS.map((field) => (
                              <td
                                key={field}
                                className={`px-3 py-2 border border-gray-200 cursor-pointer ${
                                  isConstraintCellSelected(index, field)
                                    ? "bg-[#E83F24]/10 ring-2 ring-[#E83F24] ring-inset"
                                    : ""
                                }`}
                                onMouseDown={(e) =>
                                  handleConstraintCellMouseDown(e, index, field)
                                }
                                onMouseEnter={() =>
                                  handleConstraintCellMouseEnter(index, field)
                                }
                              >
                                <input
                                  type="text"
                                  value={
                                    tabData[tab].constraints.positions[index]?.[
                                      field
                                    ] || ""
                                  }
                                  onChange={(e) => {
                                    const newValue = e.target.value;
                                    const currentTab = tab;

                                    const isCurrentSelected =
                                      selectedConstraintCells.some(
                                        (c) =>
                                          c.rowIndex === index &&
                                          c.field === field
                                      );

                                    if (
                                      isCurrentSelected &&
                                      selectedConstraintCells.length > 1
                                    ) {
                                      setTabData((prev) => {
                                        const newPositions = prev[
                                          currentTab
                                        ].constraints.positions.map(
                                          (pos, rowIdx) => {
                                            const cellsInThisRow =
                                              selectedConstraintCells.filter(
                                                (c) => c.rowIndex === rowIdx
                                              );
                                            if (cellsInThisRow.length > 0) {
                                              const updatedPos = { ...pos };
                                              cellsInThisRow.forEach((c) => {
                                                updatedPos[c.field] = newValue;
                                              });
                                              return updatedPos;
                                            }
                                            return pos;
                                          }
                                        );
                                        return {
                                          ...prev,
                                          [currentTab]: {
                                            ...prev[currentTab],
                                            constraints: {
                                              ...prev[currentTab].constraints,
                                              positions: newPositions,
                                            },
                                          },
                                        };
                                      });
                                    } else {
                                      updatePositionConstraint(
                                        tab,
                                        index,
                                        field,
                                        newValue
                                      );
                                    }
                                  }}
                                  onClick={(e) => {
                                    if (e.ctrlKey || e.metaKey) {
                                      setSelectedConstraintCells((prev) => {
                                        const isSelected = prev.some(
                                          (c) =>
                                            c.rowIndex === index &&
                                            c.field === field
                                        );
                                        if (isSelected) {
                                          return prev.filter(
                                            (c) =>
                                              !(
                                                c.rowIndex === index &&
                                                c.field === field
                                              )
                                          );
                                        }
                                        return [
                                          ...prev,
                                          { rowIndex: index, field },
                                        ];
                                      });
                                      setConstraintSelectionAnchor({
                                        rowIndex: index,
                                        field,
                                      });
                                    } else if (
                                      e.shiftKey &&
                                      constraintSelectionAnchor
                                    ) {
                                      const rangeCells =
                                        getConstraintCellsInRange(
                                          constraintSelectionAnchor,
                                          { rowIndex: index, field }
                                        );
                                      setSelectedConstraintCells(rangeCells);
                                    }
                                  }}
                                  placeholder="e.g., @1"
                                  className={`w-full px-2 py-1 border rounded text-xs ${
                                    isConstraintCellSelected(index, field)
                                      ? "border-[#E83F24]/60 bg-[#E83F24]/5"
                                      : "border-gray-300"
                                  }`}
                                />
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {selectedConstraintCells.length > 0 && (
                    <div className="mt-2 flex items-center gap-2">
                      <span className="text-xs text-gray-600">
                        {selectedConstraintCells.length} cell(s) selected
                      </span>
                      <input
                        type="text"
                        placeholder="e.g., @1"
                        className="px-2 py-1 border border-gray-300 rounded text-xs"
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            updateSelectedConstraintCells(e.target.value);
                            e.target.value = "";
                          }
                        }}
                      />
                      <button
                        onClick={() => {
                          setSelectedConstraintCells([]);
                          setConstraintSelectionAnchor(null);
                        }}
                        className="px-2 py-1 text-xs text-gray-600 hover:text-gray-800 border border-gray-300 rounded"
                      >
                        Clear Selection
                      </button>
                    </div>
                  )}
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
                <div className="space-y-6">
                  {/* Phase Configuration Results */}
                  <div>
                    <h4 className="text-sm font-semibold text-gray-700 mb-3">
                      Lattice Parameters
                    </h4>
                  <div className="grid grid-cols-3 gap-4 mb-4">
                    <div>
                      <label className="block text-sm text-gray-600 mb-1">
                        a
                      </label>
                      <input
                        type="text"
                        value={tabData[tab]?.lattice.a || ""}
                        readOnly
                        className="w-full px-3 py-2 border border-gray-300 rounded text-sm bg-gray-50 cursor-not-allowed"
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-gray-600 mb-1">
                        b
                      </label>
                      <input
                        type="text"
                        value={tabData[tab]?.lattice.b || ""}
                        readOnly
                        className="w-full px-3 py-2 border border-gray-300 rounded text-sm bg-gray-50 cursor-not-allowed"
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-gray-600 mb-1">
                        c
                      </label>
                      <input
                        type="text"
                        value={tabData[tab]?.lattice.c || ""}
                        readOnly
                        className="w-full px-3 py-2 border border-gray-300 rounded text-sm bg-gray-50 cursor-not-allowed"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm text-gray-600 mb-1">
                        alpha
                      </label>
                      <input
                        type="text"
                        value={tabData[tab]?.lattice.alpha || ""}
                        readOnly
                        className="w-full px-3 py-2 border border-gray-300 rounded text-sm bg-gray-50 cursor-not-allowed"
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-gray-600 mb-1">
                        beta
                      </label>
                      <input
                        type="text"
                        value={tabData[tab]?.lattice.beta || ""}
                        readOnly
                        className="w-full px-3 py-2 border border-gray-300 rounded text-sm bg-gray-50 cursor-not-allowed"
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-gray-600 mb-1">
                        gamma
                      </label>
                      <input
                        type="text"
                        value={tabData[tab]?.lattice.gamma || ""}
                        readOnly
                        className="w-full px-3 py-2 border border-gray-300 rounded text-sm bg-gray-50 cursor-not-allowed"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="text-sm font-semibold text-gray-700 mb-3">
                    Additional Parameters
                  </h4>
                  <div className="grid grid-cols-3 gap-4 mb-4">
                    <div>
                      <label className="block text-sm text-gray-600 mb-1">
                        Scale Factor
                      </label>
                      <input
                        type="text"
                        value={tabData[tab]?.additional.scaleFactor || ""}
                        readOnly
                        className="w-full px-3 py-2 border border-gray-300 rounded text-sm bg-gray-50 cursor-not-allowed"
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-gray-600 mb-1">
                        delta1
                      </label>
                      <input
                        type="text"
                        value={tabData[tab]?.additional.delta1 || ""}
                        readOnly
                        className="w-full px-3 py-2 border border-gray-300 rounded text-sm bg-gray-50 cursor-not-allowed"
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-gray-600 mb-1">
                        delta2
                      </label>
                      <input
                        type="text"
                        value={tabData[tab]?.additional.delta2 || ""}
                        readOnly
                        className="w-full px-3 py-2 border border-gray-300 rounded text-sm bg-gray-50 cursor-not-allowed"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-4 mb-4">
                    <div>
                      <label className="block text-sm text-gray-600 mb-1">
                        spediameter
                      </label>
                      <input
                        type="text"
                        value={tabData[tab]?.additional.spediameter || ""}
                        readOnly
                        className="w-full px-3 py-2 border border-gray-300 rounded text-sm bg-gray-50 cursor-not-allowed"
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-gray-600 mb-1">
                        sratio
                      </label>
                      <input
                        type="text"
                        value={tabData[tab]?.additional.sratio || ""}
                        readOnly
                        className="w-full px-3 py-2 border border-gray-300 rounded text-sm bg-gray-50 cursor-not-allowed"
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-gray-600 mb-1">
                        rcut
                      </label>
                      <input
                        type="text"
                        value={tabData[tab]?.additional.rcut || ""}
                        readOnly
                        className="w-full px-3 py-2 border border-gray-300 rounded text-sm bg-gray-50 cursor-not-allowed"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm text-gray-600 mb-1">
                        stepcut
                      </label>
                      <input
                        type="text"
                        value={tabData[tab]?.additional.stepcut || ""}
                        readOnly
                        className="w-full px-3 py-2 border border-gray-300 rounded text-sm bg-gray-50 cursor-not-allowed"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="text-sm font-semibold text-gray-700 mb-3">
                    Atomic Positions
                  </h4>
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse">
                      <thead>
                        <tr className="bg-gray-50">
                          <th className="text-left px-3 py-2 font-semibold text-gray-600 text-xs border border-gray-200 whitespace-nowrap">
                            Elem
                          </th>
                          <th className="text-left px-3 py-2 font-semibold text-gray-600 text-xs border border-gray-200 whitespace-nowrap">
                            x
                          </th>
                          <th className="text-left px-3 py-2 font-semibold text-gray-600 text-xs border border-gray-200 whitespace-nowrap">
                            y
                          </th>
                          <th className="text-left px-3 py-2 font-semibold text-gray-600 text-xs border border-gray-200 whitespace-nowrap">
                            z
                          </th>
                          <th className="text-left px-3 py-2 font-semibold text-gray-600 text-xs border border-gray-200 whitespace-nowrap">
                            ui1
                          </th>
                          <th className="text-left px-3 py-2 font-semibold text-gray-600 text-xs border border-gray-200 whitespace-nowrap">
                            ui2
                          </th>
                          <th className="text-left px-3 py-2 font-semibold text-gray-600 text-xs border border-gray-200 whitespace-nowrap">
                            ui3
                          </th>
                          <th className="text-left px-3 py-2 font-semibold text-gray-600 text-xs border border-gray-200 whitespace-nowrap">
                            occ
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {tabData[tab]?.atoms.map((row, index) => (
                          <tr key={index}>
                            {ATOM_COLUMNS.map((field) => (
                              <td
                                key={field}
                                className="px-3 py-2 border border-gray-200"
                              >
                                <input
                                  type="text"
                                  value={row[field] || ""}
                                  readOnly
                                  className="w-full px-2 py-1 border border-gray-300 rounded text-xs bg-gray-50 cursor-not-allowed"
                                />
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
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
    </div>
  );
};

export default PhaseConfiguration;
