import React, { useState, useEffect, useMemo, useRef } from "react";
import * as Accordion from "@radix-ui/react-accordion";
import * as Checkbox from "@radix-ui/react-checkbox";
import * as RadioGroup from "@radix-ui/react-radio-group";
import * as Tooltip from "@radix-ui/react-tooltip";
import * as Label from "@radix-ui/react-label";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import SimpleBar from "simplebar-react";
import "simplebar-react/dist/simplebar.min.css";
import Select from "../components/ui/Select";
import Button from "../components/ui/Button";
import AddFileDialog from "../components/AddFileDialog";
import GraphCard from "../components/GraphCard";
import { useUpload } from "../context/UploadContext";
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Info,
  Beaker,
  Activity,
  BarChart3,
  Waves,
  X,
} from "lucide-react";

// Section Label Component
const SectionLabel = ({ children }) => (
  <div className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-2">
    {children}
  </div>
);

// Input Field Component
const InputField = ({
  label,
  value,
  onChange,
  placeholder,
  unit,
  tooltip,
  className = "",
  disabled = false,
}) => (
  <div className={`flex flex-col ${className}`}>
    <div className="flex items-center gap-1 mb-1.5 h-4">
      <Label.Root className="text-xs font-medium text-gray-600 leading-none">
        {label}
      </Label.Root>
      {tooltip && (
        <Tooltip.Provider>
          <Tooltip.Root>
            <Tooltip.Trigger asChild>
              <Info className="w-3 h-3 text-gray-400 cursor-help flex-shrink-0" />
            </Tooltip.Trigger>
            <Tooltip.Portal>
              <Tooltip.Content
                className="bg-gray-900 text-white text-xs px-2 py-1.5 rounded-md max-w-xs z-50"
                sideOffset={5}
              >
                {tooltip}
                <Tooltip.Arrow className="fill-gray-900" />
              </Tooltip.Content>
            </Tooltip.Portal>
          </Tooltip.Root>
        </Tooltip.Provider>
      )}
    </div>
    <div className="relative">
      <input
        type="text"
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        disabled={disabled}
        className={`w-full h-9 px-3 border border-gray-300 rounded-md text-sm leading-none
          focus:outline-none focus:border-gray-400 transition-colors
          ${
            disabled
              ? "bg-gray-100 text-gray-400 cursor-not-allowed"
              : "bg-white"
          }
          ${unit ? "pr-14" : ""}`}
      />
      {unit && (
        <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 font-medium bg-gray-100 px-1.5 py-0.5 rounded">
          {unit}
        </span>
      )}
    </div>
  </div>
);

// Range Input Component
const RangeInput = ({
  label,
  fromValue,
  toValue,
  onFromChange,
  onToChange,
  tooltip,
  disabled = false,
}) => (
  <div className="flex flex-col">
    <div className="flex items-center gap-1 mb-1.5 h-4">
      <Label.Root className="text-xs font-medium text-gray-600 leading-none">
        {label}
      </Label.Root>
      {tooltip && (
        <Tooltip.Provider>
          <Tooltip.Root>
            <Tooltip.Trigger asChild>
              <Info className="w-3 h-3 text-gray-400 cursor-help flex-shrink-0" />
            </Tooltip.Trigger>
            <Tooltip.Portal>
              <Tooltip.Content
                className="bg-gray-900 text-white text-xs px-2 py-1.5 rounded-md max-w-xs z-50"
                sideOffset={5}
              >
                {tooltip}
                <Tooltip.Arrow className="fill-gray-900" />
              </Tooltip.Content>
            </Tooltip.Portal>
          </Tooltip.Root>
        </Tooltip.Provider>
      )}
    </div>
    <div className="flex items-center gap-2">
      <input
        type="text"
        value={fromValue}
        onChange={onFromChange}
        disabled={disabled}
        className={`flex-1 min-w-0 h-9 px-3 border border-gray-300 rounded-md text-sm leading-none focus:outline-none focus:border-gray-400 transition-colors ${
          disabled ? "bg-gray-100 text-gray-400 cursor-not-allowed" : "bg-white"
        }`}
        placeholder="From"
      />
      <span className="text-gray-400 text-xs font-medium flex-shrink-0">
        to
      </span>
      <input
        type="text"
        value={toValue}
        onChange={onToChange}
        disabled={disabled}
        className={`flex-1 min-w-0 h-9 px-3 border border-gray-300 rounded-md text-sm leading-none focus:outline-none focus:border-gray-400 transition-colors ${
          disabled ? "bg-gray-100 text-gray-400 cursor-not-allowed" : "bg-white"
        }`}
        placeholder="to"
      />
    </div>
  </div>
);

// Checkbox Component
const CheckboxField = ({ id, checked, onChange, label, disabled = false }) => (
  <label
    htmlFor={id}
    className={`flex items-center gap-2 select-none ${
      disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer"
    }`}
  >
    <Checkbox.Root
      id={id}
      checked={checked}
      onCheckedChange={onChange}
      disabled={disabled}
      className="w-4 h-4 rounded border border-gray-300 bg-white data-[state=checked]:bg-[#E83F24] data-[state=checked]:border-[#E83F24] flex items-center justify-center flex-shrink-0 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
    >
      <Checkbox.Indicator>
        <Check className="w-3 h-3 text-white" />
      </Checkbox.Indicator>
    </Checkbox.Root>
    <span className="text-sm text-gray-700 leading-none">{label}</span>
  </label>
);

