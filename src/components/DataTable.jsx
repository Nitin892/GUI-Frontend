import { useState } from "react";
import * as Checkbox from "@radix-ui/react-checkbox";
import { Check } from "lucide-react";
import TabGroup from "./ui/TabGroup";

const DataTable = () => {
  const [activeTab, setActiveTab] = useState("parameters");

  const [parametersData, setParametersData] = useState([
    { sno: 1, initial: "1.0", fixed: true, refined: "1.0" },
    { sno: 2, initial: "0.08", fixed: false, refined: "0.082540316821863358" },
    { sno: 3, initial: "3.52", fixed: false, refined: "3.5316619376469434" },
    {
      sno: 4,
      initial: "0.0025",
      fixed: false,
      refined: "0.0062306653034493936",
    },
  ]);

  const handleFixedToggle = (sno) => {
    setParametersData((prev) =>
      prev.map((row) => (row.sno === sno ? { ...row, fixed: !row.fixed } : row))
    );
  };

  // Set to true when fit is completed, false otherwise
  const fitCompleted = false;

  const fitSummary = `===============================================================================
PDF REFINEMENT
  Using PDFFIT version : 1.5.1

-------------------------------------------------------------------------------
PHASE 1 : structure Ni  FCC
-------------------------------------------------------------------------------
Scale factor           : 1
Particle diameter      : not applied
Step cutoff            : not applied
Quad. corr. factor     : 0
Lin. corr. factor      : 0
Low r sigma ratio      : 1
R cutoff [A]           : 0
Lattice parameters     : 3.53166 (2.1e-05)    3.53166 (2.1e-05)    3.53166 (2.1e-05)
  s angles             : 90                    90                    90

Atom positions & occupancies :
  NI   0                0                0                1
  NI   0                0.5              0.5              1
  NI   0.5              0                0.5              1
  NI   0.5              0.5              0                1

Anisotropic temperature factors :
  NI   0.00623067 (5.7e-06) 0.00623067 (5.7e-06) 0.00623067 (5.7e-06)
  NI   0.00623067 (5.7e-06) 0.00623067 (5.7e-06) 0.00623067 (5.7e-06)
  NI   0.00623067 (5.7e-06) 0.00623067 (5.7e-06) 0.00623067 (5.7e-06)
  NI   0.00623067 (5.7e-06) 0.00623067 (5.7e-06) 0.00623067 (5.7e-06)
-------------------------------------------------------------------------------
DATA SET : 1 (string)
-------------------------------------------------------------------------------
Data range in r [A]    : 1.69     -> 20               Step dr : 0.01
Calculated range       : 1.69     -> 20.9425
Refinement r range     : 1.69     -> 20               Data pts : 0      -> 1831
Reduced chi squared    : 65.9373
Rw - value             : 0.190897

Experimental settings  :
  Radiation                           : X-Rays
  Termination at Qmax                 : 40 Å^-1~1
  DQ dampening Qdamp                  : 0.0825403 (7.2e-05) Å^-1~1
  DQ broadening Qbroad                : not applied
Scale factor                          : 1

Selected phases and atoms for this data set :
  Phase 1 :
    Atoms (i) : NI
    Atoms (j) : NI`;

  return (
    <div className="bg-white rounded-lg p-6 shadow-sm border overflow-hidden">
      <TabGroup value={activeTab} onValueChange={setActiveTab}>
        <TabGroup.Tab value="parameters">Parameters</TabGroup.Tab>
        <TabGroup.Tab value="results">Results</TabGroup.Tab>
      </TabGroup>

      {/* Parameters Tab */}
      {activeTab === "parameters" && (
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-gray-50">
              <th className="text-left px-4 py-3 font-semibold text-gray-600 text-sm border-b-2 border-gray-200 w-16 whitespace-nowrap"></th>
              <th className="text-left px-4 py-3 font-semibold text-gray-600 text-sm border-b-2 border-gray-200 whitespace-nowrap">
                Initial
              </th>
              <th className="text-center px-4 py-3 font-semibold text-gray-600 text-sm border-b-2 border-gray-200 whitespace-nowrap">
                Fixed
              </th>
              <th className="text-left px-4 py-3 font-semibold text-gray-600 text-sm border-b-2 border-gray-200 whitespace-nowrap">
                Refined
              </th>
            </tr>
          </thead>
          <tbody>
            {parametersData.map((row) => (
              <tr key={row.sno} className="hover:bg-gray-50">
                <td className="px-4 py-3 border-b border-gray-100 text-gray-900 text-sm w-16">
                  {row.sno}
                </td>
                <td className="px-4 py-3 border-b border-gray-100 text-gray-900 text-sm">
                  {row.initial}
                </td>
                <td className="px-4 py-3 border-b border-gray-100 text-center">
                  <div className="flex justify-center">
                    <Checkbox.Root
                      checked={row.fixed}
                      onCheckedChange={() => handleFixedToggle(row.sno)}
                      className="w-5 h-5 rounded border-2 border-gray-300 bg-white data-[state=checked]:bg-[#E83F24] data-[state=checked]:border-[#E83F24] flex items-center justify-center cursor-pointer"
                    >
                      <Checkbox.Indicator>
                        <Check className="w-3 h-3 text-white" />
                      </Checkbox.Indicator>
                    </Checkbox.Root>
                  </div>
                </td>
                <td className="px-4 py-3 border-b border-gray-100 text-gray-900 text-sm">
                  {row.refined}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {/* Results Tab */}
      {activeTab === "results" && (
        <div>
          {!fitCompleted ? (
            <div className="flex items-center justify-center py-16">
              <p className="text-gray-500 text-base">
                Fit results will display here once the fit is complete.
              </p>
            </div>
          ) : (
            <div className="bg-gray-50 p-4 rounded border border-gray-200">
              <pre className="text-xs font-mono text-gray-800 whitespace-pre overflow-x-auto">
                {fitSummary}
              </pre>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default DataTable;
