import React, { useState, useMemo, useRef, useEffect } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import {
  X,
  Search,
  ChevronLeft,
  ChevronRight,
  Info,
  Grid3X3,
} from "lucide-react";
import SimpleBar from "simplebar-react";
import "simplebar-react/dist/simplebar.min.css";
import Input from "./ui/Input";

// Periodic Table Data
const periodicTableData = [
  {
    symbol: "H",
    name: "Hydrogen",
    number: 1,
    mass: 1.008,
    category: "nonmetal",
    row: 1,
    col: 1,
  },
  {
    symbol: "He",
    name: "Helium",
    number: 2,
    mass: 4.0026,
    category: "noble-gas",
    row: 1,
    col: 18,
  },
  {
    symbol: "Li",
    name: "Lithium",
    number: 3,
    mass: 6.94,
    category: "alkali",
    row: 2,
    col: 1,
  },
  {
    symbol: "Be",
    name: "Beryllium",
    number: 4,
    mass: 9.0122,
    category: "alkaline-earth",
    row: 2,
    col: 2,
  },
  {
    symbol: "B",
    name: "Boron",
    number: 5,
    mass: 10.81,
    category: "metalloid",
    row: 2,
    col: 13,
  },
  {
    symbol: "C",
    name: "Carbon",
    number: 6,
    mass: 12.011,
    category: "nonmetal",
    row: 2,
    col: 14,
  },
  {
    symbol: "N",
    name: "Nitrogen",
    number: 7,
    mass: 14.007,
    category: "nonmetal",
    row: 2,
    col: 15,
  },
  {
    symbol: "O",
    name: "Oxygen",
    number: 8,
    mass: 15.999,
    category: "nonmetal",
    row: 2,
    col: 16,
  },
  {
    symbol: "F",
    name: "Fluorine",
    number: 9,
    mass: 18.998,
    category: "nonmetal",
    row: 2,
    col: 17,
  },
  {
    symbol: "Ne",
    name: "Neon",
    number: 10,
    mass: 20.18,
    category: "noble-gas",
    row: 2,
    col: 18,
  },
  {
    symbol: "Na",
    name: "Sodium",
    number: 11,
    mass: 22.99,
    category: "alkali",
    row: 3,
    col: 1,
  },
  {
    symbol: "Mg",
    name: "Magnesium",
    number: 12,
    mass: 24.305,
    category: "alkaline-earth",
    row: 3,
    col: 2,
  },
  {
    symbol: "Al",
    name: "Aluminum",
    number: 13,
    mass: 26.982,
    category: "post-transition",
    row: 3,
    col: 13,
  },
  {
    symbol: "Si",
    name: "Silicon",
    number: 14,
    mass: 28.085,
    category: "metalloid",
    row: 3,
    col: 14,
  },
  {
    symbol: "P",
    name: "Phosphorus",
    number: 15,
    mass: 30.974,
    category: "nonmetal",
    row: 3,
    col: 15,
  },
  {
    symbol: "S",
    name: "Sulfur",
    number: 16,
    mass: 32.06,
    category: "nonmetal",
    row: 3,
    col: 16,
  },
  {
    symbol: "Cl",
    name: "Chlorine",
    number: 17,
    mass: 35.45,
    category: "nonmetal",
    row: 3,
    col: 17,
  },
  {
    symbol: "Ar",
    name: "Argon",
    number: 18,
    mass: 39.948,
    category: "noble-gas",
    row: 3,
    col: 18,
  },
  {
    symbol: "K",
    name: "Potassium",
    number: 19,
    mass: 39.098,
    category: "alkali",
    row: 4,
    col: 1,
  },
  {
    symbol: "Ca",
    name: "Calcium",
    number: 20,
    mass: 40.078,
    category: "alkaline-earth",
    row: 4,
    col: 2,
  },
  {
    symbol: "Sc",
    name: "Scandium",
    number: 21,
    mass: 44.956,
    category: "transition",
    row: 4,
    col: 3,
  },
  {
    symbol: "Ti",
    name: "Titanium",
    number: 22,
    mass: 47.867,
    category: "transition",
    row: 4,
    col: 4,
  },
  {
    symbol: "V",
    name: "Vanadium",
    number: 23,
    mass: 50.942,
    category: "transition",
    row: 4,
    col: 5,
  },
  {
    symbol: "Cr",
    name: "Chromium",
    number: 24,
    mass: 51.996,
    category: "transition",
    row: 4,
    col: 6,
  },
  {
    symbol: "Mn",
    name: "Manganese",
    number: 25,
    mass: 54.938,
    category: "transition",
    row: 4,
    col: 7,
  },
  {
    symbol: "Fe",
    name: "Iron",
    number: 26,
    mass: 55.845,
    category: "transition",
    row: 4,
    col: 8,
  },
  {
    symbol: "Co",
    name: "Cobalt",
    number: 27,
    mass: 58.933,
    category: "transition",
    row: 4,
    col: 9,
  },
  {
    symbol: "Ni",
    name: "Nickel",
    number: 28,
    mass: 58.693,
    category: "transition",
    row: 4,
    col: 10,
  },
  {
    symbol: "Cu",
    name: "Copper",
    number: 29,
    mass: 63.546,
    category: "transition",
    row: 4,
    col: 11,
  },
  {
    symbol: "Zn",
    name: "Zinc",
    number: 30,
    mass: 65.38,
    category: "transition",
    row: 4,
    col: 12,
  },
  {
    symbol: "Ga",
    name: "Gallium",
    number: 31,
    mass: 69.723,
    category: "post-transition",
    row: 4,
    col: 13,
  },
  {
    symbol: "Ge",
    name: "Germanium",
    number: 32,
    mass: 72.63,
    category: "metalloid",
    row: 4,
    col: 14,
  },
  {
    symbol: "As",
    name: "Arsenic",
    number: 33,
    mass: 74.922,
    category: "metalloid",
    row: 4,
    col: 15,
  },
  {
    symbol: "Se",
    name: "Selenium",
    number: 34,
    mass: 78.971,
    category: "nonmetal",
    row: 4,
    col: 16,
  },
  {
    symbol: "Br",
    name: "Bromine",
    number: 35,
    mass: 79.904,
    category: "nonmetal",
    row: 4,
    col: 17,
  },
  {
    symbol: "Kr",
    name: "Krypton",
    number: 36,
    mass: 83.798,
    category: "noble-gas",
    row: 4,
    col: 18,
  },
  {
    symbol: "Rb",
    name: "Rubidium",
    number: 37,
    mass: 85.468,
    category: "alkali",
    row: 5,
    col: 1,
  },
  {
    symbol: "Sr",
    name: "Strontium",
    number: 38,
    mass: 87.62,
    category: "alkaline-earth",
    row: 5,
    col: 2,
  },
  {
    symbol: "Y",
    name: "Yttrium",
    number: 39,
    mass: 88.906,
    category: "transition",
    row: 5,
    col: 3,
  },
  {
    symbol: "Zr",
    name: "Zirconium",
    number: 40,
    mass: 91.224,
    category: "transition",
    row: 5,
    col: 4,
  },
  {
    symbol: "Nb",
    name: "Niobium",
    number: 41,
    mass: 92.906,
    category: "transition",
    row: 5,
    col: 5,
  },
  {
    symbol: "Mo",
    name: "Molybdenum",
    number: 42,
    mass: 95.95,
    category: "transition",
    row: 5,
    col: 6,
  },
  {
    symbol: "Tc",
    name: "Technetium",
    number: 43,
    mass: 98,
    category: "transition",
    row: 5,
    col: 7,
  },
  {
    symbol: "Ru",
    name: "Ruthenium",
    number: 44,
    mass: 101.07,
    category: "transition",
    row: 5,
    col: 8,
  },
  {
    symbol: "Rh",
    name: "Rhodium",
    number: 45,
    mass: 102.91,
    category: "transition",
    row: 5,
    col: 9,
  },
  {
    symbol: "Pd",
    name: "Palladium",
    number: 46,
    mass: 106.42,
    category: "transition",
    row: 5,
    col: 10,
  },
  {
    symbol: "Ag",
    name: "Silver",
    number: 47,
    mass: 107.87,
    category: "transition",
    row: 5,
    col: 11,
  },
  {
    symbol: "Cd",
    name: "Cadmium",
    number: 48,
    mass: 112.41,
    category: "transition",
    row: 5,
    col: 12,
  },
  {
    symbol: "In",
    name: "Indium",
    number: 49,
    mass: 114.82,
    category: "post-transition",
    row: 5,
    col: 13,
  },
  {
    symbol: "Sn",
    name: "Tin",
    number: 50,
    mass: 118.71,
    category: "post-transition",
    row: 5,
    col: 14,
  },
  {
    symbol: "Sb",
    name: "Antimony",
    number: 51,
    mass: 121.76,
    category: "metalloid",
    row: 5,
    col: 15,
  },
  {
    symbol: "Te",
    name: "Tellurium",
    number: 52,
    mass: 127.6,
    category: "metalloid",
    row: 5,
    col: 16,
  },
  {
    symbol: "I",
    name: "Iodine",
    number: 53,
    mass: 126.9,
    category: "nonmetal",
    row: 5,
    col: 17,
  },
  {
    symbol: "Xe",
    name: "Xenon",
    number: 54,
    mass: 131.29,
    category: "noble-gas",
    row: 5,
    col: 18,
  },
  {
    symbol: "Cs",
    name: "Cesium",
    number: 55,
    mass: 132.91,
    category: "alkali",
    row: 6,
    col: 1,
  },
  {
    symbol: "Ba",
    name: "Barium",
    number: 56,
    mass: 137.33,
    category: "alkaline-earth",
    row: 6,
    col: 2,
  },
  {
    symbol: "La",
    name: "Lanthanum",
    number: 57,
    mass: 138.91,
    category: "lanthanide",
    row: 6,
    col: 3,
  },
  {
    symbol: "Ce",
    name: "Cerium",
    number: 58,
    mass: 140.12,
    category: "lanthanide",
    row: 8,
    col: 4,
  },
  {
    symbol: "Pr",
    name: "Praseodymium",
    number: 59,
    mass: 140.91,
    category: "lanthanide",
    row: 8,
    col: 5,
  },
  {
    symbol: "Nd",
    name: "Neodymium",
    number: 60,
    mass: 144.24,
    category: "lanthanide",
    row: 8,
    col: 6,
  },
  {
    symbol: "Pm",
    name: "Promethium",
    number: 61,
    mass: 145,
    category: "lanthanide",
    row: 8,
    col: 7,
  },
  {
    symbol: "Sm",
    name: "Samarium",
    number: 62,
    mass: 150.36,
    category: "lanthanide",
    row: 8,
    col: 8,
  },
  {
    symbol: "Eu",
    name: "Europium",
    number: 63,
    mass: 151.96,
    category: "lanthanide",
    row: 8,
    col: 9,
  },
  {
    symbol: "Gd",
    name: "Gadolinium",
    number: 64,
    mass: 157.25,
    category: "lanthanide",
    row: 8,
    col: 10,
  },
  {
    symbol: "Tb",
    name: "Terbium",
    number: 65,
    mass: 158.93,
    category: "lanthanide",
    row: 8,
    col: 11,
  },
  {
    symbol: "Dy",
    name: "Dysprosium",
    number: 66,
    mass: 162.5,
    category: "lanthanide",
    row: 8,
    col: 12,
  },
  {
    symbol: "Ho",
    name: "Holmium",
    number: 67,
    mass: 164.93,
    category: "lanthanide",
    row: 8,
    col: 13,
  },
  {
    symbol: "Er",
    name: "Erbium",
    number: 68,
    mass: 167.26,
    category: "lanthanide",
    row: 8,
    col: 14,
  },
  {
    symbol: "Tm",
    name: "Thulium",
    number: 69,
    mass: 168.93,
    category: "lanthanide",
    row: 8,
    col: 15,
  },
  {
    symbol: "Yb",
    name: "Ytterbium",
    number: 70,
    mass: 173.05,
    category: "lanthanide",
    row: 8,
    col: 16,
  },
  {
    symbol: "Lu",
    name: "Lutetium",
    number: 71,
    mass: 174.97,
    category: "lanthanide",
    row: 8,
    col: 17,
  },
  {
    symbol: "Hf",
    name: "Hafnium",
    number: 72,
    mass: 178.49,
    category: "transition",
    row: 6,
    col: 4,
  },
  {
    symbol: "Ta",
    name: "Tantalum",
    number: 73,
    mass: 180.95,
    category: "transition",
    row: 6,
    col: 5,
  },
  {
    symbol: "W",
    name: "Tungsten",
    number: 74,
    mass: 183.84,
    category: "transition",
    row: 6,
    col: 6,
  },
  {
    symbol: "Re",
    name: "Rhenium",
    number: 75,
    mass: 186.21,
    category: "transition",
    row: 6,
    col: 7,
  },
  {
    symbol: "Os",
    name: "Osmium",
    number: 76,
    mass: 190.23,
    category: "transition",
    row: 6,
    col: 8,
  },
  {
    symbol: "Ir",
    name: "Iridium",
    number: 77,
    mass: 192.22,
    category: "transition",
    row: 6,
    col: 9,
  },
  {
    symbol: "Pt",
    name: "Platinum",
    number: 78,
    mass: 195.08,
    category: "transition",
    row: 6,
    col: 10,
  },
  {
    symbol: "Au",
    name: "Gold",
    number: 79,
    mass: 196.97,
    category: "transition",
    row: 6,
    col: 11,
  },
  {
    symbol: "Hg",
    name: "Mercury",
    number: 80,
    mass: 200.59,
    category: "transition",
    row: 6,
    col: 12,
  },
  {
    symbol: "Tl",
    name: "Thallium",
    number: 81,
    mass: 204.38,
    category: "post-transition",
    row: 6,
    col: 13,
  },
  {
    symbol: "Pb",
    name: "Lead",
    number: 82,
    mass: 207.2,
    category: "post-transition",
    row: 6,
    col: 14,
  },
  {
    symbol: "Bi",
    name: "Bismuth",
    number: 83,
    mass: 208.98,
    category: "post-transition",
    row: 6,
    col: 15,
  },
  {
    symbol: "Po",
    name: "Polonium",
    number: 84,
    mass: 209,
    category: "post-transition",
    row: 6,
    col: 16,
  },
  {
    symbol: "At",
    name: "Astatine",
    number: 85,
    mass: 210,
    category: "post-transition",
    row: 6,
    col: 17,
  },
  {
    symbol: "Rn",
    name: "Radon",
    number: 86,
    mass: 222,
    category: "noble-gas",
    row: 6,
    col: 18,
  },
  {
    symbol: "Fr",
    name: "Francium",
    number: 87,
    mass: 223,
    category: "alkali",
    row: 7,
    col: 1,
  },
  {
    symbol: "Ra",
    name: "Radium",
    number: 88,
    mass: 226,
    category: "alkaline-earth",
    row: 7,
    col: 2,
  },
  {
    symbol: "Ac",
    name: "Actinium",
    number: 89,
    mass: 227,
    category: "actinide",
    row: 7,
    col: 3,
  },
  {
    symbol: "Th",
    name: "Thorium",
    number: 90,
    mass: 232.04,
    category: "actinide",
    row: 9,
    col: 4,
  },
  {
    symbol: "Pa",
    name: "Protactinium",
    number: 91,
    mass: 231.04,
    category: "actinide",
    row: 9,
    col: 5,
  },
  {
    symbol: "U",
    name: "Uranium",
    number: 92,
    mass: 238.03,
    category: "actinide",
    row: 9,
    col: 6,
  },
  {
    symbol: "Np",
    name: "Neptunium",
    number: 93,
    mass: 237,
    category: "actinide",
    row: 9,
    col: 7,
  },
  {
    symbol: "Pu",
    name: "Plutonium",
    number: 94,
    mass: 244,
    category: "actinide",
    row: 9,
    col: 8,
  },
  {
    symbol: "Am",
    name: "Americium",
    number: 95,
    mass: 243,
    category: "actinide",
    row: 9,
    col: 9,
  },
  {
    symbol: "Cm",
    name: "Curium",
    number: 96,
    mass: 247,
    category: "actinide",
    row: 9,
    col: 10,
  },
  {
    symbol: "Bk",
    name: "Berkelium",
    number: 97,
    mass: 247,
    category: "actinide",
    row: 9,
    col: 11,
  },
  {
    symbol: "Cf",
    name: "Californium",
    number: 98,
    mass: 251,
    category: "actinide",
    row: 9,
    col: 12,
  },
  {
    symbol: "Es",
    name: "Einsteinium",
    number: 99,
    mass: 252,
    category: "actinide",
    row: 9,
    col: 13,
  },
  {
    symbol: "Fm",
    name: "Fermium",
    number: 100,
    mass: 257,
    category: "actinide",
    row: 9,
    col: 14,
  },
  {
    symbol: "Md",
    name: "Mendelevium",
    number: 101,
    mass: 258,
    category: "actinide",
    row: 9,
    col: 15,
  },
  {
    symbol: "No",
    name: "Nobelium",
    number: 102,
    mass: 259,
    category: "actinide",
    row: 9,
    col: 16,
  },
  {
    symbol: "Lr",
    name: "Lawrencium",
    number: 103,
    mass: 266,
    category: "actinide",
    row: 9,
    col: 17,
  },
  {
    symbol: "Rf",
    name: "Rutherfordium",
    number: 104,
    mass: 267,
    category: "transition",
    row: 7,
    col: 4,
  },
  {
    symbol: "Db",
    name: "Dubnium",
    number: 105,
    mass: 268,
    category: "transition",
    row: 7,
    col: 5,
  },
  {
    symbol: "Sg",
    name: "Seaborgium",
    number: 106,
    mass: 269,
    category: "transition",
    row: 7,
    col: 6,
  },
  {
    symbol: "Bh",
    name: "Bohrium",
    number: 107,
    mass: 270,
    category: "transition",
    row: 7,
    col: 7,
  },
  {
    symbol: "Hs",
    name: "Hassium",
    number: 108,
    mass: 277,
    category: "transition",
    row: 7,
    col: 8,
  },
  {
    symbol: "Mt",
    name: "Meitnerium",
    number: 109,
    mass: 278,
    category: "unknown",
    row: 7,
    col: 9,
  },
  {
    symbol: "Ds",
    name: "Darmstadtium",
    number: 110,
    mass: 281,
    category: "unknown",
    row: 7,
    col: 10,
  },
  {
    symbol: "Rg",
    name: "Roentgenium",
    number: 111,
    mass: 282,
    category: "unknown",
    row: 7,
    col: 11,
  },
  {
    symbol: "Cn",
    name: "Copernicium",
    number: 112,
    mass: 285,
    category: "unknown",
    row: 7,
    col: 12,
  },
  {
    symbol: "Nh",
    name: "Nihonium",
    number: 113,
    mass: 286,
    category: "unknown",
    row: 7,
    col: 13,
  },
  {
    symbol: "Fl",
    name: "Flerovium",
    number: 114,
    mass: 289,
    category: "unknown",
    row: 7,
    col: 14,
  },
  {
    symbol: "Mc",
    name: "Moscovium",
    number: 115,
    mass: 290,
    category: "unknown",
    row: 7,
    col: 15,
  },
  {
    symbol: "Lv",
    name: "Livermorium",
    number: 116,
    mass: 293,
    category: "unknown",
    row: 7,
    col: 16,
  },
  {
    symbol: "Ts",
    name: "Tennessine",
    number: 117,
    mass: 294,
    category: "unknown",
    row: 7,
    col: 17,
  },
  {
    symbol: "Og",
    name: "Oganesson",
    number: 118,
    mass: 294,
    category: "unknown",
    row: 7,
    col: 18,
  },
];

