import React, { useState, useEffect } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { FileCode, X, Plus, Trash2, ChevronDown } from "lucide-react";
import * as Select from "@radix-ui/react-select";
import { toast } from "react-toastify";
import SimpleBar from "simplebar-react";
import "simplebar-react/dist/simplebar.min.css";
import Button from "./ui/Button";
import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "./ui/Breadcrumb";
import PeriodicTable from "./PeriodicTable";
import FilePickerDialog from "./FilePickerDialog";
import { useUpload } from "../context/UploadContext";

// Element data for displaying in table
const ELEMENT_DATA = {
  H: { number: 1, name: "Hydrogen", category: "nonmetal" },
  He: { number: 2, name: "Helium", category: "noble-gas" },
  Li: { number: 3, name: "Lithium", category: "alkali" },
  Be: { number: 4, name: "Beryllium", category: "alkaline-earth" },
  B: { number: 5, name: "Boron", category: "metalloid" },
  C: { number: 6, name: "Carbon", category: "nonmetal" },
  N: { number: 7, name: "Nitrogen", category: "nonmetal" },
  O: { number: 8, name: "Oxygen", category: "nonmetal" },
  F: { number: 9, name: "Fluorine", category: "nonmetal" },
  Ne: { number: 10, name: "Neon", category: "noble-gas" },
  Na: { number: 11, name: "Sodium", category: "alkali" },
  Mg: { number: 12, name: "Magnesium", category: "alkaline-earth" },
  Al: { number: 13, name: "Aluminum", category: "post-transition" },
  Si: { number: 14, name: "Silicon", category: "metalloid" },
  P: { number: 15, name: "Phosphorus", category: "nonmetal" },
  S: { number: 16, name: "Sulfur", category: "nonmetal" },
  Cl: { number: 17, name: "Chlorine", category: "nonmetal" },
  Ar: { number: 18, name: "Argon", category: "noble-gas" },
  K: { number: 19, name: "Potassium", category: "alkali" },
  Ca: { number: 20, name: "Calcium", category: "alkaline-earth" },
  Sc: { number: 21, name: "Scandium", category: "transition" },
  Ti: { number: 22, name: "Titanium", category: "transition" },
  V: { number: 23, name: "Vanadium", category: "transition" },
  Cr: { number: 24, name: "Chromium", category: "transition" },
  Mn: { number: 25, name: "Manganese", category: "transition" },
  Fe: { number: 26, name: "Iron", category: "transition" },
  Co: { number: 27, name: "Cobalt", category: "transition" },
  Ni: { number: 28, name: "Nickel", category: "transition" },
  Cu: { number: 29, name: "Copper", category: "transition" },
  Zn: { number: 30, name: "Zinc", category: "transition" },
  Ga: { number: 31, name: "Gallium", category: "post-transition" },
  Ge: { number: 32, name: "Germanium", category: "metalloid" },
  As: { number: 33, name: "Arsenic", category: "metalloid" },
  Se: { number: 34, name: "Selenium", category: "nonmetal" },
  Br: { number: 35, name: "Bromine", category: "nonmetal" },
  Kr: { number: 36, name: "Krypton", category: "noble-gas" },
  Rb: { number: 37, name: "Rubidium", category: "alkali" },
  Sr: { number: 38, name: "Strontium", category: "alkaline-earth" },
  Y: { number: 39, name: "Yttrium", category: "transition" },
  Zr: { number: 40, name: "Zirconium", category: "transition" },
  Nb: { number: 41, name: "Niobium", category: "transition" },
  Mo: { number: 42, name: "Molybdenum", category: "transition" },
  Tc: { number: 43, name: "Technetium", category: "transition" },
  Ru: { number: 44, name: "Ruthenium", category: "transition" },
  Rh: { number: 45, name: "Rhodium", category: "transition" },
  Pd: { number: 46, name: "Palladium", category: "transition" },
  Ag: { number: 47, name: "Silver", category: "transition" },
  Cd: { number: 48, name: "Cadmium", category: "transition" },
  In: { number: 49, name: "Indium", category: "post-transition" },
  Sn: { number: 50, name: "Tin", category: "post-transition" },
  Sb: { number: 51, name: "Antimony", category: "metalloid" },
  Te: { number: 52, name: "Tellurium", category: "metalloid" },
  I: { number: 53, name: "Iodine", category: "nonmetal" },
  Xe: { number: 54, name: "Xenon", category: "noble-gas" },
  Cs: { number: 55, name: "Cesium", category: "alkali" },
  Ba: { number: 56, name: "Barium", category: "alkaline-earth" },
  La: { number: 57, name: "Lanthanum", category: "lanthanide" },
  Ce: { number: 58, name: "Cerium", category: "lanthanide" },
  Pr: { number: 59, name: "Praseodymium", category: "lanthanide" },
  Nd: { number: 60, name: "Neodymium", category: "lanthanide" },
  Pm: { number: 61, name: "Promethium", category: "lanthanide" },
  Sm: { number: 62, name: "Samarium", category: "lanthanide" },
  Eu: { number: 63, name: "Europium", category: "lanthanide" },
  Gd: { number: 64, name: "Gadolinium", category: "lanthanide" },
  Tb: { number: 65, name: "Terbium", category: "lanthanide" },
  Dy: { number: 66, name: "Dysprosium", category: "lanthanide" },
  Ho: { number: 67, name: "Holmium", category: "lanthanide" },
  Er: { number: 68, name: "Erbium", category: "lanthanide" },
  Tm: { number: 69, name: "Thulium", category: "lanthanide" },
  Yb: { number: 70, name: "Ytterbium", category: "lanthanide" },
  Lu: { number: 71, name: "Lutetium", category: "lanthanide" },
  Hf: { number: 72, name: "Hafnium", category: "transition" },
  Ta: { number: 73, name: "Tantalum", category: "transition" },
  W: { number: 74, name: "Tungsten", category: "transition" },
  Re: { number: 75, name: "Rhenium", category: "transition" },
  Os: { number: 76, name: "Osmium", category: "transition" },
  Ir: { number: 77, name: "Iridium", category: "transition" },
  Pt: { number: 78, name: "Platinum", category: "transition" },
  Au: { number: 79, name: "Gold", category: "transition" },
  Hg: { number: 80, name: "Mercury", category: "transition" },
  Tl: { number: 81, name: "Thallium", category: "post-transition" },
  Pb: { number: 82, name: "Lead", category: "post-transition" },
  Bi: { number: 83, name: "Bismuth", category: "post-transition" },
  U: { number: 92, name: "Uranium", category: "actinide" },
};

