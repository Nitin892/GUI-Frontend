import React from "react";
import Button from "./Button";

/**
 * Empty state component for when there's no content to display
 *
 * @param {object} props
 * @param {string} props.icon - URL or path to icon/illustration
 * @param {string} props.title - Empty state title
 * @param {string} props.description - Empty state description
 * @param {string} props.actionLabel - Label for the action button
 * @param {function} props.onAction - Handler for action button click
 * @param {React.ReactNode} props.customAction - Custom action component instead of button
 *
 * @example
 * <EmptyState
 *   icon={AnalysisIconSvg}
 *   title="No fits created yet"
 *   description="Get started by creating your first fit"
 *   actionLabel="Create New Fit"
 *   onAction={handleCreateFit}
 * />
 */
const EmptyState = ({
  icon,
  title,
  description,
  actionLabel,
  onAction,
  customAction,
  className = "",
}) => {
  return (
    <div
      className={`flex items-center justify-center flex-col gap-12 h-full ${className}`}
    >
      <div className="flex flex-col items-center gap-6">
        {icon && <img src={icon} alt={title} className="w-52 h-52" />}
        {title && (
          <p className="text-gray-500 text-lg text-center font-medium">
            {title}
          </p>
        )}
        {description && (
          <p className="text-gray-400 text-sm text-center max-w-md">
            {description}
          </p>
        )}
      </div>
      {customAction ? (
        customAction
      ) : actionLabel && onAction ? (
        <Button variant="primary" size="lg" onClick={onAction}>
          {actionLabel}
        </Button>
      ) : null}
    </div>
  );
};

export default EmptyState;
