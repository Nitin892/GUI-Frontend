import React from "react";
import { Slot } from "@radix-ui/react-slot";
import { ChevronRight } from "lucide-react";

/**
 * Radix UI-based Breadcrumb component
 * Uses @radix-ui/react-slot for composition pattern
 */

const BreadcrumbRoot = React.forwardRef(({ className = "", ...props }, ref) => (
  <nav
    ref={ref}
    aria-label="breadcrumb"
    className={`flex items-center text-sm ${className}`}
    {...props}
  />
));
BreadcrumbRoot.displayName = "Breadcrumb";

const BreadcrumbList = React.forwardRef(({ className = "", ...props }, ref) => (
  <ol
    ref={ref}
    className={`flex items-center gap-1.5 ${className}`}
    {...props}
  />
));
BreadcrumbList.displayName = "BreadcrumbList";

const BreadcrumbItem = React.forwardRef(({ className = "", ...props }, ref) => (
  <li
    ref={ref}
    className={`inline-flex items-center gap-1.5 ${className}`}
    {...props}
  />
));
BreadcrumbItem.displayName = "BreadcrumbItem";

const BreadcrumbLink = React.forwardRef(
  ({ asChild, className = "", ...props }, ref) => {
    const Comp = asChild ? Slot : "a";
    return (
      <Comp
        ref={ref}
        className={`text-gray-500 hover:text-[#E83F24] transition-colors cursor-pointer ${className}`}
        {...props}
      />
    );
  }
);
BreadcrumbLink.displayName = "BreadcrumbLink";

const BreadcrumbPage = React.forwardRef(({ className = "", ...props }, ref) => (
  <span
    ref={ref}
    role="link"
    aria-disabled="true"
    aria-current="page"
    className={`text-gray-900 font-medium ${className}`}
    {...props}
  />
));
BreadcrumbPage.displayName = "BreadcrumbPage";

const BreadcrumbSeparator = React.forwardRef(
  ({ children, className = "", ...props }, ref) => (
    <li
      ref={ref}
      role="presentation"
      aria-hidden="true"
      className={`text-gray-400 ${className}`}
      {...props}
    >
      {children || <ChevronRight className="w-4 h-4" />}
    </li>
  )
);
BreadcrumbSeparator.displayName = "BreadcrumbSeparator";

export {
  BreadcrumbRoot as Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
};