// Category colors for element badges
const getCategoryBgColor = (category) => {
  const colors = {
    alkali: "bg-[#d4f4d4]",
    "alkaline-earth": "bg-[#fff4c4]",
    transition: "bg-[#a8d4f0]",
    "post-transition": "bg-[#a0d4a0]",
    metalloid: "bg-[#fff4c4]",
    nonmetal: "bg-[#d8b4e8]",
    "noble-gas": "bg-[#ffb0b0]",
    lanthanide: "bg-[#f4d4e8]",
    actinide: "bg-[#ffc890]",
  };
  return colors[category] || "bg-gray-100";
};

// Element Badge Component
const ElementBadge = ({ symbol }) => {
  const data = ELEMENT_DATA[symbol];
  if (!data)
    return <span className="text-sm font-medium text-gray-800">{symbol}</span>;

  return (
    <div
      className={`w-12 h-12 rounded-lg ${getCategoryBgColor(
        data.category
      )} flex flex-col items-center justify-center p-1`}
    >
      <span className="text-[8px] text-gray-600 leading-none">
        {data.number}
      </span>
      <span className="text-sm font-bold text-gray-800 leading-tight">
        {symbol}
      </span>
      <span className="text-[7px] text-gray-600 leading-none truncate w-full text-center">
        {data.name}
      </span>
    </div>
  );
};