// Accordion Section Component
const AccordionSection = ({
  value,
  icon: Icon,
  title,
  children,
  actionLabel,
  onAction,
}) => (
  <Accordion.Item value={value} className="border-b border-gray-200">
    <Accordion.Header>
      <Accordion.Trigger className="flex items-center justify-between w-full px-4 py-3.5 text-left hover:bg-gray-50/80 transition-colors group">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-[#E83F24]/10">
            <Icon className="w-4 h-4 text-[#E83F24]" />
          </div>
          <span className="text-sm font-semibold text-gray-800">{title}</span>
        </div>
        <ChevronDown className="w-4 h-4 text-gray-400 transition-transform duration-200 group-data-[state=open]:rotate-180" />
      </Accordion.Trigger>
    </Accordion.Header>
    <Accordion.Content className="overflow-hidden data-[state=open]:animate-slideDown data-[state=closed]:animate-slideUp">
      <div className="px-4 pb-5 pt-2">
        {children}
        {actionLabel && (
          <div className="mt-5 pt-4 border-t border-gray-100">
            <Button
              variant="outline"
              size="sm"
              className="h-9"
              onClick={onAction}
            >
              {actionLabel}
            </Button>
          </div>
        )}
      </div>
    </Accordion.Content>
  </Accordion.Item>
);

// Default config for new sessions
const getDefaultConfig = () => ({
  sampleDensity: "",
  massAttenCoeff: "",
  polarizationFactor: "",
  polCorrection: false,
  bgScalingFactor: "",
  bgOffset: "",
  twoThetaShift: "",
  autoNorm: true,
  normFactor: "",
  recoilFactor: "",
  dumpCoeff: "",
  fitQMin: "",
  fitQMax: "",
  subtractCompton: false,
  sqZero: "",
  qRangeMin: "",
  qRangeMax: "",
  deltaQ: "",
  windowFunction: "lorch",
  rRangeMin: "",
  rRangeMax: "",
  deltaR: "",
  densityMode: "auto",
  numberDensity: "",
  plotDensity: false,
  transformInto: "gr",
  includeBaseline: false,
  firstRange: false,
  coordRangeMin: "",
  coordRangeMax: "",
  baselineFit: false,
  setGrZero: false,
  cutoffFrom: "",
  cutoffTo: "",
  initialSQ: "85-backtransformed",
  saveDataset: "original-rmc",
  // Save file selection
  saveSQ: false,
  saveGR: false,
  saveRDF: false,
  saveTR: false,
});

const Preprocessing = () => {
  const { consumePreprocessingFile } = useUpload();

  const [sessions, setSessions] = useState([]);
  const [activeSession, setActiveSession] = useState(null);
  const [sessionCounter, setSessionCounter] = useState(0);
  const [openSections, setOpenSections] = useState([]);
  const [activeVizTab, setActiveVizTab] = useState("raw-data");
  const [isAddFileDialogOpen, setIsAddFileDialogOpen] = useState(false);

  // Session tabs scroll state
  const [showLeftArrow, setShowLeftArrow] = useState(false);
  const [showRightArrow, setShowRightArrow] = useState(false);
  const sessionScrollRef = useRef(null);

  // Check for pending preprocessing file on mount
  useEffect(() => {
    const pendingFile = consumePreprocessingFile();
    if (pendingFile) {
      const newId = 1;
      const filename = pendingFile.fileName?.split(".")[0] || "Untitled";

      // Start with default config
      let sessionConfig = getDefaultConfig();

      // If this is a PARA file, merge the parsed config
      if (pendingFile.isParaFile && pendingFile.config) {
        sessionConfig = {
          ...sessionConfig,
          sampleDensity: pendingFile.config.sampleDensity || "",
          massAttenCoeff: pendingFile.config.massAttenCoeff || "",
          polarizationFactor: pendingFile.config.polarizationFactor || "",
          polCorrection: pendingFile.config.polCorrection || false,
          bgScalingFactor: pendingFile.config.bgScalingFactor || "",
          bgOffset: pendingFile.config.bgOffset || "",
          twoThetaShift: pendingFile.config.twoThetaShift || "",
        };
      }

      // Create new session
      const newSession = {
        id: newId,
        filename,
        config: sessionConfig,
        paraData: pendingFile.paraData || null,
        elements: pendingFile.config?.elements || [],
        composition: pendingFile.config?.composition || "",
        signalFileName: pendingFile.config?.signalFileName || "",
        backgroundFileName: pendingFile.config?.backgroundFileName || "",
        // Flag for files that used default PARA
        usedDefaultPara: pendingFile.useDefault || false,
      };

      setSessions([newSession]);
      setActiveSession(newId);
      setSessionCounter(newId);

      // Open accordion sections to show loaded data
      if (pendingFile.isParaFile) {
        setOpenSections(["sample-properties", "background-subtraction", "composition"]);
      }
    }
  }, []);

  // Check scroll position and update arrow visibility
  const checkScrollPosition = () => {
    const container = sessionScrollRef.current;
    if (container) {
      const { scrollLeft, scrollWidth, clientWidth } = container;
      const hasOverflow = scrollWidth > clientWidth + 10;
      setShowLeftArrow(hasOverflow && scrollLeft > 5);
      setShowRightArrow(
        hasOverflow && scrollLeft < scrollWidth - clientWidth - 5
      );
    }
  };

  // Update arrows when sessions change
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      checkScrollPosition();
    }, 0);
    return () => clearTimeout(timeoutId);
  }, [sessions]);

  // Scroll handlers
  const scrollSessionsLeft = () => {
    const container = sessionScrollRef.current;
    if (container) {
      container.scrollBy({ left: -150, behavior: "smooth" });
    }
  };

  const scrollSessionsRight = () => {
    const container = sessionScrollRef.current;
    if (container) {
      container.scrollBy({ left: 150, behavior: "smooth" });
    }
  };

  const handleAddFileClick = () => {
    setIsAddFileDialogOpen(true);
  };

  const handleFileSelect = (filesData) => {
    // Handle array of files (multi-select)
    const filesToProcess = Array.isArray(filesData) ? filesData : [filesData];

    let currentId = sessionCounter;
    const newSessions = [];

    filesToProcess.forEach((fileData) => {
      currentId += 1;
      const filename = fileData.file.name.split(".")[0]; // Remove extension for display

      // Start with default config
      let sessionConfig = getDefaultConfig();

      // If this is a PARA file, merge the parsed config
      if (fileData.isParaFile && fileData.config) {
        sessionConfig = {
          ...sessionConfig,
          sampleDensity: fileData.config.sampleDensity || "",
          massAttenCoeff: fileData.config.massAttenCoeff || "",
          polarizationFactor: fileData.config.polarizationFactor || "",
          polCorrection: fileData.config.polCorrection || false,
          bgScalingFactor: fileData.config.bgScalingFactor || "",
          bgOffset: fileData.config.bgOffset || "",
          twoThetaShift: fileData.config.twoThetaShift || "",
        };
      }

      // Create new session with config and additional para data
      const newSession = {
        id: currentId,
        filename,
        config: sessionConfig,
        // Store additional PARA file data for reference
        paraData: fileData.paraData || null,
        elements: fileData.config?.elements || [],
        composition: fileData.config?.composition || "",
        signalFileName: fileData.config?.signalFileName || "",
        backgroundFileName: fileData.config?.backgroundFileName || "",
      };

      newSessions.push(newSession);
    });

    setSessions([...sessions, ...newSessions]);
    // Set the last added session as active
    if (newSessions.length > 0) {
      setActiveSession(newSessions[newSessions.length - 1].id);
    }
    setSessionCounter(currentId);
  };

  const handleCloseSession = (sessionId) => {
    const newSessions = sessions.filter((s) => s.id !== sessionId);
    setSessions(newSessions);
    if (activeSession === sessionId) {
      setActiveSession(newSessions.length > 0 ? newSessions[newSessions.length - 1].id : null);
    }
  };

  // Get current session's config
  const currentSession = sessions.find((s) => s.id === activeSession);
  const config = currentSession?.config || getDefaultConfig();

  // Check if any file has been added
  const hasFileAdded = sessions.length > 0;

  // Check if config has been modified from default
  const hasConfigChanged = useMemo(() => {
    if (!hasFileAdded) return false;
    const defaultConfig = getDefaultConfig();
    return Object.keys(defaultConfig).some(
      (key) => config[key] !== defaultConfig[key]
    );
  }, [config, hasFileAdded]);

  // Update config for active session
  const updateConfig = (key, value) => {
    setSessions((prev) =>
      prev.map((session) =>
        session.id === activeSession
          ? { ...session, config: { ...session.config, [key]: value } }
          : session
      )
    );
  };

  // Memoize base data to ensure consistency across renders
  // Use a ref to store stable random seed data per session
  const sessionDataRef = useRef({});

  const getGraphConfig = () => {
    // Get current session's PARA data for chart configuration
    const paraData = currentSession?.paraData || null;
    const composition = currentSession?.composition || "";
    const elements = currentSession?.elements || [];

    // Get configuration values that affect the graph
    const bgScalingFactor = parseFloat(config.bgScalingFactor) || 1.0;
    const bgOffset = parseFloat(config.bgOffset) || 0.0;
    const twoThetaShift = parseFloat(config.twoThetaShift) || 0.0;
    const sampleDensity = parseFloat(config.sampleDensity) || 1.0;
    const massAttenCoeff = parseFloat(config.massAttenCoeff) || 1.0;
    const polarizationFactor = parseFloat(config.polarizationFactor) || 0.0;
    const polCorrection = config.polCorrection || false;

    // Get number of detectors from PARA data or default to 7
    const numDetectors = paraData?.numberOfMultidetectors
      ? Math.min(paraData.numberOfMultidetectors + 1, 7)
      : 7;

    // Get shift values from PARA data
    const shiftValues = paraData?.shiftValues || [];

    // Build title suffix with composition info if available
    const compositionSuffix = composition ? ` - ${composition}` : "";

    // Generate or retrieve stable base data for this session
    const getSessionBaseData = () => {
      const sessionId = currentSession?.id || 'default';
      if (!sessionDataRef.current[sessionId]) {
        // Generate stable random data based on session and PARA parameters
        const seed = sessionId + (composition || '') + (sampleDensity || 1);
        const seededRandom = (index) => {
          const x = Math.sin(index * 12.9898 + seed.toString().split('').reduce((a, c) => a + c.charCodeAt(0), 0)) * 43758.5453;
          return x - Math.floor(x);
        };

        // Base sample intensity influenced by element concentrations
        const elementFactor = elements.length > 0
          ? elements.reduce((sum, el) => sum + (el.concentration || 0) * (el.atomicNumber || 1) / 100, 0) / 50
          : 1.0;

        // Generate base data for each detector
        const sampleBase = [];
        const bgBase = [];
        for (let d = 0; d < 7; d++) {
          const detectorShift = shiftValues[d] || 0;
          const sampleData = [];
          const bgData = [];
          for (let i = 0; i < 9; i++) {
            // Sample intensity curve with detector and element influence
            const baseIntensity = (0.45 - d * 0.03) * elementFactor;
            const decay = Math.exp(-i * 0.15);
            const oscillation = 0.1 * Math.sin(i * 0.8 + d * 0.5 + detectorShift * 0.1);
            sampleData.push(Math.max(0.1, baseIntensity * decay + oscillation));

            // Background - much lower intensity
            bgData.push(0.01 + 0.005 * seededRandom(d * 100 + i));
          }
          sampleBase.push(sampleData);
          bgBase.push(bgData);
        }
        sessionDataRef.current[sessionId] = { sampleBase, bgBase, elementFactor };
      }
      return sessionDataRef.current[sessionId];
    };

    const baseData = getSessionBaseData();

    // Generate data points with configuration applied
    const generateDataWithConfig = (baseValues, isSample, detectorIndex) => {
      const numPoints = 50;
      const x = [];
      const y = [];

      for (let i = 0; i < numPoints; i++) {
        // Apply 2-theta shift to x-axis
        const xVal = (i * 0.5 + twoThetaShift).toFixed(2);
        x.push(xVal);

        // Interpolate base values
        const baseIndex = (i / numPoints) * (baseValues.length - 1);
        const lowerIndex = Math.floor(baseIndex);
        const upperIndex = Math.min(lowerIndex + 1, baseValues.length - 1);
        const fraction = baseIndex - lowerIndex;
        const interpolatedBase = baseValues[lowerIndex] * (1 - fraction) + baseValues[upperIndex] * fraction;

        let intensity = interpolatedBase * 100;

        if (isSample) {
          // Apply sample density effect
          intensity *= (sampleDensity / 5.0) || 1.0;

          // Apply mass attenuation
          if (massAttenCoeff > 0) {
            intensity *= Math.exp(-massAttenCoeff * 0.01);
          }

          // Apply polarization correction if enabled
          if (polCorrection && polarizationFactor > 0) {
            const twoTheta = parseFloat(xVal) * Math.PI / 180;
            const polCorrFactor = (1 + Math.cos(twoTheta) ** 2 * polarizationFactor) / (1 + polarizationFactor);
            intensity *= polCorrFactor;
          }
        } else {
          // Apply background scaling and offset
          intensity = intensity * bgScalingFactor + bgOffset;
        }

        // Add small noise for realism
        const noise = (Math.random() - 0.5) * 0.5;
        y.push(Math.max(0, intensity + noise));
      }

      return { x, y };
    };

    // Generate corrected data (sample - scaled background)
    const generateCorrectedData = (sampleBase, bgBase, detectorIndex) => {
      const numPoints = 50;
      const x = [];
      const y = [];

      for (let i = 0; i < numPoints; i++) {
        const xVal = (i * 0.5 + twoThetaShift).toFixed(2);
        x.push(xVal);

        // Interpolate base values
        const baseIndex = (i / numPoints) * (sampleBase.length - 1);
        const lowerIndex = Math.floor(baseIndex);
        const upperIndex = Math.min(lowerIndex + 1, sampleBase.length - 1);
        const fraction = baseIndex - lowerIndex;

        const sampleIntensity = (sampleBase[lowerIndex] * (1 - fraction) + sampleBase[upperIndex] * fraction) * 100;
        const bgIntensity = (bgBase[lowerIndex] * (1 - fraction) + bgBase[upperIndex] * fraction) * 100;

        // Apply sample corrections
        let correctedSample = sampleIntensity * ((sampleDensity / 5.0) || 1.0);
        if (massAttenCoeff > 0) {
          correctedSample *= Math.exp(-massAttenCoeff * 0.01);
        }

        // Subtract scaled background with offset
        const correctedBg = bgIntensity * bgScalingFactor + bgOffset;
        let intensity = correctedSample - correctedBg;

        // Apply polarization correction if enabled
        if (polCorrection && polarizationFactor > 0) {
          const twoTheta = parseFloat(xVal) * Math.PI / 180;
          const polCorrFactor = (1 + Math.cos(twoTheta) ** 2 * polarizationFactor) / (1 + polarizationFactor);
          intensity *= polCorrFactor;
        }

        const noise = (Math.random() - 0.5) * 0.3;
        y.push(Math.max(0, intensity + noise));
      }

      return { x, y };
    };

    // Generate S(Q) data with proper Q conversion
    const generateSQData = (sampleBase, bgBase, detectorIndex) => {
      const numPoints = 50;
      const x = [];
      const y = [];
      const incidentEnergy = parseFloat(paraData?.incidentEnergy) || 61.332; // keV default
      const wavelength = 12.398 / incidentEnergy; // Angstroms

      for (let i = 0; i < numPoints; i++) {
        const twoTheta = (i * 0.5 + twoThetaShift) * Math.PI / 180;
        const Q = (4 * Math.PI / wavelength) * Math.sin(twoTheta / 2);
        x.push(Q.toFixed(3));

        // Simulate S(Q) oscillating around 1
        const baseIndex = (i / numPoints) * (sampleBase.length - 1);
        const lowerIndex = Math.floor(baseIndex);
        const upperIndex = Math.min(lowerIndex + 1, sampleBase.length - 1);
        const fraction = baseIndex - lowerIndex;
        const baseVal = sampleBase[lowerIndex] * (1 - fraction) + sampleBase[upperIndex] * fraction;

        // S(Q) oscillates around 1 with amplitude influenced by sample properties
        const amplitude = 0.3 * (sampleDensity / 5.0 || 1.0);
        let sq = 1.0 + amplitude * Math.sin(Q * 2 + detectorIndex * 0.2) * baseVal / 0.3;

        // Apply element-based modulation
        if (baseData.elementFactor) {
          sq *= (0.8 + 0.4 * baseData.elementFactor);
        }

        const noise = (Math.random() - 0.5) * 0.05;
        y.push(Math.max(0.5, sq + noise));
      }

      return { x, y };
    };

    // Generate G(r) data with proper r-space
    const generateGRData = (sampleBase, detectorIndex) => {
      const numPoints = 50;
      const x = [];
      const y = [];
      const rMax = parseFloat(config.rRangeMax) || 10;
      const rMin = parseFloat(config.rRangeMin) || 0;
      const rRange = rMax - rMin || 10;

      for (let i = 0; i < numPoints; i++) {
        const r = rMin + (i / numPoints) * rRange;
        x.push(r.toFixed(3));

        // G(r) shows peaks at characteristic distances
        // Influenced by element composition
        let gr = 0;

        // First coordination shell peak (around 2-3 Angstroms)
        const firstPeakPos = 2.5 + (baseData.elementFactor - 1) * 0.3;
        const firstPeakWidth = 0.3;
        gr += 1.5 * Math.exp(-((r - firstPeakPos) ** 2) / (2 * firstPeakWidth ** 2));

        // Second coordination shell
        const secondPeakPos = 4.5 + (baseData.elementFactor - 1) * 0.5;
        gr += 0.8 * Math.exp(-((r - secondPeakPos) ** 2) / (2 * 0.4 ** 2));

        // Third coordination shell
        const thirdPeakPos = 6.5;
        gr += 0.4 * Math.exp(-((r - thirdPeakPos) ** 2) / (2 * 0.5 ** 2));

        // Density normalization affects baseline
        const densityFactor = (sampleDensity / 5.0) || 1.0;
        gr *= densityFactor;

        // Detector variation
        gr *= (1.0 + 0.05 * (detectorIndex - 3));

        const noise = (Math.random() - 0.5) * 0.08;
        y.push(gr + noise);
      }

      return { x, y };
    };

    // Soft colors for detectors
    const detectorColors = {
      sample: [
        "#f97316", // Det1 - Soft Orange
        "#22c55e", // Det2 - Soft Green
        "#06b6d4", // Det3 - Soft Cyan
        "#3b82f6", // Det4 - Soft Blue
        "#a855f7", // Det5 - Soft Purple
        "#ef4444", // Det6 - Soft Red
        "#84cc16", // Det7 - Soft Lime
      ],
      bg: [
        "#fdba74", // Det1 - Light Orange
        "#86efac", // Det2 - Light Green
        "#67e8f9", // Det3 - Light Cyan
        "#93c5fd", // Det4 - Light Blue
        "#d8b4fe", // Det5 - Light Purple
        "#fca5a5", // Det6 - Light Red
        "#bef264", // Det7 - Light Lime
      ],
    };

    switch (activeVizTab) {
      case "raw-data":
        // Generate series for detectors (Sample + BG) based on PARA data
        const rawDataSeries = [];

        // Add Sample detector series
        for (let i = 0; i < numDetectors; i++) {
          rawDataSeries.push({
            name: `Sample Det${i + 1}`,
            color: detectorColors.sample[i],
            data: generateDataWithConfig(baseData.sampleBase[i], true, i),
            showArea: false,
          });
        }

        // Add BG detector series
        for (let i = 0; i < numDetectors; i++) {
          rawDataSeries.push({
            name: `BG Det${i + 1}`,
            color: detectorColors.bg[i],
            data: generateDataWithConfig(baseData.bgBase[i], false, i),
            showArea: false,
          });
        }

        return {
          title: `RAW Data: Sample + Background${compositionSuffix}`,
          yLabel: "Intensity (a.u.)",
          xLabel: `2θ (degree)${twoThetaShift !== 0 ? ` [shifted ${twoThetaShift > 0 ? '+' : ''}${twoThetaShift}°]` : ''}`,
          series: rawDataSeries,
        };
      case "corrected":
        // Generate corrected intensity series for all detectors
        const correctedSeries = [];
        for (let i = 0; i < numDetectors; i++) {
          correctedSeries.push({
            name: `Corrected Det${i + 1}`,
            color: detectorColors.sample[i],
            data: generateCorrectedData(baseData.sampleBase[i], baseData.bgBase[i], i),
            showArea: false,
          });
        }
        return {
          title: `Corrected Intensity${compositionSuffix}`,
          yLabel: "I(Q)",
          xLabel: "Q (Å⁻¹)",
          series: correctedSeries,
        };
      case "sq":
        // Generate S(Q) series for all detectors
        const sqSeries = [];
        for (let i = 0; i < numDetectors; i++) {
          sqSeries.push({
            name: `S(Q) Det${i + 1}`,
            color: detectorColors.sample[i],
            data: generateSQData(baseData.sampleBase[i], baseData.bgBase[i], i),
            showArea: false,
          });
        }
        return {
          title: `Structure Factor S(Q)${compositionSuffix}`,
          yLabel: "S(Q)",
          xLabel: "Q (Å⁻¹)",
          series: sqSeries,
        };
      case "gr":
        // Generate G(r) series for all detectors
        const grSeries = [];
        for (let i = 0; i < numDetectors; i++) {
          grSeries.push({
            name: `G(r) Det${i + 1}`,
            color: detectorColors.sample[i],
            data: generateGRData(baseData.sampleBase[i], i),
            showArea: false,
          });
        }
        return {
          title: `Pair Distribution G(r)${compositionSuffix}`,
          yLabel: "G(r)",
          xLabel: "r (Å)",
          series: grSeries,
        };
      default:
        return {
          title: "Raw Data",
          yLabel: "Intensity",
          xLabel: "2θ",
          series: [],
        };
    }
  };

  const graphConfig = useMemo(() => getGraphConfig(), [activeVizTab, currentSession, config]);

  return (
    <div
      className="flex flex-col bg-gray-50"
      style={{ height: "calc(100vh - 73px)" }}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4  bg-white border-b border-gray-200">
        {/* Session Tabs with max 70% width and scroll */}
        <div className="flex items-center gap-2 max-w-[70%] py-2.5">
          {/* Left Arrow */}
          {showLeftArrow && (
            <button
              type="button"
              onClick={scrollSessionsLeft}
              className="flex-shrink-0 w-7 h-7 flex items-center justify-center bg-white border border-gray-300 rounded-full hover:bg-gray-100 transition-colors shadow-sm"
            >
              <ChevronLeft className="w-4 h-4 text-gray-600" />
            </button>
          )}

          {/* Scrollable Container */}
          <div
            ref={sessionScrollRef}
            onScroll={checkScrollPosition}
            className="flex-1 overflow-x-auto scrollbar-hide pl-1"
            style={{
              scrollbarWidth: "none",
              msOverflowStyle: "none",
            }}
          >
            <div className="flex items-center gap-2">
              {sessions.map((session) => (
                <div
                  key={session.id}
                  onClick={() => setActiveSession(session.id)}
                  className={`group flex items-center gap-2 px-3 py-1.5 rounded-lg cursor-pointer transition-all flex-shrink-0 ${
                    activeSession === session.id
                      ? "bg-[#E83F24]/10 text-[#E83F24] border border-[#E83F24]/30"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200 border border-transparent"
                  }`}
                >
                  <span className="text-sm font-medium whitespace-nowrap">
                    {session.filename}
                  </span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleCloseSession(session.id);
                    }}
                    className={`p-0.5 rounded transition-colors ${
                      activeSession === session.id
                        ? "hover:bg-[#E83F24]/20 text-[#E83F24]/60 hover:text-[#E83F24]"
                        : "hover:bg-gray-300 text-gray-400 hover:text-gray-600"
                    }`}
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Right Arrow */}
          {showRightArrow && (
            <button
              type="button"
              onClick={scrollSessionsRight}
              className="flex-shrink-0 w-7 h-7 flex items-center justify-center bg-white border border-gray-300 rounded-full hover:bg-gray-100 transition-colors shadow-sm"
            >
              <ChevronRight className="w-4 h-4 text-gray-600" />
            </button>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 py-2.5 border-l border-gray-300 pl-4">
          <Button
            variant="outline"
            size="sm"
            onClick={handleAddFileClick}
            className="!text-sm"
          >
            Add File
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="!text-sm"
            disabled={!hasFileAdded}
          >
            Save Stage
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="!text-sm"
            disabled={!hasFileAdded}
          >
            Save Recipe
          </Button>
          <div className="flex">
            <Button
              variant="primary"
              size="sm"
              className="!text-sm !rounded-l-lg !rounded-r-none"
              disabled={!hasFileAdded}
            >
              Save File
            </Button>
            <DropdownMenu.Root>
              <DropdownMenu.Trigger asChild>
                <button
                  className={`flex items-center justify-center px-2 py-1.5 rounded-r-lg transition-colors focus:outline-none border-l border-white/20 ${
                    hasFileAdded
                      ? "bg-[#c4321d] text-white hover:bg-[#a82a18]"
                      : "bg-gray-300 text-gray-500 cursor-not-allowed"
                  }`}
                  disabled={!hasFileAdded}
                >
                  <ChevronDown className="w-4 h-4" />
                </button>
              </DropdownMenu.Trigger>
              <DropdownMenu.Portal>
                <DropdownMenu.Content
                  className="min-w-[140px] bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-50"
                  sideOffset={5}
                  align="end"
                >
                  <div className="px-3 py-2 space-y-2">
                    <label className="flex items-center gap-2 cursor-pointer select-none">
                      <Checkbox.Root
                        checked={config.saveSQ}
                        onCheckedChange={(checked) =>
                          updateConfig("saveSQ", checked)
                        }
                        className="w-4 h-4 rounded border border-gray-300 bg-white data-[state=checked]:bg-[#E83F24] data-[state=checked]:border-[#E83F24] flex items-center justify-center flex-shrink-0 transition-colors"
                      >
                        <Checkbox.Indicator>
                          <Check className="w-3 h-3 text-white" />
                        </Checkbox.Indicator>
                      </Checkbox.Root>
                      <span className="text-sm text-gray-700">S(Q)</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer select-none">
                      <Checkbox.Root
                        checked={config.saveGR}
                        onCheckedChange={(checked) =>
                          updateConfig("saveGR", checked)
                        }
                        className="w-4 h-4 rounded border border-gray-300 bg-white data-[state=checked]:bg-[#E83F24] data-[state=checked]:border-[#E83F24] flex items-center justify-center flex-shrink-0 transition-colors"
                      >
                        <Checkbox.Indicator>
                          <Check className="w-3 h-3 text-white" />
                        </Checkbox.Indicator>
                      </Checkbox.Root>
                      <span className="text-sm text-gray-700">G(r)</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer select-none">
                      <Checkbox.Root
                        checked={config.saveRDF}
                        onCheckedChange={(checked) =>
                          updateConfig("saveRDF", checked)
                        }
                        className="w-4 h-4 rounded border border-gray-300 bg-white data-[state=checked]:bg-[#E83F24] data-[state=checked]:border-[#E83F24] flex items-center justify-center flex-shrink-0 transition-colors"
                      >
                        <Checkbox.Indicator>
                          <Check className="w-3 h-3 text-white" />
                        </Checkbox.Indicator>
                      </Checkbox.Root>
                      <span className="text-sm text-gray-700">RDF</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer select-none">
                      <Checkbox.Root
                        checked={config.saveTR}
                        onCheckedChange={(checked) =>
                          updateConfig("saveTR", checked)
                        }
                        className="w-4 h-4 rounded border border-gray-300 bg-white data-[state=checked]:bg-[#E83F24] data-[state=checked]:border-[#E83F24] flex items-center justify-center flex-shrink-0 transition-colors"
                      >
                        <Checkbox.Indicator>
                          <Check className="w-3 h-3 text-white" />
                        </Checkbox.Indicator>
                      </Checkbox.Root>
                      <span className="text-sm text-gray-700">T(r)</span>
                    </label>
                  </div>
                </DropdownMenu.Content>
              </DropdownMenu.Portal>
            </DropdownMenu.Root>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Panel - Configuration */}
        <div className="w-[440px] flex flex-col bg-white border-r border-gray-200 overflow-hidden">
          {/* Section Header */}
          <div className="flex-shrink-0 px-4 py-4 border-b border-gray-200">
            <h2 className="text-base font-semibold text-gray-800">
              Configuration Settings
            </h2>
          </div>

          <div className="flex-1 min-h-0 overflow-hidden">
            <SimpleBar style={{ height: "100%" }}>
              <fieldset
                disabled={!hasFileAdded}
                className="disabled:opacity-60"
              >
                <Accordion.Root
                  type="multiple"
                  value={openSections}
                  onValueChange={setOpenSections}
                  className="pb-4"
                >
                  {/* Sample Parameters */}
                  <AccordionSection
                    value="sample-params"
                    icon={Beaker}
                    title="Corrections"
                  >
                    <div className="space-y-5">
                      {/* Sample Properties - 2x2 Grid */}
                      <div>
                        <SectionLabel>Sample Properties</SectionLabel>
                        <div className="grid grid-cols-2 gap-4">
                          <InputField
                            label="Sample Density"
                            value={config.sampleDensity}
                            onChange={(e) =>
                              updateConfig("sampleDensity", e.target.value)
                            }
                            tooltip="Mass density of the sample"
                          />
                          <InputField
                            label="Mass Atten. Coeff."
                            value={config.massAttenCoeff}
                            onChange={(e) =>
                              updateConfig("massAttenCoeff", e.target.value)
                            }
                            tooltip="Mass attenuation coefficient"
                          />
                          <InputField
                            label="Polarization Factor"
                            value={config.polarizationFactor}
                            onChange={(e) =>
                              updateConfig("polarizationFactor", e.target.value)
                            }
                            tooltip="X-ray polarization correction"
                          />
                          <div className="flex items-center pt-6">
                            <CheckboxField
                              id="polCorrection"
                              checked={config.polCorrection}
                              onChange={(checked) =>
                                updateConfig("polCorrection", checked)
                              }
                              label="Polarization Corr."
                            />
                          </div>
                          <InputField
                            label="B.G. scaling factor"
                            value={config.bgScalingFactor}
                            onChange={(e) =>
                              updateConfig("bgScalingFactor", e.target.value)
                            }
                            tooltip="Background scaling factor"
                          />
                          <InputField
                            label="B.G. offset"
                            value={config.bgOffset}
                            onChange={(e) =>
                              updateConfig("bgOffset", e.target.value)
                            }
                            tooltip="Background offset"
                          />
                          <InputField
                            label="2Theta shift"
                            value={config.twoThetaShift}
                            onChange={(e) =>
                              updateConfig("twoThetaShift", e.target.value)
                            }
                            unit="°"
                            tooltip="2Theta angle shift correction"
                          />
                        </div>
                      </div>

                      {/* Absorption, Polarization & BG Correction Button */}
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-9"
                        fullWidth
                      >
                        Absorption, Polarization & BG Correction
                      </Button>

                      {/* Data Processing */}
                      <div>
                        <SectionLabel>Data Processing</SectionLabel>
                        <div className="grid grid-cols-2 gap-3">
                          <Button variant="outline" size="sm" className="h-9">
                            Smoothing
                          </Button>
                          <Button variant="outline" size="sm" className="h-9">
                            Combine Data
                          </Button>
                        </div>
                      </div>
                    </div>
                  </AccordionSection>

                  {/* S(Q) Calculation */}
                  <AccordionSection
                    value="sq-calc"
                    icon={Activity}
                    title="S(Q) Calculation"
                  >
                    <div className="space-y-5">
                      {/* Normalization - 2x2 Grid */}
                      <div>
                        <SectionLabel>Normalization</SectionLabel>
                        <div className="grid grid-cols-2 gap-4">
                          <InputField
                            label="Normalization Factor"
                            value={config.normFactor}
                            onChange={(e) =>
                              updateConfig("normFactor", e.target.value)
                            }
                            disabled={config.autoNorm}
                          />
                          <div className="flex items-center pt-6">
                            <CheckboxField
                              id="autoNorm"
                              checked={config.autoNorm}
                              onChange={(checked) =>
                                updateConfig("autoNorm", checked)
                              }
                              label="Auto Normalization"
                            />
                          </div>
                          <InputField
                            label="Recoil Factor"
                            value={config.recoilFactor}
                            onChange={(e) =>
                              updateConfig("recoilFactor", e.target.value)
                            }
                          />
                          <InputField
                            label="Dumping Coeff"
                            value={config.dumpCoeff}
                            onChange={(e) =>
                              updateConfig("dumpCoeff", e.target.value)
                            }
                          />
                          <RangeInput
                            label="Qrange"
                            fromValue={config.fitQMin}
                            toValue={config.fitQMax}
                            onFromChange={(e) =>
                              updateConfig("fitQMin", e.target.value)
                            }
                            onToChange={(e) =>
                              updateConfig("fitQMax", e.target.value)
                            }
                            tooltip="Q range for fitting"
                          />
                          <div className="flex items-center pt-6">
                            <CheckboxField
                              id="subtractCompton"
                              checked={config.subtractCompton}
                              onChange={(checked) =>
                                updateConfig("subtractCompton", checked)
                              }
                              label="Compton Scatt. Corr."
                            />
                          </div>
                        </div>
                      </div>

                      {/* Estimation of S(Q) Button */}
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-9"
                        fullWidth
                      >
                        Estimation of S(Q)
                      </Button>

                      {/* Q Range Settings */}
                      <div>
                        <SectionLabel>Q Range Settings</SectionLabel>
                        <div className="grid grid-cols-2 gap-4">
                          <RangeInput
                            label="Qrange"
                            fromValue={config.qRangeMin}
                            toValue={config.qRangeMax}
                            onFromChange={(e) =>
                              updateConfig("qRangeMin", e.target.value)
                            }
                            onToChange={(e) =>
                              updateConfig("qRangeMax", e.target.value)
                            }
                            tooltip="Q range settings"
                          />
                          <InputField
                            label="Delta-Q"
                            value={config.deltaQ}
                            onChange={(e) =>
                              updateConfig("deltaQ", e.target.value)
                            }
                            unit="Å⁻¹"
                          />
                          <div className="flex items-end">
                            <Button
                              variant="outline"
                              size="sm"
                              className="h-9 w-full"
                            >
                              Set S(Q=0)
                            </Button>
                          </div>
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-9 mt-auto"
                          >
                            Interpolation of S(Q)
                          </Button>
                        </div>
                      </div>
                    </div>
                  </AccordionSection>

                  {/* G(r) Calculation */}
                  <AccordionSection
                    value="gr-calc"
                    icon={BarChart3}
                    title="G(r) Calculation"
                  >
                    <div className="space-y-5">
                      {/* G(r) Settings - 2x2 Grid */}
                      <div>
                        <SectionLabel>Transform Settings</SectionLabel>
                        <div className="grid grid-cols-2 gap-4">
                          <Select
                            label="Window"
                            value={config.windowFunction}
                            onValueChange={(val) =>
                              updateConfig("windowFunction", val)
                            }
                            options={[
                              { value: "lorch", label: "Lorch" },
                              { value: "none", label: "None (Box)" },
                              { value: "welch", label: "Welch" },
                              { value: "cosine", label: "Cosine" },
                            ]}
                          />
                          <RangeInput
                            label="Rrange"
                            fromValue={config.rRangeMin}
                            toValue={config.rRangeMax}
                            onFromChange={(e) =>
                              updateConfig("rRangeMin", e.target.value)
                            }
                            onToChange={(e) =>
                              updateConfig("rRangeMax", e.target.value)
                            }
                            tooltip="R range settings"
                          />
                          <InputField
                            label="Delta-r"
                            value={config.deltaR}
                            onChange={(e) =>
                              updateConfig("deltaR", e.target.value)
                            }
                            unit="Å"
                          />
                          <div className="flex items-end">
                            <Button
                              variant="outline"
                              size="sm"
                              className="h-9 w-full"
                            >
                              Estimation of G(r)
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </AccordionSection>

                  {/* Experimental Density */}
                  <AccordionSection
                    value="density-transform"
                    icon={Waves}
                    title="Experimental Density"
                  >
                    <div className="space-y-5">
                      {/* Density Settings - 2x2 Grid */}
                      <div>
                        <SectionLabel>Density Settings</SectionLabel>
                        <div className="grid grid-cols-2 gap-4">
                          <RadioGroup.Root
                            value={config.densityMode}
                            onValueChange={(val) =>
                              updateConfig("densityMode", val)
                            }
                            className="flex items-center gap-4"
                          >
                            <label className="flex items-center gap-2 cursor-pointer">
                              <RadioGroup.Item
                                value="manual"
                                className="w-4 h-4 rounded-full border border-gray-300 data-[state=checked]:border-[#E83F24] data-[state=checked]:border-4 transition-colors"
                              />
                              <span className="text-sm text-gray-700">
                                Manual
                              </span>
                            </label>
                            <label className="flex items-center gap-2 cursor-pointer">
                              <RadioGroup.Item
                                value="auto"
                                className="w-4 h-4 rounded-full border border-gray-300 data-[state=checked]:border-[#E83F24] data-[state=checked]:border-4 transition-colors"
                              />
                              <span className="text-sm text-gray-700">
                                Auto
                              </span>
                            </label>
                          </RadioGroup.Root>
                          <CheckboxField
                            id="plotDensity"
                            checked={config.plotDensity}
                            onChange={(checked) =>
                              updateConfig("plotDensity", checked)
                            }
                            label="Plot"
                          />
                          <InputField
                            label="Number Density"
                            value={config.numberDensity}
                            onChange={(e) =>
                              updateConfig("numberDensity", e.target.value)
                            }
                            unit="atoms/Å³"
                            disabled={config.densityMode === "auto"}
                          />
                        </div>
                      </div>

                      {/* Transform */}
                      <div>
                        <SectionLabel>Transform</SectionLabel>
                        <div className="grid grid-cols-2 gap-4">
                          <Select
                            label="Transform G(r)"
                            value={config.transformInto}
                            onValueChange={(val) =>
                              updateConfig("transformInto", val)
                            }
                            options={[
                              { value: "gr", label: "g(r)" },
                              { value: "tr", label: "T(r)" },
                              { value: "rdf", label: "RDF" },
                            ]}
                          />
                        </div>
                      </div>

                      {/* Coordinate Number Fit */}
                      <div>
                        <SectionLabel>Coordinate Number Fit</SectionLabel>
                        <div className="grid grid-cols-2 gap-4">
                          <CheckboxField
                            id="includeBaseline"
                            checked={config.includeBaseline}
                            onChange={(checked) =>
                              updateConfig("includeBaseline", checked)
                            }
                            label="Include Baseline"
                          />
                          <CheckboxField
                            id="firstRange"
                            checked={config.firstRange}
                            onChange={(checked) =>
                              updateConfig("firstRange", checked)
                            }
                            label="First range"
                          />
                          <div className="flex items-end">
                            <Button
                              variant="outline"
                              size="sm"
                              className="h-9 w-full"
                            >
                              Set g(r) to zero
                            </Button>
                          </div>
                          <RangeInput
                            label="Range"
                            fromValue={config.coordRangeMin}
                            toValue={config.coordRangeMax}
                            onFromChange={(e) =>
                              updateConfig("coordRangeMin", e.target.value)
                            }
                            onToChange={(e) =>
                              updateConfig("coordRangeMax", e.target.value)
                            }
                          />
                          <div className="col-span-2">
                            <Button
                              variant="outline"
                              size="sm"
                              className="h-9"
                              fullWidth
                            >
                              Transform G(r) -&gt; S(Q)
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </AccordionSection>
                </Accordion.Root>
              </fieldset>

              {/* Action Button */}
              <div className="px-4 py-4">
                <Button
                  variant="outline"
                  size="md"
                  fullWidth
                  disabled={!hasFileAdded}
                >
                  Set S(Q) as initial
                </Button>
              </div>
            </SimpleBar>
          </div>

          {/* Footer - Fixed */}
          <div className="flex-shrink-0 p-3 border-t border-gray-200 bg-white shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
            <Button
              variant="primary"
              size="md"
              fullWidth
              disabled={!hasConfigChanged}
            >
              Submit
            </Button>
          </div>
        </div>

        {/* Right Panel - Visualization */}
        <div
          className={`flex-1 flex flex-col p-3 min-w-0 relative ${
            !hasFileAdded ? "opacity-50" : ""
          }`}
        >
          {/* Disabled Overlay */}
          {!hasFileAdded && (
            <div className="absolute inset-0 z-10 cursor-not-allowed" />
          )}
          {/* Tabs */}
          <div className="inline-flex items-center bg-gray-100 border border-gray-200 gap-1 p-1 rounded-lg mb-3">
            {[
              { id: "raw-data", label: "Raw Data" },
              { id: "corrected", label: "Corrected" },
              { id: "sq", label: "S(Q)" },
              { id: "gr", label: "G(r)" },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveVizTab(tab.id)}
                disabled={!hasFileAdded}
                className={`px-4 py-1.5 text-sm font-medium rounded-md transition-all ${
                  activeVizTab === tab.id
                    ? "bg-[#E83F24] text-white shadow-sm"
                    : "text-gray-600 hover:text-gray-800 hover:bg-gray-200"
                } ${!hasFileAdded ? "cursor-not-allowed" : ""}`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Graph */}
          <div className="flex-1">
            {hasFileAdded ? (
              <GraphCard
                title={graphConfig.title}
                yLabel={graphConfig.yLabel}
                xLabel={graphConfig.xLabel}
                series={graphConfig.series}
              />
            ) : (
              <div className="h-full bg-white rounded-xl border border-gray-200 flex items-center justify-center">
                <p className="text-gray-700 text-2xl">
                  Add a file to view chart
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Help Button */}
      <button className="fixed bottom-6 right-6 w-10 h-10 bg-gray-800 text-white rounded-full flex items-center justify-center shadow-lg hover:bg-gray-700 transition-all text-sm font-medium">
        ?
      </button>

      {/* Add File Dialog */}
      <AddFileDialog
        open={isAddFileDialogOpen}
        onOpenChange={setIsAddFileDialogOpen}
        onFileSelect={handleFileSelect}
      />
    </div>
  );
};

export default Preprocessing;
