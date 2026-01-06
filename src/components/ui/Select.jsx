import React from "react";
import * as SelectPrimitive from "@radix-ui/react-select";
import { ChevronDown, Check } from "lucide-react";

/**
 * Reusable Radix UI Select component with consistent styling matching Input
 *
 * @param {object} props
 * @param {string} props.label - Select label
 * @param {any} props.value - Selected value
 * @param {function} props.onValueChange - Change handler
 * @param {string} props.placeholder - Placeholder text
 * @param {Array} props.options - Array of {value, label} objects
 * @param {boolean} props.disabled - Whether select is disabled
 * @param {string} props.error - Error message
 * @param {string} props.helperText - Helper text below select
 * @param {string} props.className - Additional classes
 */
const Select = React.forwardRef(
  (
    {
      label,
      value,
      onValueChange,
      placeholder = "Select an option",
      options = [],
      disabled = false,
      error,
      helperText,
      className = "",
      ...props
    },
    ref
  ) => {
    const baseClasses =
      "flex items-center justify-between w-full h-9 px-3 border rounded-md text-sm leading-none focus:outline-none transition-colors";
    const stateClasses = error
      ? "border-red-500 focus:border-red-500"
      : "border-gray-300 focus:border-gray-400";
    const disabledClasses = disabled
      ? "bg-gray-100 text-gray-400 cursor-not-allowed"
      : "bg-white";

    return (
      <div className={className}>
        {label && (
          <label className="block text-xs font-medium text-gray-600 mb-1.5 leading-none">
            {label}
          </label>
        )}
        <SelectPrimitive.Root
          value={value}
          onValueChange={onValueChange}
          disabled={disabled}
          {...props}
        >
          <SelectPrimitive.Trigger
            ref={ref}
            className={`${baseClasses} ${stateClasses} ${disabledClasses}`}
          >
            <SelectPrimitive.Value
              placeholder={placeholder}
              className="text-sm"
            />
            <SelectPrimitive.Icon className="ml-2">
              <ChevronDown className="w-4 h-4 text-gray-500" />
            </SelectPrimitive.Icon>
          </SelectPrimitive.Trigger>
          <SelectPrimitive.Portal>
            <SelectPrimitive.Content className="bg-white rounded-md shadow-lg border border-gray-200 overflow-hidden z-[200]">
              <SelectPrimitive.Viewport className="p-1">
                {options.map((option) => (
                  <SelectPrimitive.Item
                    key={option.value}
                    value={option.value}
                    className="relative flex items-center px-8 py-2 text-sm text-gray-700 rounded cursor-pointer hover:bg-gray-100 focus:bg-gray-100 focus:outline-none data-[highlighted]:bg-gray-100 data-[state=checked]:font-medium"
                  >
                    <SelectPrimitive.ItemText>
                      {option.label}
                    </SelectPrimitive.ItemText>
                    <SelectPrimitive.ItemIndicator className="absolute left-2 inline-flex items-center">
                      <Check className="w-4 h-4 text-[#E83F24]" />
                    </SelectPrimitive.ItemIndicator>
                  </SelectPrimitive.Item>
                ))}
              </SelectPrimitive.Viewport>
            </SelectPrimitive.Content>
          </SelectPrimitive.Portal>
        </SelectPrimitive.Root>
        {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
        {helperText && !error && (
          <p className="mt-1 text-xs text-gray-500">{helperText}</p>
        )}
      </div>
    );
  }
);

Select.displayName = "Select";

export default Select;
