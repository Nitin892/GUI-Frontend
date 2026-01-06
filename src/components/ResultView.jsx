import React, { useState, useEffect } from "react";
import * as Tabs from "@radix-ui/react-tabs";
import { X } from "lucide-react";
import TabGroup from "./ui/TabGroup";

// Column fields for the atoms table
const ATOM_COLUMNS = ["elem", "x", "y", "z", "ui1", "ui2", "ui3", "occ"];

// Column fields for the position constraints table
const POSITION_CONSTRAINT_COLUMNS = ["x", "y", "z", "occ"];

const ResultView = ({ fitId }) => {
  const [activeSection, setActiveSection] = useState("configuration");
  const [openTabs, setOpenTabs] = useState([
    "Ni.cif",
    "Ni_crystal.cif",
    "Structure.cif",
  ]);
  const [activeTab, setActiveTab] = useState("Ni.cif");
  const [tabData, setTabData] = useState({});

  // Load phase config data from localStorage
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

  const handleCloseTab = (e, tabToClose) => {
    e.stopPropagation();
    const newTabs = openTabs.filter((tab) => tab !== tabToClose);
    setOpenTabs(newTabs);
    if (activeTab === tabToClose && newTabs.length > 0) {
      setActiveTab(newTabs[0]);
    }
  };

  return (
    <div className="bg-white rounded-lg p-6 shadow-sm overflow-hidden">
      <TabGroup value={activeSection} onValueChange={setActiveSection}>
        <TabGroup.Tab value="configuration">Phase Configuration</TabGroup.Tab>
        <TabGroup.Tab value="constraints">Phase Constraints</TabGroup.Tab>
      </TabGroup>

      {/* Phase Configuration Content */}
      {activeSection === "configuration" && (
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
                          value={tabData[tab].lattice.b}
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
                          value={tabData[tab].lattice.c}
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
                          value={tabData[tab].lattice.alpha}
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
                          value={tabData[tab].lattice.beta}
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
                          value={tabData[tab].lattice.gamma}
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
                          value={tabData[tab].additional.scaleFactor}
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
                          value={tabData[tab].additional.delta1}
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
                          value={tabData[tab].additional.delta2}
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
                          value={tabData[tab].additional.spediameter}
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
                          value={tabData[tab].additional.sratio}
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
                          value={tabData[tab].additional.rcut}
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
                          value={tabData[tab].additional.stepcut}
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
                          {tabData[tab].atoms.map((row, index) => (
                            <tr key={index}>
                              {ATOM_COLUMNS.map((field) => (
                                <td
                                  key={field}
                                  className="px-3 py-2 border border-gray-200"
                                >
                                  <input
                                    type="text"
                                    value={row[field]}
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
                <div className="text-center text-gray-500 py-8">
                  No data available for this tab
                </div>
              )}
            </Tabs.Content>
          ))}
        </Tabs.Root>
      )}

      {/* Phase Constraints Content */}
      {activeSection === "constraints" && (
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
                          readOnly
                          placeholder="e.g., @1"
                          className="w-full px-3 py-2 border border-gray-300 rounded text-sm bg-gray-50 cursor-not-allowed"
                        />
                      </div>
                      <div>
                        <label className="block text-sm text-gray-600 mb-1">
                          b
                        </label>
                        <input
                          type="text"
                          value={tabData[tab].constraints.lattice.b}
                          readOnly
                          placeholder="e.g., =a"
                          className="w-full px-3 py-2 border border-gray-300 rounded text-sm bg-gray-50 cursor-not-allowed"
                        />
                      </div>
                      <div>
                        <label className="block text-sm text-gray-600 mb-1">
                          c
                        </label>
                        <input
                          type="text"
                          value={tabData[tab].constraints.lattice.c}
                          readOnly
                          placeholder="e.g., =a"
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
                          value={tabData[tab].constraints.lattice.alpha}
                          readOnly
                          placeholder="e.g., fixed"
                          className="w-full px-3 py-2 border border-gray-300 rounded text-sm bg-gray-50 cursor-not-allowed"
                        />
                      </div>
                      <div>
                        <label className="block text-sm text-gray-600 mb-1">
                          beta
                        </label>
                        <input
                          type="text"
                          value={tabData[tab].constraints.lattice.beta}
                          readOnly
                          placeholder="e.g., fixed"
                          className="w-full px-3 py-2 border border-gray-300 rounded text-sm bg-gray-50 cursor-not-allowed"
                        />
                      </div>
                      <div>
                        <label className="block text-sm text-gray-600 mb-1">
                          gamma
                        </label>
                        <input
                          type="text"
                          value={tabData[tab].constraints.lattice.gamma}
                          readOnly
                          placeholder="e.g., fixed"
                          className="w-full px-3 py-2 border border-gray-300 rounded text-sm bg-gray-50 cursor-not-allowed"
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
                          readOnly
                          placeholder="e.g., @2"
                          className="w-full px-3 py-2 border border-gray-300 rounded text-sm bg-gray-50 cursor-not-allowed"
                        />
                      </div>
                      <div>
                        <label className="block text-sm text-gray-600 mb-1">
                          U11 = U22 = U33
                        </label>
                        <input
                          type="text"
                          value={tabData[tab].constraints.adp.u11u22u33}
                          readOnly
                          placeholder="e.g., =Uiso"
                          className="w-full px-3 py-2 border border-gray-300 rounded text-sm bg-gray-50 cursor-not-allowed"
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <h4 className="text-sm font-semibold text-gray-700 mb-3">
                      Position Constraints
                    </h4>
                    <div className="overflow-x-auto">
                      <table className="w-full border-collapse">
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
                              <td className="px-3 py-2 border border-gray-200 text-sm bg-gray-50">
                                {row.elem}
                              </td>
                              {POSITION_CONSTRAINT_COLUMNS.map((field) => (
                                <td
                                  key={field}
                                  className="px-3 py-2 border border-gray-200"
                                >
                                  <input
                                    type="text"
                                    value={
                                      tabData[tab].constraints.positions[index]?.[
                                        field
                                      ] || ""
                                    }
                                    readOnly
                                    placeholder="e.g., @1"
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
                <div className="text-center text-gray-500 py-8">
                  No data available for this tab
                </div>
              )}
            </Tabs.Content>
          ))}
        </Tabs.Root>
      )}
    </div>
  );
};

export default ResultView;
