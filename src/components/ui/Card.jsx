import React from "react";

/**
 * Reusable Card component for content containers
 *
 * @param {object} props
 * @param {React.ReactNode} props.children - Card content
 * @param {string} props.title - Optional card title
 * @param {React.ReactNode} props.headerAction - Optional action component in header
 * @param {"sm" | "md" | "lg"} props.padding - Card padding size
 * @param {boolean} props.noPadding - Remove all padding
 * @param {string} props.className - Additional CSS classes
 *
 * @example
 * <Card title="Configuration" padding="lg">
 *   <p>Card content goes here</p>
 * </Card>
 */
const Card = ({
  children,
  title,
  headerAction,
  padding = "md",
  noPadding = false,
  className = "",
  ...props
}) => {
  const paddingClasses = {
    sm: "p-4",
    md: "p-6",
    lg: "p-8",
  };

  return (
    <div
      className={`bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden ${className}`}
      {...props}
    >
      {title && (
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
          {headerAction && <div>{headerAction}</div>}
        </div>
      )}
      <div className={noPadding ? "" : paddingClasses[padding]}>{children}</div>
    </div>
  );
};

export default Card;