// Helper function to get category color
const getCategoryColor = (category) => {
  const colors = {
    alkali: "bg-[#d4f4d4] hover:bg-[#c0ecc0] border-[#a8e0a8]",
    "alkaline-earth": "bg-[#fff4c4] hover:bg-[#ffecaa] border-[#ffe090]",
    transition: "bg-[#a8d4f0] hover:bg-[#90c4e8] border-[#78b8e0]",
    "post-transition": "bg-[#a0d4a0] hover:bg-[#8cc88c] border-[#78bc78]",
    metalloid: "bg-[#fff4c4] hover:bg-[#ffecaa] border-[#ffe090]",
    nonmetal: "bg-[#d8b4e8] hover:bg-[#cca0e0] border-[#c090d8]",
    "noble-gas": "bg-[#ffb0b0] hover:bg-[#ff9090] border-[#ff7070]",
    lanthanide: "bg-[#f4d4e8] hover:bg-[#ecc0dc] border-[#e4acd0]",
    actinide: "bg-[#ffc890] hover:bg-[#ffb870] border-[#ffa850]",
    unknown: "bg-[#e0e0e0] hover:bg-[#d0d0d0] border-[#c0c0c0]",
  };
  return colors[category] || "bg-gray-100 hover:bg-gray-200 border-gray-300";
};

