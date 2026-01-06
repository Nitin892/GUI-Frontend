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

// Geometry type mapping
const geometryTypeMap = {
  1: "flat-plate",
  2: "cylindrical",
  21: "cylindrical-raytracing",
};

/**
 * Parse a PARA file content and extract configuration data
 * @param {string} content - The raw content of the PARA file
 * @returns {object} Parsed configuration object
 */
export const parseParaFile = (content) => {
  const lines = content.split("\n").map((line) => line.trim());
  const result = {
    // Detector configuration
    numberOfFiles: 1,
    numberOfMultidetectors: 0,
    shiftValues: [],
    multiplyCoefficient: null,

    // File names
    signalFileName: "",
    backgroundFileName: "",

    // Elements/Composition
    numberOfElements: 0,
    elements: [], // Array of { atomicNumber, symbol, concentration, muRho, df, ddf }

    // Experiment parameters
    incidentEnergy: "",
    sampleDensity: "",
    geometryType: "",
    thicknessDiameter: "",
    totalMassAtten: "",
    polarizationFactor: "",

    // Raw data for potential chart display
    rawContent: content,
  };

  let currentSection = null;
  let elementCount = 0;
  let elementsToRead = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    // Skip empty lines
    if (!line) continue;

    // Check for comment/section markers
    if (line.startsWith("//")) {
      const lowerLine = line.toLowerCase();

      if (lowerLine.includes("num of data") || lowerLine.includes("num of multidetectors")) {
        currentSection = "detector";
      } else if (lowerLine.includes("signal and background file name")) {
        currentSection = "files";
      } else if (lowerLine.includes("number of element species")) {
        currentSection = "elementCount";
      } else if (lowerLine.includes("atomic number") && lowerLine.includes("concentration")) {
        currentSection = "elements";
      } else if (lowerLine.includes("incident energy")) {
        currentSection = "energy";
      } else if (lowerLine.includes("density of sample")) {
        currentSection = "density";
      } else if (lowerLine.includes("flat plate") || lowerLine.includes("cylindrical")) {
        currentSection = "geometry";
      } else if (lowerLine.includes("total mass attenuation")) {
        currentSection = "massAtten";
      } else if (lowerLine.includes("polarization factor")) {
        currentSection = "polarization";
      }
      continue;
    }

    // Parse data based on current section
    switch (currentSection) {
      case "detector": {
        const parts = line.split(/\s+/).filter(Boolean);
        if (parts.length >= 2) {
          result.numberOfFiles = parseInt(parts[0], 10) || 1;
          result.numberOfMultidetectors = parseInt(parts[1], 10) || 0;

          // Extract shift values (starting from index 2)
          if (result.numberOfMultidetectors > 0 && parts.length > 2) {
            for (let j = 2; j < 2 + result.numberOfMultidetectors + 1 && j < parts.length; j++) {
              result.shiftValues.push(parseFloat(parts[j]) || 0);
            }
          }

          // Check for multiply coefficient (last value if present)
          if (parts.length > 2 + result.numberOfMultidetectors + 1) {
            result.multiplyCoefficient = parseFloat(parts[parts.length - 1]);
          }
        }
        currentSection = null;
        break;
      }

      case "files": {
        const parts = line.split(/\s+/).filter(Boolean);
        if (parts.length >= 1) {
          result.signalFileName = parts[0] || "";
        }
        if (parts.length >= 2) {
          result.backgroundFileName = parts[1] || "";
        }
        currentSection = null;
        break;
      }

      case "elementCount": {
        result.numberOfElements = parseInt(line, 10) || 0;
        elementsToRead = result.numberOfElements;
        currentSection = null;
        break;
      }

      case "elements": {
        if (elementCount < elementsToRead) {
          const parts = line.split(/\s+/).filter(Boolean);
          if (parts.length >= 2) {
            const atomicNumber = parseInt(parts[0], 10);
            const concentration = parseFloat(parts[1]) || 0;
            const muRho = parts[2] ? parseFloat(parts[2]) : null;
            const df = parts[3] ? parseFloat(parts[3]) : null;
            const ddf = parts[4] ? parseFloat(parts[4]) : null;

            result.elements.push({
              atomicNumber,
              symbol: atomicNumberToSymbol[atomicNumber] || `E${atomicNumber}`,
              concentration,
              muRho,
              df,
              ddf,
            });
            elementCount++;
          }

          if (elementCount >= elementsToRead) {
            currentSection = null;
          }
        }
        break;
      }

      case "energy": {
        result.incidentEnergy = parseFloat(line) || "";
        currentSection = null;
        break;
      }

      case "density": {
        result.sampleDensity = parseFloat(line) || "";
        currentSection = null;
        break;
      }

      case "geometry": {
        const parts = line.split(/\s+/).filter(Boolean);
        if (parts.length >= 1) {
          const geoType = parseInt(parts[0], 10);
          result.geometryType = geometryTypeMap[geoType] || "flat-plate";
        }
        if (parts.length >= 2) {
          result.thicknessDiameter = parseFloat(parts[1]) || "";
        }
        currentSection = null;
        break;
      }

      case "massAtten": {
        result.totalMassAtten = parseFloat(line) || "";
        currentSection = null;
        break;
      }

      case "polarization": {
        result.polarizationFactor = parseFloat(line) || "";
        currentSection = null;
        break;
      }
    }
  }

  return result;
};

