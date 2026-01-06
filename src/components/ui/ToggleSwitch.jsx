import React from "react";
import * as Tabs from "@radix-ui/react-tabs";

/**
 * Reusable Toggle Switch component using Radix UI Tabs
 *
 * @param {object} props
 * @param {Array<{value: string, label: string}>} props.options - Array of options for the toggle
 * @param {string} props.value - Currently selected value
 * @param {function} props.onValueChange - Callback when value changes
 * @param {string} props.className - Additional CSS classes
 *
 * @example
 * <ToggleSwitch
 *   options={[
 *     { value: "individual", label: "Individual" },
 *     { value: "organization", label: "Organization" }
 *   ]}
 *   value={selectedValue}
 *   onValueChange={setSelectedValue}
 * />
 */
const ToggleSwitch = ({
  options = [],
  value,
  onValueChange,
  className = "",
}) => {
  return (
    <div className={`flex justify-center ${className}`}>
      <Tabs.List className="inline-flex bg-gray-100 rounded-full p-1 border shadow border-gray-200">
        {options.map((option) => (
          <Tabs.Trigger
            key={option.value}
            value={option.value}
            onClick={() => onValueChange(option.value)}
            className="px-8 py-2.5 text-sm font-medium rounded-full transition-all data-[state=active]:bg-[#E83F24] data-[state=active]:text-white data-[state=active]:shadow-sm data-[state=inactive]:text-gray-600 hover:text-gray-900"
          >
            {option.label}
          </Tabs.Trigger>
        ))}
      </Tabs.List>
    </div>
  );
};

export default ToggleSwitch;