// Helper function to get darker category color for file-preselected elements
const getDarkerCategoryColor = (category) => {
  const colors = {
    alkali: "bg-[#6cc06c] hover:bg-[#5cb05c] border-[#4ca04c]",
    "alkaline-earth": "bg-[#e6c040] hover:bg-[#d4b030] border-[#c4a020]",
    transition: "bg-[#4a9cd0] hover:bg-[#3a8cc0] border-[#2a7cb0]",
    "post-transition": "bg-[#4ca04c] hover:bg-[#3c903c] border-[#2c802c]",
    metalloid: "bg-[#e6c040] hover:bg-[#d4b030] border-[#c4a020]",
    nonmetal: "bg-[#a060c0] hover:bg-[#9050b0] border-[#8040a0]",
    "noble-gas": "bg-[#e05050] hover:bg-[#d04040] border-[#c03030]",
    lanthanide: "bg-[#d080b0] hover:bg-[#c070a0] border-[#b06090]",
    actinide: "bg-[#e08020] hover:bg-[#d07010] border-[#c06000]",
    unknown: "bg-[#909090] hover:bg-[#808080] border-[#707070]",
  };
  return colors[category] || "bg-gray-400 hover:bg-gray-500 border-gray-600";
};

// Helper function to get text colors for darker backgrounds (file-preselected elements)
const getDarkerCategoryTextColor = (category) => {
  const textColors = {
    alkali: {
      number: "text-white/80",
      symbol: "text-white",
      name: "text-white/80",
    },
    "alkaline-earth": {
      number: "text-[#4a3500]",
      symbol: "text-[#3a2500]",
      name: "text-[#4a3500]",
    },
    transition: {
      number: "text-white/80",
      symbol: "text-white",
      name: "text-white/80",
    },
    "post-transition": {
      number: "text-white/80",
      symbol: "text-white",
      name: "text-white/80",
    },
    metalloid: {
      number: "text-[#4a3500]",
      symbol: "text-[#3a2500]",
      name: "text-[#4a3500]",
    },
    nonmetal: {
      number: "text-white/80",
      symbol: "text-white",
      name: "text-white/80",
    },
    "noble-gas": {
      number: "text-white/80",
      symbol: "text-white",
      name: "text-white/80",
    },
    lanthanide: {
      number: "text-white/80",
      symbol: "text-white",
      name: "text-white/80",
    },
    actinide: {
      number: "text-white/90",
      symbol: "text-white",
      name: "text-white/90",
    },
    unknown: {
      number: "text-white/80",
      symbol: "text-white",
      name: "text-white/80",
    },
  };
  return (
    textColors[category] || {
      number: "text-white/80",
      symbol: "text-white",
      name: "text-white/80",
    }
  );
};