/**
 * Check if a file is a PARA file based on content
 * @param {string} content - The file content
 * @returns {boolean} True if it appears to be a PARA file
 */
export const isParaFile = (content) => {
  if (!content) return false;

  const lowerContent = content.toLowerCase();
  const paraMarkers = [
    "signal and background file name",
    "number of element species",
    "incident energy",
    "density of sample",
    "atomic number",
    "polarization factor",
  ];

  const matchCount = paraMarkers.filter((marker) =>
    lowerContent.includes(marker)
  ).length;

  return matchCount >= 3;
};

/**
 * Convert parsed PARA data to preprocessing configuration format
 * @param {object} paraData - Parsed PARA file data
 * @returns {object} Configuration object for preprocessing
 */
export const paraDataToConfig = (paraData) => {
  // Calculate total mass attenuation coefficient from elements if not provided
  let calculatedMassAtten = paraData.totalMassAtten;
  if (!calculatedMassAtten && paraData.elements.length > 0) {
    calculatedMassAtten = paraData.elements.reduce((sum, el) => {
      return sum + (el.concentration / 100) * (el.muRho || 0);
    }, 0);
  }

  return {
    // Sample Properties
    sampleDensity: String(paraData.sampleDensity || ""),
    massAttenCoeff: String(calculatedMassAtten || ""),
    polarizationFactor: String(paraData.polarizationFactor || ""),
    polCorrection: parseFloat(paraData.polarizationFactor) !== 0,

    // Background settings
    bgScalingFactor: "1.0",
    bgOffset: "0.0",
    twoThetaShift: "0.0",

    // Elements/Composition
    elements: paraData.elements,
    composition: paraData.elements.map((el) => el.symbol).join(""),
    elementConcentrations: paraData.elements.reduce((acc, el) => {
      acc[el.symbol] = String(el.concentration);
      return acc;
    }, {}),

    // File info
    signalFileName: paraData.signalFileName,
    backgroundFileName: paraData.backgroundFileName,
    numberOfFiles: paraData.numberOfFiles,
    numberOfMultidetectors: paraData.numberOfMultidetectors,
    shiftValues: paraData.shiftValues,

    // Geometry
    geometryType: paraData.geometryType,
    thicknessDiameter: String(paraData.thicknessDiameter || ""),

    // Energy
    incidentEnergy: String(paraData.incidentEnergy || ""),
  };
};

export default parseParaFile;
