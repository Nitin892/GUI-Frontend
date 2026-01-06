import React, { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

/**
 * Reusable Input component with consistent styling
 *
 * @param {object} props
 * @param {string} props.label - Input label
 * @param {string} props.placeholder - Input placeholder
 * @param {string} props.value - Input value
 * @param {function} props.onChange - Change handler
 * @param {boolean} props.disabled - Whether input is disabled
 * @param {boolean} props.readOnly - Whether input is read-only
 * @param {string} props.error - Error message
 * @param {string} props.helperText - Helper text below input
 * @param {string} props.type - Input type
 * @param {string} props.className - Additional classes
 */
const Input = React.forwardRef(
  (
    {
      label,
      placeholder,
      value,
      onChange,
      disabled = false,
      readOnly = false,
      error,
      helperText,
      type = "text",
      className = "",
      ...props
    },
    ref
  ) => {
    const [showPassword, setShowPassword] = useState(false);
    const isPasswordField = type === "password";

    const togglePasswordVisibility = () => {
      setShowPassword(!showPassword);
    };

    const baseClasses =
      "w-full h-[38px] px-3 py-2 border rounded-md text-sm focus:outline-none transition-colors";
    const stateClasses = error
      ? "border-red-500 focus:border-red-500"
      : "border-gray-300 focus:border-gray-400";
    const disabledClasses =
      disabled || readOnly
        ? "bg-gray-50 cursor-not-allowed text-gray-500"
        : "bg-white";

    return (
      <div className={className}>
        {label && (
          <label className="block text-sm font-medium text-gray-500 mb-1">
            {label}
          </label>
        )}
        <div className="relative">
          <input
            ref={ref}
            type={isPasswordField && showPassword ? "text" : type}
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            disabled={disabled}
            readOnly={readOnly}
            className={`${baseClasses} ${stateClasses} ${disabledClasses} ${
              isPasswordField ? "pr-10" : ""
            }`}
            {...props}
          />
          {isPasswordField && (
            <button
              type="button"
              onClick={togglePasswordVisibility}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700 focus:outline-none"
              tabIndex={-1}
            >
              {showPassword ? (
                <EyeOff className="w-5 h-5" />
              ) : (
                <Eye className="w-5 h-5" />
              )}
            </button>
          )}
        </div>
        {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
        {helperText && !error && (
          <p className="mt-1 text-xs text-gray-500">{helperText}</p>
        )}
      </div>
    );
  }
);

Input.displayName = "Input";

export default Input;