// Reusable Input Field Component (matching Input.jsx styling)
const InputField = ({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  unit,
  className = "",
  required = false,
}) => (
  <div className={className}>
    {label && (
      <label className="block text-sm font-medium text-gray-500 mb-1">
        {label}
        {required && <span className="text-red-500"> *</span>}
      </label>
    )}
    <div className="flex">
      <input
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`w-full h-[38px] px-3 py-2 border border-gray-300 text-sm bg-white focus:outline-none focus:border-gray-400 transition-colors ${
          unit ? "rounded-l-md border-r-0" : "rounded-md"
        }`}
      />
      {unit && (
        <span className="h-[38px] px-3 py-2 border border-gray-300 rounded-r-md bg-gray-50 text-sm text-gray-500 flex items-center whitespace-nowrap">
          {unit}
        </span>
      )}
    </div>
  </div>
);

// Geometry type mapping (reverse of parser)
const geometryTypeToCode = {
  "flat-plate": 1,
  "flat": 1,
  "cylindrical": 2,
  "cylindrical-raytracing": 21,
  "spherical": 2,
};

// Generate PARA file content from form data
const generateParaFileContent = ({
  numberOfFiles,
  numberOfMultidetectors,
  shiftValues,
  dataFileName,
  backgroundFile,
  elements,
  incidentEnergy,
  sampleDensity,
  geometryType,
  thicknessDiameter,
  totalMassAtten,
  polarizationFactor,
}) => {
  const lines = [];

  // Header comment
  lines.push("// PARA file generated by PDFGUI");
  lines.push("");

  // Detector configuration
  lines.push("// Num of data files, Num of multidetectors, shift values");
  const shiftStr = shiftValues.join(" ");
  lines.push(`${numberOfFiles} ${numberOfMultidetectors} ${shiftStr}`);
  lines.push("");

  // Signal and background file names
  lines.push("// Signal and background file name");
  lines.push(`${dataFileName} ${backgroundFile}`);
  lines.push("");

  // Number of element species
  lines.push("// Number of element species");
  lines.push(`${elements.length}`);
  lines.push("");

  // Elements: atomic number, concentration, mu/rho, df, ddf
  lines.push("// Atomic number, concentration, mu/rho, df, ddf");
  elements.forEach((el) => {
    const atomicNum = ELEMENT_DATA[el.symbol]?.number || 0;
    const conc = el.conc || "0";
    const muRho = el.muRho || "0";
    const df = el.df || "0";
    const ddf = el.ddf || "0";
    lines.push(`${atomicNum} ${conc} ${muRho} ${df} ${ddf}`);
  });
  lines.push("");

  // Incident energy
  lines.push("// Incident energy (keV)");
  lines.push(`${incidentEnergy}`);
  lines.push("");

  // Sample density
  lines.push("// Density of sample (g/cm³)");
  lines.push(`${sampleDensity}`);
  lines.push("");

  // Geometry type and thickness/diameter
  lines.push("// Geometry type (1=flat plate, 2=cylindrical, 21=cylindrical raytracing), thickness/diameter (cm)");
  const geoCode = geometryTypeToCode[geometryType] || 2;
  lines.push(`${geoCode} ${thicknessDiameter}`);
  lines.push("");

  // Total mass attenuation
  lines.push("// Total mass attenuation coefficient (cm²/g)");
  lines.push(`${totalMassAtten}`);
  lines.push("");

  // Polarization factor
  lines.push("// Polarization factor");
  lines.push(`${polarizationFactor}`);

  return lines.join("\n");
};

