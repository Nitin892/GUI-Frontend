import React, { forwardRef } from "react";
import { PhoneInput as IntlPhoneInput } from "react-international-phone";
import "react-international-phone/style.css";
import "./PhoneInput.css";

/**
 * PhoneInput component with country code selector using react-international-phone
 *
 * @param {object} props
 * @param {string} props.label - Input label
 * @param {string} props.error - Error message
 * @param {string} props.helperText - Helper text
 * @param {string} props.defaultCountry - Default country code (default: "us")
 * @param {string} props.value - Phone number value
 * @param {function} props.onChange - Callback when value changes
 * @param {string} props.placeholder - Placeholder text
 * @param {object} ref - React ref
 */
const PhoneInput = forwardRef(
  (
    {
      label,
      error,
      helperText,
      defaultCountry = "us",
      value,
      onChange,
      placeholder = "Enter phone number",
      ...props
    },
    ref
  ) => {
    return (
      <div className={`w-full phone-input-custom ${error ? "phone-input-error" : ""}`}>
        {label && (
          <label className="block text-sm font-medium text-gray-700 mb-1">
            {label}
          </label>
        )}
        <IntlPhoneInput
          defaultCountry={defaultCountry}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          inputRef={ref}
          {...props}
        />

        {/* Helper Text or Error Message */}
        {(helperText || error) && (
          <p
            className={`mt-1 text-xs ${
              error ? "text-red-600" : "text-gray-500"
            }`}
          >
            {error || helperText}
          </p>
        )}
      </div>
    );
  }
);

PhoneInput.displayName = "PhoneInput";

export default PhoneInput;
