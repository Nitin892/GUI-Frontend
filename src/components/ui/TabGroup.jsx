import React from "react";

/**
 * Modern tab navigation component with slate background
 *
 * @example
 * <TabGroup value={activeTab} onValueChange={setActiveTab}>
 *   <TabGroup.Tab value="tab1">Tab 1</TabGroup.Tab>
 *   <TabGroup.Tab value="tab2">Tab 2</TabGroup.Tab>
 * </TabGroup>
 */
const TabGroup = ({ value, onValueChange, children, className = "" }) => {
  return (
    <div
      className={`flex gap-3 mb-4 -mx-2 -mt-2 p-2 shadow-sm border rounded-xl bg-slate-100 ${className}`}
    >
      {React.Children.map(children, (child) => {
        if (React.isValidElement(child)) {
          return React.cloneElement(child, {
            isActive: child.props.value === value,
            onClick: () => onValueChange(child.props.value),
          });
        }
        return child;
      })}
    </div>
  );
};

const Tab = ({ value, isActive, onClick, children, className = "" }) => {
  return (
    <button
      onClick={onClick}
      className={`px-6 py-3 text-sm font-medium flex-1 rounded-md transition-all ${
        isActive
          ? "bg-white text-[#E83F24] border border-slate-300 shadow-sm"
          : "text-gray-700 hover:bg-slate-200"
      } ${className}`}
    >
      {children}
    </button>
  );
};

TabGroup.Tab = Tab;

export default TabGroup;
