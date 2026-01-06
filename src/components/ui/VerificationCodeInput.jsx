import React, { useRef, useEffect } from "react";

/**
 * Reusable Verification Code Input component
 * Displays individual input boxes for each digit of a verification code
 *
 * @param {object} props
 * @param {number} props.length - Number of digits (default: 6)
 * @param {string} props.value - Current code value
 * @param {function} props.onChange - Change handler
 * @param {boolean} props.disabled - Whether input is disabled
 * @param {string} props.error - Error message
 * @param {boolean} props.autoFocus - Auto focus first input
 * @param {string} props.className - Additional CSS classes
 */
const VerificationCodeInput = ({
  length = 6,
  value = "",
  onChange,
  disabled = false,
  error,
  autoFocus = true,
  className = "",
}) => {
  const inputRefs = useRef([]);

  useEffect(() => {
    if (autoFocus && inputRefs.current[0]) {
      inputRefs.current[0].focus();
    }
  }, [autoFocus]);

  const valueArray = value.split("").concat(Array(length).fill("")).slice(0, length);

  const handleChange = (index, e) => {
    const inputValue = e.target.value;

    if (inputValue && !/^\d$/.test(inputValue)) {
      return;
    }

    const newValueArray = [...valueArray];
    newValueArray[index] = inputValue;
    const newValue = newValueArray.join("");

    onChange(newValue);

    if (inputValue && index < length - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === "Backspace") {
      if (!valueArray[index] && index > 0) {
        inputRefs.current[index - 1]?.focus();
        const newValueArray = [...valueArray];
        newValueArray[index - 1] = "";
        onChange(newValueArray.join(""));
      } else {
        const newValueArray = [...valueArray];
        newValueArray[index] = "";
        onChange(newValueArray.join(""));
      }
      e.preventDefault();
    }

    if (e.key === "ArrowLeft" && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }

    if (e.key === "ArrowRight" && index < length - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, length);
    onChange(pastedData);

    const focusIndex = Math.min(pastedData.length, length - 1);
    inputRefs.current[focusIndex]?.focus();
  };

  const handleFocus = (e) => {
    e.target.select();
  };

  return (
    <div className={className}>
      <div className="flex justify-center gap-2 sm:gap-3">
        {Array.from({ length }).map((_, index) => (
          <input
            key={index}
            ref={(el) => (inputRefs.current[index] = el)}
            type="text"
            inputMode="numeric"
            maxLength={1}
            value={valueArray[index] || ""}
            onChange={(e) => handleChange(index, e)}
            onKeyDown={(e) => handleKeyDown(index, e)}
            onPaste={handlePaste}
            onFocus={handleFocus}
            disabled={disabled}
            className={`
              w-11 h-12 sm:w-12 sm:h-14 text-center text-xl font-semibold
              border rounded-md
              focus:outline-none focus:ring-2 focus:ring-[#E83F24]/20
              transition-all duration-200
              ${error
                ? "border-red-500 focus:border-red-500 bg-red-50"
                : "border-gray-300 focus:border-[#E83F24] bg-white"
              }
              ${disabled
                ? "bg-gray-100 cursor-not-allowed text-gray-400"
                : "text-gray-900"
              }
            `}
            aria-label={`Digit ${index + 1}`}
          />
        ))}
      </div>
      {error && (
        <p className="mt-2 text-sm text-red-600 text-center">{error}</p>
      )}
    </div>
  );
};

export default VerificationCodeInput;