// Helper function to get darker text colors for each category
const getCategoryTextColor = (category) => {
  const textColors = {
    alkali: {
      number: "text-[#2d7a2d]",
      symbol: "text-[#1a5c1a]",
      name: "text-[#2d7a2d]",
    },
    "alkaline-earth": {
      number: "text-[#9a7800]",
      symbol: "text-[#6b5200]",
      name: "text-[#9a7800]",
    },
    transition: {
      number: "text-[#2a6a9a]",
      symbol: "text-[#1a4a70]",
      name: "text-[#2a6a9a]",
    },
    "post-transition": {
      number: "text-[#2d6a2d]",
      symbol: "text-[#1a4a1a]",
      name: "text-[#2d6a2d]",
    },
    metalloid: {
      number: "text-[#9a7800]",
      symbol: "text-[#6b5200]",
      name: "text-[#9a7800]",
    },
    nonmetal: {
      number: "text-[#7a3a9a]",
      symbol: "text-[#5a2a7a]",
      name: "text-[#7a3a9a]",
    },
    "noble-gas": {
      number: "text-[#9a3a3a]",
      symbol: "text-[#7a2a2a]",
      name: "text-[#9a3a3a]",
    },
    lanthanide: {
      number: "text-[#9a4a7a]",
      symbol: "text-[#7a3a5a]",
      name: "text-[#9a4a7a]",
    },
    actinide: {
      number: "text-[#9a5a1a]",
      symbol: "text-[#7a4500]",
      name: "text-[#9a5a1a]",
    },
    unknown: {
      number: "text-[#5a5a5a]",
      symbol: "text-[#3a3a3a]",
      name: "text-[#5a5a5a]",
    },
  };
  return (
    textColors[category] || {
      number: "text-gray-500",
      symbol: "text-gray-800",
      name: "text-gray-500",
    }
  );
};