const CreateParaFileDialog = ({
  open,
  onOpenChange,
  item,
  activeTabLabel = "Raw Files",
}) => {
  const { setFileData, setFileContentsMap } = useUpload();
  const [paraFileName, setParaFileName] = useState("");

  // Experiment Settings state
  const [numberOfFiles, setNumberOfFiles] = useState("1");
  const [dataFileName, setDataFileName] = useState("");
  const [incidentEnergy, setIncidentEnergy] = useState("0.000");
  const [backgroundFile, setBackgroundFile] = useState("");
  const [polarizationFactor, setPolarizationFactor] = useState("0.000");

  // Detectors Configuration state
  const [numberOfMultifactor, setNumberOfMultifactor] = useState("7");
  const [shiftValues, setShiftValues] = useState([
    "0",
    "8.005",
    "16.005",
    "24.002",
    "32.01",
    "40.005",
    "48",
  ]);

  // Element Selection state
  const [elements, setElements] = useState([]);

  // Periodic Table Dialog state
  const [periodicTableOpen, setPeriodicTableOpen] = useState(false);
  const [selectedSymbols, setSelectedSymbols] = useState([]);
  const [elementValues, setElementValues] = useState({});

  // Sample Geometry & Properties state
  const [geometryType, setGeometryType] = useState("cylindrical");
  const [sampleDensity, setSampleDensity] = useState("");
  const [thicknessDiameter, setThicknessDiameter] = useState("");
  const [totalMassAtten, setTotalMassAtten] = useState("");

  // File Picker Dialog state
  const [dataFilePickerOpen, setDataFilePickerOpen] = useState(false);
  const [bgFilePickerOpen, setBgFilePickerOpen] = useState(false);
  const [isMainDialogHidden, setIsMainDialogHidden] = useState(false);

  // Handle opening file picker (swap dialogs)
  const handleOpenDataFilePicker = () => {
    setIsMainDialogHidden(true);
    setDataFilePickerOpen(true);
  };

  const handleOpenBgFilePicker = () => {
    setIsMainDialogHidden(true);
    setBgFilePickerOpen(true);
  };

  // Handle file picker close (swap back to main dialog)
  const handleDataFilePickerClose = (isOpen) => {
    setDataFilePickerOpen(isOpen);
    if (!isOpen) {
      setIsMainDialogHidden(false);
    }
  };

  const handleBgFilePickerClose = (isOpen) => {
    setBgFilePickerOpen(isOpen);
    if (!isOpen) {
      setIsMainDialogHidden(false);
    }
  };

  // Update shift values array when numberOfMultifactor changes
  useEffect(() => {
    const count = parseInt(numberOfMultifactor) || 0;
    setShiftValues((prev) => {
      if (count > prev.length) {
        return [...prev, ...Array(count - prev.length).fill("0")];
      }
      return prev.slice(0, count);
    });
  }, [numberOfMultifactor]);

  const handleShiftChange = (index, value) => {
    setShiftValues((prev) => {
      const updated = [...prev];
      updated[index] = value;
      return updated;
    });
  };

  // Update default file name when item changes
  useEffect(() => {
    if (item?.folderName) {
      setParaFileName(`${item.folderName}.para`);
    }
  }, [item]);

  const resetForm = () => {
    setParaFileName("");
    setNumberOfFiles("1");
    setDataFileName("");
    setIncidentEnergy("0.000");
    setBackgroundFile("");
    setPolarizationFactor("0.000");
    setNumberOfMultifactor("7");
    setShiftValues(["0", "8.005", "16.005", "24.002", "32.01", "40.005", "48"]);
    setElements([]);
    setSelectedSymbols([]);
    setElementValues({});
    setGeometryType("cylindrical");
    setSampleDensity("");
    setThicknessDiameter("");
    setTotalMassAtten("");
  };

  // Element handlers
  const handleAddElement = () => {
    // Sync current elements to selectedSymbols before opening
    const currentSymbols = elements.map((e) => e.symbol);
    setSelectedSymbols(currentSymbols);
    const currentValues = {};
    elements.forEach((e) => {
      // Use existing conc value if available
      currentValues[e.symbol] = e.conc || "100";
    });
    setElementValues(currentValues);
    setPeriodicTableOpen(true);
  };

  const handleRemoveElement = (index) => {
    const removedSymbol = elements[index]?.symbol;
    setElements((prev) => prev.filter((_, i) => i !== index));
    // Also remove from selectedSymbols
    if (removedSymbol) {
      setSelectedSymbols((prev) => prev.filter((s) => s !== removedSymbol));
      setElementValues((prev) => {
        const updated = { ...prev };
        delete updated[removedSymbol];
        return updated;
      });
    }
  };

  const handleElementChange = (index, field, value) => {
    setElements((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: value };
      return updated;
    });
  };

  // Periodic Table handlers
  const handleElementSelect = (symbol, mass) => {
    if (selectedSymbols.includes(symbol)) {
      // Remove element
      setSelectedSymbols((prev) => prev.filter((s) => s !== symbol));
      setElementValues((prev) => {
        const updated = { ...prev };
        delete updated[symbol];
        return updated;
      });
    } else {
      // Add element with atomic mass as default value
      setSelectedSymbols((prev) => [...prev, symbol]);
      // Use atomic mass rounded to 2 decimal places as the default value
      const defaultValue = mass ? String(Math.round(mass * 100) / 100) : "100";
      setElementValues((prev) => ({ ...prev, [symbol]: defaultValue }));
    }
  };

  const handleElementValueChange = (symbol, value) => {
    setElementValues((prev) => ({ ...prev, [symbol]: value }));
  };

  const handlePeriodicTableClose = (isOpen) => {
    if (!isOpen) {
      // When closing the periodic table, sync selected elements to the elements array
      const newElements = selectedSymbols.map((symbol) => {
        const existing = elements.find((e) => e.symbol === symbol);
        // Always update conc with the latest value from elementValues
        const concValue = elementValues[symbol] || (existing?.conc) || "100";

        if (existing) {
          // Update existing element with new conc value
          return {
            ...existing,
            conc: concValue,
          };
        }

        // Create new element
        return {
          symbol,
          conc: concValue,
          muRho: "",
          df: "",
          ddf: "",
        };
      });
      setElements(newElements);
    }
    setPeriodicTableOpen(isOpen);
  };

  const handleClose = () => {
    onOpenChange(false);
    resetForm();
  };

  const handleCreate = () => {
    if (!paraFileName.trim()) {
      toast.error("Please enter a PARA file name");
      return;
    }

    const folderName = item?.folderName;
    if (!folderName) {
      toast.error("No folder selected");
      return;
    }

    // Ensure filename has .para extension
    const fileName = paraFileName.endsWith(".para")
      ? paraFileName
      : `${paraFileName}.para`;

    // Generate PARA file content
    const paraContent = generateParaFileContent({
      numberOfFiles,
      numberOfMultidetectors: numberOfMultifactor,
      shiftValues,
      dataFileName,
      backgroundFile,
      elements,
      incidentEnergy,
      sampleDensity,
      geometryType,
      thicknessDiameter,
      totalMassAtten,
      polarizationFactor,
    });

    // Store the PARA file content in fileContentsMap
    setFileContentsMap((prev) => ({
      ...prev,
      [folderName]: {
        ...(prev[folderName] || {}),
        [fileName]: paraContent,
      },
    }));

    // Add the PARA file to the folder's file list in fileData
    setFileData((prev) => {
      const updateFolder = (items) =>
        items.map((folder) => {
          if (folder.folderName === folderName) {
            // Get existing files
            const existingFiles = folder.fileName
              ? folder.fileName.split(",").map((f) => f.trim())
              : [];

            // Check if file already exists (avoid duplicates)
            if (!existingFiles.some((f) => f.toLowerCase() === fileName.toLowerCase())) {
              existingFiles.push(fileName);
            }

            return {
              ...folder,
              fileName: existingFiles.join(", "),
            };
          }
          return folder;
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

    toast.success(`PARA file "${fileName}" created successfully`);
    handleClose();
  };

  // Form validation
  const isFormValid =
    paraFileName.trim() &&
    numberOfFiles.trim() &&
    incidentEnergy.trim() &&
    polarizationFactor.trim() &&
    dataFileName.trim() &&
    numberOfMultifactor.trim() &&
    shiftValues.every((val) => val.trim()) &&
    geometryType &&
    sampleDensity.trim() &&
    thicknessDiameter.trim() &&
    totalMassAtten.trim();

  return (
    <Dialog.Root open={open && !isMainDialogHidden} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/60 z-[100] data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
        <Dialog.Content
          className="fixed left-[50%] top-[50%] z-[101] w-full max-w-2xl max-h-[95vh] translate-x-[-50%] translate-y-[-50%] bg-white rounded-xl shadow-2xl border border-gray-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 focus:outline-none overflow-hidden flex flex-col"
          onInteractOutside={(e) => e.preventDefault()}
        >
          {/* Header */}
          <div className="flex justify-between items-center px-6 py-4 border-b border-gray-200">
            <div>
              <Dialog.Title className="text-xl font-semibold text-gray-900 mb-1">
                Create PARA File
              </Dialog.Title>
              <Breadcrumb>
                <BreadcrumbList>
                  <BreadcrumbItem>
                    <BreadcrumbLink asChild>
                      <button onClick={() => onOpenChange(false)}>
                        Dashboard
                      </button>
                    </BreadcrumbLink>
                  </BreadcrumbItem>
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    <BreadcrumbLink>{activeTabLabel}</BreadcrumbLink>
                  </BreadcrumbItem>
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    <BreadcrumbPage>{item?.folderName}</BreadcrumbPage>
                  </BreadcrumbItem>
                </BreadcrumbList>
              </Breadcrumb>
            </div>
            <div className="flex items-center gap-2">
              <FileCode className="w-5 h-5 text-gray-400" />
              <Dialog.Close asChild>
                <button className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-md transition-colors focus:outline-none">
                  <X className="w-5 h-5" />
                </button>
              </Dialog.Close>
            </div>
          </div>

          {/* Body */}
          <SimpleBar className="flex-1" style={{ maxHeight: "calc(95vh - 160px)" }}>
            <div className="px-6 py-5 space-y-6">
              {/* PARA File Name */}
              <InputField
                label="PARA File Name"
                value={paraFileName}
                onChange={setParaFileName}
                placeholder="Enter PARA file name"
                required
              />

              {/* Experiment Settings Section */}
              <div className="border border-gray-200 rounded-xl overflow-hidden">
                <div className="px-4 py-3 bg-gray-50 border-b border-gray-200">
                  <h3 className="text-sm font-semibold text-gray-800">
                    Experiment Settings
                  </h3>
                </div>

                <div className="p-4 space-y-4">
                  {/* Row 1: Number of Files, Incident Energy, Polarization Factor */}
                  <div className="grid grid-cols-3 gap-4">
                    <InputField
                      label="Number of Files"
                      value={numberOfFiles}
                      onChange={setNumberOfFiles}
                      placeholder="1"
                      type="number"
                      required
                    />
                    <InputField
                      label="Incident Energy"
                      value={incidentEnergy}
                      onChange={setIncidentEnergy}
                      placeholder="0.000"
                      unit="keV"
                      required
                    />
                    <InputField
                      label="Polarization Factor"
                      value={polarizationFactor}
                      onChange={setPolarizationFactor}
                      placeholder="0.000"
                      required
                    />
                  </div>

                  {/* Row 2: Data File Name - Full Width */}
                  <div>
                    <label className="block text-sm font-medium text-gray-500 mb-1">
                      Data File Name<span className="text-red-500"> *</span>
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        readOnly
                        value={dataFileName}
                        placeholder="Select file..."
                        className="w-full h-[38px] px-3 py-2 pr-20 border border-gray-300 rounded-md text-sm bg-white focus:outline-none focus:border-gray-400 transition-colors cursor-pointer"
                        onClick={handleOpenDataFilePicker}
                      />
                      <button
                        type="button"
                        onClick={handleOpenDataFilePicker}
                        className="absolute right-1 top-1/2 -translate-y-1/2 px-3 py-1 bg-[#E83F24] text-white text-xs font-medium rounded hover:bg-[#d63820] transition-colors"
                      >
                        Browse
                      </button>
                    </div>
                  </div>

                  {/* Row 3: Background File - Full Width */}
                  <div>
                    <label className="block text-sm font-medium text-gray-500 mb-1">
                      Background File
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        readOnly
                        value={backgroundFile}
                        placeholder="Select file..."
                        className="w-full h-[38px] px-3 py-2 pr-20 border border-gray-300 rounded-md text-sm bg-white focus:outline-none focus:border-gray-400 transition-colors cursor-pointer"
                        onClick={handleOpenBgFilePicker}
                      />
                      <button
                        type="button"
                        onClick={handleOpenBgFilePicker}
                        className="absolute right-1 top-1/2 -translate-y-1/2 px-3 py-1 bg-[#E83F24] text-white text-xs font-medium rounded hover:bg-[#d63820] transition-colors"
                      >
                        Browse
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Detectors Configuration Section */}
              <div className="border border-gray-200 rounded-xl overflow-hidden">
                <div className="px-4 py-3 bg-gray-50 border-b border-gray-200">
                  <h3 className="text-sm font-semibold text-gray-800">
                    Detectors Configuration
                  </h3>
                </div>

                <div className="p-4 space-y-4">
                  {/* No. of Multifactor */}
                  <div className="grid grid-cols-4 gap-4">
                    <InputField
                      label="No. of Multifactor"
                      value={numberOfMultifactor}
                      onChange={setNumberOfMultifactor}
                      placeholder="7"
                      type="number"
                      required
                    />
                  </div>

                  {/* Dynamic Shift Fields */}
                  {shiftValues.length > 0 && (
                    <div className="grid grid-cols-4 gap-4">
                      {shiftValues.map((value, index) => (
                        <InputField
                          key={index}
                          label={`Shift ${index + 1}`}
                          value={value}
                          onChange={(val) => handleShiftChange(index, val)}
                          placeholder="0"
                          required
                        />
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Composition Section */}
              <div className="border border-gray-200 rounded-xl overflow-hidden">
                <div className="flex items-center justify-between px-4 py-3 bg-gray-50 border-b border-gray-200">
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-semibold text-gray-800">
                      Composition Selection
                    </h3>
                    {elements.length > 0 && (
                      <span className="px-2 py-0.5 bg-[#E83F24] text-white text-xs font-medium rounded-full">
                        {elements.length}
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={handleAddElement}
                    className="px-3 py-1.5 bg-[#E83F24] text-white text-sm font-medium rounded-md hover:bg-[#d63820] transition-colors flex items-center gap-1"
                  >
                    <Plus className="w-4 h-4" />
                    Add
                  </button>
                </div>

                {elements.length > 0 && (
                  <div className="p-4">
                    <div className="overflow-hidden">
                      <table className="w-full">
                        <thead className="bg-gray-50 border-b border-gray-200">
                          <tr>
                            <th className="px-4 py-3 text-sm font-semibold text-gray-700 text-left">
                              Composition
                            </th>
                            <th className="px-4 py-3 text-sm font-semibold text-gray-700 text-left">
                              Conc.
                            </th>
                            <th className="px-4 py-3 text-sm font-semibold text-gray-700 text-left">
                             mu/rho
                            </th>
                            <th className="px-4 py-3 text-sm font-semibold text-gray-700 text-left w-20">
                            df
                            </th>
                            <th className="px-4 py-3 text-sm font-semibold text-gray-700 text-left w-20">
                            ddf
                            </th>
                            <th className="px-4 py-3 text-sm font-semibold text-gray-700 text-left w-20">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                          {elements.map((element, index) => (
                            <tr
                              key={index}
                              className="hover:bg-gray-50 transition-colors"
                            >
                              <td className="px-4 py-2">
                                <ElementBadge symbol={element.symbol} />
                              </td>
                              <td className="px-4 py-3">
                                <span className="text-sm text-gray-600">
                                  {element.conc || "0.000"}
                                </span>
                              </td>
                              <td className="px-4 py-3">
                                <span className="text-sm text-gray-600">
                                  {element.muRho || "0.000"}
                                </span>
                              </td>
                              <td className="px-4 py-3">
                                <span className="text-sm text-gray-600">
                                  {element.df || "0"}
                                </span>
                              </td>
                              <td className="px-4 py-3">
                                <span className="text-sm text-gray-600">
                                  {element.ddf || "0"}
                                </span>
                              </td>
                              <td className="px-4 py-3">
                                <button
                                  type="button"
                                  onClick={() => handleRemoveElement(index)}
                                  className="p-1.5 text-red-500 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>

              {/* Sample Geometry & Properties Section */}
              <div className="border border-gray-200 rounded-xl overflow-hidden">
                <div className="px-4 py-3 bg-gray-50 border-b border-gray-200">
                  <h3 className="text-sm font-semibold text-gray-800">
                    Sample Geometry & Properties
                  </h3>
                </div>

                <div className="p-4 space-y-4">
                  {/* Row 1: Geometry Type, Sample Density */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-500 mb-1">
                        Geometry Type<span className="text-red-500"> *</span>
                      </label>
                      <Select.Root value={geometryType} onValueChange={setGeometryType}>
                        <Select.Trigger className="w-full h-[38px] px-3 py-2 border border-gray-300 rounded-md bg-white text-left text-sm flex items-center justify-between focus:outline-none focus:border-gray-400 transition-colors">
                          <Select.Value />
                          <Select.Icon>
                            <ChevronDown className="w-4 h-4 text-gray-400" />
                          </Select.Icon>
                        </Select.Trigger>
                        <Select.Portal>
                          <Select.Content className="bg-white rounded-lg shadow-lg border border-gray-200 overflow-hidden z-[200]">
                            <Select.Viewport className="p-1">
                              <Select.Item
                                value="cylindrical"
                                className="px-3 py-2 text-sm text-gray-700 cursor-pointer hover:bg-gray-100 rounded outline-none data-[highlighted]:bg-gray-100"
                              >
                                <Select.ItemText>Cylindrical</Select.ItemText>
                              </Select.Item>
                              <Select.Item
                                value="flat"
                                className="px-3 py-2 text-sm text-gray-700 cursor-pointer hover:bg-gray-100 rounded outline-none data-[highlighted]:bg-gray-100"
                              >
                                <Select.ItemText>Flat</Select.ItemText>
                              </Select.Item>
                              <Select.Item
                                value="spherical"
                                className="px-3 py-2 text-sm text-gray-700 cursor-pointer hover:bg-gray-100 rounded outline-none data-[highlighted]:bg-gray-100"
                              >
                                <Select.ItemText>Spherical</Select.ItemText>
                              </Select.Item>
                            </Select.Viewport>
                          </Select.Content>
                        </Select.Portal>
                      </Select.Root>
                    </div>
                    <InputField
                      label="Density of Sample [g/cm3]"
                      value={sampleDensity}
                      onChange={setSampleDensity}
                      placeholder=""
                      required
                    />
                  </div>

                  {/* Row 2: Thickness/Diameter, Total Mass Atten */}
                  <div className="grid grid-cols-2 gap-4">
                    <InputField
                      label="Thickness / Diameter [cm]"
                      value={thicknessDiameter}
                      onChange={setThicknessDiameter}
                      placeholder=""
                      required
                    />
                    <InputField
                      label="Total Mass Atten. [cm^2/g]"
                      value={totalMassAtten}
                      onChange={setTotalMassAtten}
                      placeholder=""
                      required
                    />
                  </div>
                </div>
              </div>
            </div>
          </SimpleBar>

          {/* Footer */}
          <div className="flex gap-3 justify-end px-6 py-4 bg-gray-50 border-t border-gray-200">
            <Button variant="secondary" onClick={handleClose}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleCreate} disabled={!isFormValid}>
              Create PARA File
            </Button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>

      {/* Periodic Table Dialog */}
      <PeriodicTable
        isOpen={periodicTableOpen}
        onOpenChange={handlePeriodicTableClose}
        selectedElements={selectedSymbols}
        onElementSelect={handleElementSelect}
        elementValues={elementValues}
        onElementValueChange={handleElementValueChange}
        showTabs={false}
      />

      {/* File Picker Dialog for Data File */}
      <FilePickerDialog
        open={dataFilePickerOpen}
        onOpenChange={handleDataFilePickerClose}
        onFileSelect={(fileName) => {
          setDataFileName(fileName);
        }}
        title="Select Data File"
        selectedFile={dataFileName}
        fileFilter={[".dat", ".txt"]}
        excludeFile={backgroundFile}
      />

      {/* File Picker Dialog for Background File */}
      <FilePickerDialog
        open={bgFilePickerOpen}
        onOpenChange={handleBgFilePickerClose}
        onFileSelect={(fileName) => {
          setBackgroundFile(fileName);
        }}
        title="Select Background File"
        selectedFile={backgroundFile}
        fileFilter={[".dat", ".txt"]}
        excludeFile={dataFileName}
      />
    </Dialog.Root>
  );
};

export default CreateParaFileDialog;
