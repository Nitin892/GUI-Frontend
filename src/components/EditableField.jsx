import React from "react";
import * as Checkbox from "@radix-ui/react-checkbox";
import * as Select from "@radix-ui/react-select";
import { CheckCircle, XCircle, Check, ChevronDown } from "lucide-react";

/**
 * EditableField - A reusable component for displaying and editing form fields
 *
 * @param {Object} props
 * @param {string} props.label - Field label
 * @param {any} props.value - Current value
 * @param {boolean} props.isEditing - Whether in edit mode
 * @param {string} props.type - Input type (text, email, number, date, select, textarea, status, checkbox)
 * @param {Function} props.onChange - Change handler
 * @param {Array} props.options - Options for select type
 * @param {number} props.rows - Rows for textarea
 * @param {boolean} props.readOnly - Whether field is read-only
 * @param {string} props.className - Additional classes for container
 * @param {boolean} props.checked - Checked state for checkbox type
 */
const EditableField = ({
  label,
  value,
  isEditing,
  type = "text",
  onChange,
  options = [],
  rows = 3,
  readOnly = false,
  className = "",
  checked = false,
}) => {
  const renderViewMode = () => {
    // Special handling for status field
    if (type === "status") {
      const isActive = value === "approved" || value === "Active";
      return (
        <div className="flex items-center gap-2">
          {isActive ? (
            <>
              <span className="text-base text-green-600 font-semibold">
                Active
              </span>
              <CheckCircle className="w-5 h-5 text-green-600" />
            </>
          ) : (
            <>
              <span className="text-base text-red-600 font-semibold">
                Inactive
              </span>
              <XCircle className="w-5 h-5 text-red-600" />
            </>
          )}
        </div>
      );
    }

    // Default text display
    return (
      <p className="text-base text-gray-800 font-semibold">{value || "N/A"}</p>
    );
  };

  const renderEditMode = () => {
    const baseInputClasses =
      "w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none";

    switch (type) {
      case "checkbox":
        return (
          <label className="flex items-center gap-2 cursor-pointer">
            <Checkbox.Root
              checked={checked}
              onCheckedChange={onChange}
              className="w-5 h-5 border border-gray-300 rounded flex items-center justify-center data-[state=checked]:bg-[#E83F24] data-[state=checked]:border-[#E83F24] transition-colors"
            >
              <Checkbox.Indicator>
                <Check className="w-4 h-4 text-white" strokeWidth={3} />
              </Checkbox.Indicator>
            </Checkbox.Root>
            <span className="text-sm text-gray-700">{label}</span>
          </label>
        );

      case "textarea":
        return (
          <textarea
            value={value || ""}
            onChange={(e) => onChange(e.target.value)}
            rows={rows}
            className={`${baseInputClasses} resize-none`}
          />
        );

      case "select":
        return (
          <Select.Root value={value || ""} onValueChange={onChange}>
            <Select.Trigger className="flex items-center justify-between w-full h-[38px] px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none bg-white">
              <Select.Value placeholder="Select an option" className="text-sm" />
              <Select.Icon className="ml-2">
                <ChevronDown className="w-4 h-4 text-gray-500" />
              </Select.Icon>
            </Select.Trigger>
            <Select.Portal>
              <Select.Content className="bg-white rounded-md shadow-lg border border-gray-200 overflow-hidden z-50">
                <Select.Viewport className="p-1">
                  {options.map((option) => (
                    <Select.Item
                      key={option.value}
                      value={option.value}
                      className="relative flex items-center px-8 py-2 text-sm text-gray-700 rounded cursor-pointer hover:bg-gray-100 focus:bg-gray-100 focus:outline-none data-[highlighted]:bg-gray-100"
                    >
                      <Select.ItemText>{option.label}</Select.ItemText>
                      <Select.ItemIndicator className="absolute left-2 inline-flex items-center">
                        <Check className="w-4 h-4 text-[#E83F24]" />
                      </Select.ItemIndicator>
                    </Select.Item>
                  ))}
                </Select.Viewport>
              </Select.Content>
            </Select.Portal>
          </Select.Root>
        );

      case "status":
        return (
          <Select.Root
            value={value === "approved" ? "Active" : "Inactive"}
            onValueChange={(val) =>
              onChange(val === "Active" ? "approved" : "inactive")
            }
          >
            <Select.Trigger className="flex items-center justify-between w-full h-[38px] px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none bg-white">
              <Select.Value className="text-sm" />
              <Select.Icon className="ml-2">
                <ChevronDown className="w-4 h-4 text-gray-500" />
              </Select.Icon>
            </Select.Trigger>
            <Select.Portal>
              <Select.Content className="bg-white rounded-md shadow-lg border border-gray-200 overflow-hidden z-50">
                <Select.Viewport className="p-1">
                  <Select.Item
                    value="Active"
                    className="relative flex items-center px-8 py-2 text-sm text-gray-700 rounded cursor-pointer hover:bg-gray-100 focus:bg-gray-100 focus:outline-none data-[highlighted]:bg-gray-100"
                  >
                    <Select.ItemText>Active</Select.ItemText>
                    <Select.ItemIndicator className="absolute left-2 inline-flex items-center">
                      <Check className="w-4 h-4 text-[#E83F24]" />
                    </Select.ItemIndicator>
                  </Select.Item>
                  <Select.Item
                    value="Inactive"
                    className="relative flex items-center px-8 py-2 text-sm text-gray-700 rounded cursor-pointer hover:bg-gray-100 focus:bg-gray-100 focus:outline-none data-[highlighted]:bg-gray-100"
                  >
                    <Select.ItemText>Inactive</Select.ItemText>
                    <Select.ItemIndicator className="absolute left-2 inline-flex items-center">
                      <Check className="w-4 h-4 text-[#E83F24]" />
                    </Select.ItemIndicator>
                  </Select.Item>
                </Select.Viewport>
              </Select.Content>
            </Select.Portal>
          </Select.Root>
        );

      default:
        return (
          <input
            type={type}
            value={value || ""}
            onChange={(e) => {
              if (type === "number") {
                onChange(parseInt(e.target.value) || 0);
              } else {
                onChange(e.target.value);
              }
            }}
            className={baseInputClasses}
          />
        );
    }
  };

  // For checkbox type, don't wrap in the standard div structure
  if (type === "checkbox") {
    return renderEditMode();
  }

  return (
    <div className={className}>
      <label className="block text-sm font-medium text-gray-500 mb-1">
        {label}
      </label>
      {isEditing && !readOnly ? renderEditMode() : renderViewMode()}
    </div>
  );
};

export default EditableField;
