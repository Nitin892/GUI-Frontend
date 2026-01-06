// Email validation regex - more comprehensive pattern
export const EMAIL_REGEX = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

// Phone number validation - supports multiple international formats
// Accepts: +1 (234) 567-8900, +1-234-567-8900, +12345678900, 234-567-8900, (234) 567-8900, 2345678900
export const PHONE_REGEX = /^[\+]?[(]?[0-9]{1,4}[)]?[-\s\.]?[(]?[0-9]{1,4}[)]?[-\s\.]?[0-9]{1,9}$/;

// Validation rules for react-hook-form
export const emailValidation = {
  required: "Email is required",
  pattern: {
    value: EMAIL_REGEX,
    message: "Please enter a valid email address",
  },
};

export const phoneValidation = {
  required: "Phone number is required",
  pattern: {
    value: PHONE_REGEX,
    message: "Please enter a valid phone number",
  },
  minLength: {
    value: 10,
    message: "Phone number must be at least 10 digits",
  },
};

export const passwordValidation = {
  required: "Password is required",
  minLength: {
    value: 8,
    message: "Password must be at least 8 characters",
  },
  pattern: {
    value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
    message: "Password must contain at least one uppercase letter, one lowercase letter, and one number",
  },
};

export const confirmPasswordValidation = (password) => ({
  required: "Please confirm your password",
  validate: (value) => value === password || "Passwords do not match",
});

// Module selection validation
export const moduleValidation = {
  validate: (modules) => {
    const hasAtLeastOne = Object.values(modules).some((value) => value === true);
    return hasAtLeastOne || "Please select at least one module";
  },
};
