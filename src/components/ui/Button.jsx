import React from "react";

/**
 * Reusable Button component with various variants
 *
 * @param {object} props
 * @param {"primary" | "secondary" | "outline" | "ghost" | "danger"} props.variant - Button style variant
 * @param {"sm" | "md" | "lg"} props.size - Button size
 * @param {boolean} props.disabled - Whether button is disabled
 * @param {React.ReactNode} props.children - Button content
 * @param {React.ReactNode} props.icon - Optional icon to display before text
 * @param {boolean} props.fullWidth - Whether button should take full width
 * @param {string} props.className - Additional CSS classes
 *
 * @example
 * <Button variant="primary" size="md" icon={<PlayIcon />}>
 *   Start Fit
 * </Button>
 */
const Button = ({
  variant = "secondary",
  size = "md",
  disabled = false,
  children,
  icon,
  fullWidth = false,
  className = "",
  onClick,
  type = "button",
  ...props
}) => {
  // Size classes
  const sizeClasses = {
    sm: "px-3 py-1.5 text-xs",
    md: "px-4 py-2.5 text-sm",
    lg: "px-6 py-3 text-base",
  };

  // Variant classes
  const variantClasses = {
    primary:
      "bg-[#E83F24] text-white hover:bg-[#d63820] disabled:bg-gray-300 disabled:text-gray-500 disabled:cursor-not-allowed disabled:hover:bg-gray-300",
    secondary:
      "bg-white text-gray-700 border border-gray-300 hover:bg-gray-50 hover:border-gray-400 disabled:bg-gray-100 disabled:text-gray-400 disabled:border-gray-300 disabled:cursor-not-allowed disabled:hover:bg-gray-100 disabled:hover:border-gray-300",
    outline:
      "bg-transparent text-[#E83F24] border border-[#E83F24] hover:bg-[#E83F24]/10 disabled:border-gray-300 disabled:text-gray-400 disabled:bg-transparent disabled:cursor-not-allowed disabled:hover:bg-transparent",
    ghost:
      "bg-transparent text-gray-700 hover:bg-gray-100 disabled:text-gray-400 disabled:cursor-not-allowed disabled:hover:bg-transparent",
    danger:
      "bg-red-600 text-white hover:bg-red-700 disabled:bg-gray-300 disabled:text-gray-500 disabled:cursor-not-allowed disabled:hover:bg-gray-300",
    success:
      "bg-green-600 text-white hover:bg-green-700 disabled:bg-gray-300 disabled:text-gray-500 disabled:cursor-not-allowed disabled:hover:bg-gray-300",
    dark:
      "bg-gray-700 text-white hover:bg-gray-800 disabled:bg-gray-300 disabled:text-gray-500 disabled:cursor-not-allowed disabled:hover:bg-gray-300",
  };

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`
        flex items-center justify-center gap-2 rounded-lg font-medium transition-all focus:outline-none
        ${sizeClasses[size]}
        ${variantClasses[variant]}
        ${fullWidth ? "w-full" : ""}
        ${disabled ? "" : "active:scale-95"}
        ${className}
      `}
      {...props}
    >
      {icon && <span className="flex-shrink-0">{icon}</span>}
      {children && <span>{children}</span>}
    </button>
  );
};

export default Button;