// Enabled elements list (elements that can be selected)
const ENABLED_ELEMENTS = [
  "Li", "Be", "B", "C", "N", "O", "F", "Ne",
  "Na", "Mg", "Al", "Si", "P", "S", "Cl", "Ar",
  "K", "Ca", "Sc", "Ti", "V", "Cr", "Mn", "Fe", "Co", "Ni", "Cu", "Zn", "Ga", "Ge", "As", "Se", "Br", "Kr",
  "Rb", "Sr", "Y", "Zr", "Nb", "Mo", "Tc", "Ru", "Rh", "Pd", "Ag", "Cd", "In", "Sn", "Sb", "Te", "I", "Xe",
  "Cs", "Ba", "La", "Ce", "Pr", "Nd", "Pm", "Sm", "Eu", "Gd", "Tb", "Dy", "Ho", "Er", "Tm", "Yb", "Lu",
  "Hf", "Ta", "W", "Re", "Os", "Ir", "Pt", "Au", "Hg", "Tl", "Pb", "Bi", "U"
];

const PeriodicTable = ({
  isOpen,
  onOpenChange,
  onCancel,
  selectedElements = [],
  fileElements = [],
  userToggledElements = [],
  onElementSelect,
  elementValues = {},
  onElementValueChange,
  sampleInfo = {},
  showTabs = true,
}) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [showLeftArrow, setShowLeftArrow] = useState(false);
  const [showRightArrow, setShowRightArrow] = useState(false);
  const [activeTab, setActiveTab] = useState("periodic-table");
  const scrollContainerRef = useRef(null);

  // Check scroll position and update arrow visibility
  const checkScrollPosition = () => {
    const container = scrollContainerRef.current;
    if (container) {
      const { scrollLeft, scrollWidth, clientWidth } = container;
      // Only show arrows when content exceeds container by at least 10px
      const hasOverflow = scrollWidth > clientWidth + 10;
      setShowLeftArrow(hasOverflow && scrollLeft > 5);
      setShowRightArrow(
        hasOverflow && scrollLeft < scrollWidth - clientWidth - 5
      );
    }
  };

  // Update arrows when selectedElements change
  useEffect(() => {
    // Use setTimeout to ensure DOM has rendered before checking
    const timeoutId = setTimeout(() => {
      checkScrollPosition();
    }, 0);
    return () => clearTimeout(timeoutId);
  }, [selectedElements]);

  // Scroll left/right handlers
  const scrollLeft = () => {
    const container = scrollContainerRef.current;
    if (container) {
      container.scrollBy({ left: -150, behavior: "smooth" });
    }
  };

  const scrollRight = () => {
    const container = scrollContainerRef.current;
    if (container) {
      container.scrollBy({ left: 150, behavior: "smooth" });
    }
  };

  // Check if an element matches the search query (matches both name and symbol)
  const isElementMatching = useMemo(() => {
    if (!searchQuery.trim()) return () => true;
    const query = searchQuery.toLowerCase().trim();
    return (element) =>
      element.symbol.toLowerCase().includes(query) ||
      element.name.toLowerCase().includes(query);
  }, [searchQuery]);

  const renderElementButton = (element) => {
    const isInFileElements = fileElements.includes(element.symbol);
    const wasToggledByUser = userToggledElements.includes(element.symbol);
    const isSelected = selectedElements.includes(element.symbol);
    const isEnabled = ENABLED_ELEMENTS.includes(element.symbol);

    // Element shows as "from file" only if: in fileElements AND selected AND NOT toggled by user
    const isFromFile = isInFileElements && isSelected && !wasToggledByUser;
    // Element shows as "manually selected" if: selected AND (not from file OR was toggled by user)
    const isManuallySelected =
      isSelected && (!isInFileElements || wasToggledByUser);

    // Use normal category colors for all elements
    const bgColorClass = getCategoryColor(element.category);
    const textColors = getCategoryTextColor(element.category);

    // Selection classes for file-preselected or manually selected elements
    let selectionClass = "";
    if (isFromFile) {
      selectionClass =
        "!outline !outline-[3px] !outline-[#ffc100] shadow-[0px_0px_0px_5px_#000] hover:!outline hover:!outline-[3px] hover:!outline-[#ffc100] focus:!outline focus:!outline-[3px] focus:!outline-[#ffc100] active:!outline active:!outline-[3px] active:!outline-[#ffc100]";
    } else if (isManuallySelected) {
      selectionClass =
        "!outline !outline-[3px] !outline-[#ff5555] shadow-[0px_0px_0px_5px_#000] hover:!outline hover:!outline-[3px] hover:!outline-[#ff5555] focus:!outline focus:!outline-[3px] focus:!outline-[#ff5555] active:!outline active:!outline-[3px] active:!outline-[#ff5555]";
    }

    // Disabled styles for elements not in the enabled list
    const disabledClass = !isEnabled ? "opacity-30 cursor-not-allowed hover:scale-100 hover:shadow-none" : "";

    return (
      <button
        onClick={() => isEnabled && onElementSelect(element.symbol, element.mass)}
        disabled={!isEnabled}
        className={`
          ${bgColorClass}
          ${selectionClass}
          ${disabledClass}
          w-full p-1 rounded text-center transition-all duration-150 relative min-h-[52px] flex flex-col justify-center items-center
          ${isEnabled ? "cursor-pointer hover:scale-110 hover:z-30 hover:shadow-lg" : ""} border
        `}
      >
        <div
          className={`text-[8px] ${textColors.number} leading-none w-full text-left pl-0.5`}
        >
          {element.number}
        </div>
        <div
          className={`text-base font-bold ${textColors.symbol} leading-tight`}
        >
          {element.symbol}
        </div>
        <div
          className={`text-[7px] ${textColors.name} leading-none truncate w-full`}
        >
          {element.name}
        </div>
      </button>
    );
  };

  const renderTooltip = (element) => (
    <div className="absolute left-1/2 -translate-x-1/2 bottom-full mb-1 hidden group-hover:block z-50 pointer-events-none">
      <div className="bg-gray-800 text-white text-xs px-2 py-1 rounded shadow-lg whitespace-nowrap">
        <span className="font-semibold">{element.number}</span> {element.mass}
        <div className="text-[10px] text-gray-300">{element.name}</div>
      </div>
      <div className="absolute left-1/2 -translate-x-1/2 top-full w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-800"></div>
    </div>
  );

  const handleValueChange = (symbol, value) => {
    if (onElementValueChange) {
      onElementValueChange(symbol, value);
    }
  };

  const handleRemoveElement = (symbol) => {
    onElementSelect(symbol);
  };

  return (
    <Dialog.Root open={isOpen} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black bg-opacity-50 z-[150]" />
        <Dialog.Content
          className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white rounded-lg shadow-xl w-full max-w-6xl  max-h-[95vh] z-[150] flex flex-col"
          onInteractOutside={(e) => e.preventDefault()}
        >
          {/* Fixed Header */}
          <div className="flex-shrink-0">
            {/* Title Row */}
            <div className="px-5 border-b border-gray-200 min-h-[73px] flex items-center">
              <div className="flex justify-between items-center w-full">
                <div className="flex items-center gap-6">
                  {/* Tabs in header when showTabs is true, otherwise show title */}
                  {showTabs ? (
                    <div className="flex items-center bg-gray-100 border gap-1 p-1 rounded-lg">
                       <button
                        onClick={() => setActiveTab("periodic-table")}
                        className={`flex items-center gap-2 px-4 py-1.5 rounded-md text-sm font-medium transition-all ${
                          activeTab === "periodic-table"
                            ? "bg-[#E83F24] text-white shadow-sm"
                            : "text-gray-900 bg-gray-200"
                        }`}
                      >
                        <Grid3X3 className="w-4 h-4" />
                        Periodic Table
                      </button>
                      <button
                        onClick={() => setActiveTab("information")}
                        className={`flex items-center gap-2 px-4 py-1.5 rounded-md text-sm font-medium transition-all ${
                          activeTab === "information"
                            ? "bg-[#E83F24] text-white shadow-sm"
                            : "text-gray-900 bg-gray-200"
                        }`}
                      >
                        <Info className="w-4 h-4" />
                        Information
                      </button>
                     
                    </div>
                  ) : (
                    <Dialog.Title className="text-lg font-semibold text-gray-900">
                      Select Composition
                    </Dialog.Title>
                  )}
                  {/* Legend - only show on periodic table tab */}
                  {(!showTabs || activeTab === "periodic-table") && (
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-1.5">
                        <div className="w-4 h-4 rounded border-2 border-[#ffc100] bg-gray-100"></div>
                        <span className="text-xs text-gray-600">
                          Pre-selected (from file)
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <div className="w-4 h-4 rounded border-2 border-[#ff5555] bg-gray-100"></div>
                        <span className="text-xs text-gray-600">
                          User-selected
                        </span>
                      </div>
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  {/* Search Input - only show on periodic table tab */}
                  {(!showTabs || activeTab === "periodic-table") && (
                    <div className="relative w-64">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 z-10" />
                      <Input
                        type="text"
                        placeholder="Search by name or symbol"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="[&_input]:pl-9"
                      />
                    </div>
                  )}
                  <button
                    onClick={() =>
                      onCancel ? onCancel() : onOpenChange(false)
                    }
                    className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-md focus:outline-none transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Scrollable Middle Content */}
          <SimpleBar
            className="flex-1"
            style={{ maxHeight: "calc(95vh - 200px" }}
          >
            <div className="p-5">
              {/* Information Tab Content - only show when tabs are visible and information tab is active */}
              {showTabs && activeTab === "information" && (
                <div className="flex justify-center items-center h-full">
                  <div className="w-full max-w-2xl">
                    {/* Sample Details Card */}
                    <div className=" rounded-xl p-6 border-gray-200">
                      
                      <div className="grid grid-cols-3 gap-6">
                        {/* Row 1: Name, ID, Catalyst Form */}
                        <div>
                          <span className="text-xs text-gray-500">Name</span>
                          <p className="text-sm font-medium text-gray-900 mt-1">
                            {sampleInfo.name || "Pt/C Catalyst"}
                          </p>
                        </div>
                        <div>
                          <span className="text-xs text-gray-500">ID</span>
                          <p className="text-sm font-medium text-gray-900 mt-1">
                            {sampleInfo.id || "CAT-2024-001"}
                          </p>
                        </div>
                        <div>
                          <span className="text-xs text-gray-500">
                            Catalyst Form
                          </span>
                          <p className="text-sm font-medium text-gray-900 mt-1">
                            {sampleInfo.catalystForm || "Powder"}
                          </p>
                        </div>
                        {/* Row 2: Carrying Rate, Particle Size, Pretreatment */}
                        <div>
                          <span className="text-xs text-gray-500">
                            Carrying Rate
                          </span>
                          <p className="text-sm font-medium text-gray-900 mt-1">
                            {sampleInfo.carryingRate || "20 wt%"}
                          </p>
                        </div>
                        <div>
                          <span className="text-xs text-gray-500">
                            Particle Size
                          </span>
                          <p className="text-sm font-medium text-gray-900 mt-1">
                            {sampleInfo.particleSize || "3.5 nm"}
                          </p>
                        </div>
                        <div>
                          <span className="text-xs text-gray-500">
                            Pretreatment
                          </span>
                          <p className="text-sm font-medium text-gray-900 mt-1">
                            {sampleInfo.pretreatment || "H₂ reduced"}
                          </p>
                        </div>
                        {/* Row 3: Structure Form, Structure Diameter, Contact Name */}
                        <div>
                          <span className="text-xs text-gray-500">
                            Structure Form
                          </span>
                          <p className="text-sm font-medium text-gray-900 mt-1">
                            {sampleInfo.structureForm || "Nanoparticle"}
                          </p>
                        </div>
                        <div>
                          <span className="text-xs text-gray-500">
                            Structure Diameter
                          </span>
                          <p className="text-sm font-medium text-gray-900 mt-1">
                            {sampleInfo.structureDiameter || "2-5 nm"}
                          </p>
                        </div>
                        <div>
                          <span className="text-xs text-gray-500">
                            Contact Name
                          </span>
                          <p className="text-sm font-medium text-gray-900 mt-1">
                            {sampleInfo.contactName || "Dr. Tanaka"}
                          </p>
                        </div>
                        {/* Row 4: Organization */}
                        <div>
                          <span className="text-xs text-gray-500">
                            Organization
                          </span>
                          <p className="text-sm font-medium text-gray-900 mt-1">
                            {sampleInfo.organization || "FC-Cubic Lab"}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Periodic Table Tab Content - show when tabs are hidden OR periodic-table tab is active */}
              {(!showTabs || activeTab === "periodic-table") && (
                <div className="relative">
                  {/* Main Periodic Table (Rows 1-7) */}
                  <div
                    className="grid gap-[7px]"
                    style={{
                      gridTemplateColumns: "repeat(18, minmax(44px, 1fr))",
                      gridTemplateRows: "repeat(7, auto)",
                    }}
                  >
                    {periodicTableData
                      .filter((element) => element.row <= 7)
                      .map((element) => {
                        const matches = isElementMatching(element);
                        return (
                          <div
                            key={element.symbol}
                            className={`relative group transition-opacity duration-200 ${
                              !matches ? "opacity-20" : ""
                            }`}
                            style={{
                              gridColumn: element.col,
                              gridRow: element.row,
                            }}
                          >
                            {renderElementButton(element)}
                            {renderTooltip(element)}
                          </div>
                        );
                      })}
                  </div>

                  {/* Lanthanides and Actinides Section (Rows 8-9) */}
                  <div className="mt-3">
                    <div
                      className="grid gap-[7px]"
                      style={{
                        gridTemplateColumns: "repeat(18, minmax(44px, 1fr))",
                        gridTemplateRows: "repeat(2, auto)",
                      }}
                    >
                      {periodicTableData
                        .filter((element) => element.row >= 8)
                        .map((element) => {
                          const matches = isElementMatching(element);
                          return (
                            <div
                              key={element.symbol}
                              className={`relative group transition-opacity duration-200 ${
                                !matches ? "opacity-20" : ""
                              }`}
                              style={{
                                gridColumn: element.col,
                                gridRow: element.row - 7,
                              }}
                            >
                              {renderElementButton(element)}
                              {renderTooltip(element)}
                            </div>
                          );
                        })}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </SimpleBar>

          {/* Fixed Footer - only show on Periodic Table tab */}
          {(!showTabs || activeTab === "periodic-table") && (
          <div className="flex-shrink-0 px-5 pb-2">
            <div className="flex items-center gap-4 border-t border-gray-200 pt-2">
              {/* Selected Elements Section */}
              <div
                className="min-w-0"
                style={{ maxWidth: "calc(100% - 150px)" }}
              >
                {selectedElements.length > 0 && (
                  <div className="flex items-center gap-2">
                    {/* Left Arrow */}
                    {showLeftArrow && (
                      <button
                        type="button"
                        onClick={scrollLeft}
                        className="flex-shrink-0 w-7 h-7 flex items-center justify-center bg-white border border-gray-300 rounded-full hover:bg-gray-100 transition-colors shadow-sm"
                      >
                        <ChevronLeft className="w-4 h-4 text-gray-600" />
                      </button>
                    )}

                    {/* Scrollable Container */}
                    <div
                      ref={scrollContainerRef}
                      onScroll={checkScrollPosition}
                      className="flex-1 overflow-x-auto scrollbar-hide pt-1 pr-2"
                      style={{
                        scrollbarWidth: "none",
                        msOverflowStyle: "none",
                      }}
                    >
                      <div className="flex gap-2 py-1">
                        {selectedElements.map((symbol) => (
                          <div
                            key={symbol}
                            className="relative flex items-center gap-2 pl-3 pr-2 py-2 bg-white border border-gray-200 rounded-lg flex-shrink-0"
                          >
                            <span className="text-sm font-semibold text-gray-800">
                              {symbol}
                            </span>
                            <div className="flex items-center ml-auto">
                              <input
                                type="text"
                                inputMode="numeric"
                                pattern="[0-9]*"
                                placeholder="0"
                                value={elementValues[symbol] ?? 100}
                                onChange={(e) =>
                                  handleValueChange(
                                    symbol,
                                    e.target.value.replace(/[^0-9]/g, "")
                                  )
                                }
                                className="w-16 px-1.5 py-1 text-sm text-center border border-gray-300 rounded-l-md focus:outline-none focus:border-[#E83F24]"
                              />
                              <span className="px-1.5 py-1 text-sm text-gray-500 bg-gray-200 border border-l-0 border-gray-300 rounded-r-md">
                                %
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleRemoveElement(symbol)}
                              className="absolute -top-1.5 -right-1.5 w-[18px] h-[18px] flex items-center justify-center bg-[#E83F24] rounded-full text-white hover:bg-[#d63820] transition-colors shadow-sm"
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
                        onClick={scrollRight}
                        className="flex-shrink-0 w-7 h-7 flex items-center justify-center bg-white border border-gray-300 rounded-full hover:bg-gray-100 transition-colors shadow-sm"
                      >
                        <ChevronRight className="w-4 h-4 text-gray-600" />
                      </button>
                    )}
                  </div>
                )}
              </div>
              {/* Divider */}
              <div className="flex-1"></div>
              <div className="h-8 w-px bg-gray-300"></div>
              <button
                onClick={() => onOpenChange(false)}
                className="flex-shrink-0 px-5 py-1.5 text-sm font-medium text-white bg-[#E83F24] rounded hover:bg-[#d63820] transition-colors"
              >
                Done
              </button>
            </div>
          </div>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};

export default PeriodicTable;
