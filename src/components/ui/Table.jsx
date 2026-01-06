import React, { useState, useMemo } from "react";
import Input from "./Input";
import Pagination from "./Pagination";
import {
  Search,
  ChevronDown,
  ChevronUp,
  ArrowUpDown,
} from "lucide-react";
import * as Select from "@radix-ui/react-select";

/**
 * Reusable Table component with built-in search and pagination
 *
 * @param {object} props
 * @param {Array} props.columns - Array of column definitions [{ key, label, render?, sortable?, width? }]
 * @param {Array} props.data - Array of data objects to display
 * @param {string} props.keyField - Field to use as unique key (default: 'id')
 * @param {boolean} props.searchable - Enable search functionality (default: true)
 * @param {string} props.searchPlaceholder - Placeholder for search input
 * @param {Function} props.searchFilter - Custom search filter function (data, searchQuery) => boolean
 * @param {boolean} props.paginated - Enable pagination (default: true)
 * @param {number} props.defaultItemsPerPage - Default items per page (default: 10)
 * @param {React.ReactNode} props.emptyState - Custom empty state component
 * @param {string} props.className - Additional CSS classes for table wrapper
 * @param {React.ReactNode} props.actions - Additional actions to display in header (e.g., buttons)
 * @param {boolean} props.striped - Enable striped rows (default: false)
 * @param {boolean} props.hoverable - Enable hover effect on rows (default: true)
 * @param {Function} props.rowClassName - Function to add custom classes to rows (item, rowIndex) => string
 *
 * Column definition:
 * {
 *   key: string - Data field key
 *   label: string - Column header label
 *   render?: (value, row, index) => ReactNode - Custom render function
 *   sortable?: boolean - Enable sorting for this column
 *   width?: string - Column width (e.g., 'w-32', 'w-1/4')
 *   align?: 'left' | 'center' | 'right' - Text alignment (default: 'left')
 * }
 */
const Table = ({
  columns = [],
  data = [],
  keyField = "id",
  searchable = true,
  searchPlaceholder = "Search",
  searchFilter,
  paginated = true,
  defaultItemsPerPage = 5,
  emptyState,
  className = "",
  actions,
  striped = false,
  hoverable = true,
  filterOptions,
  filterValue,
  onFilterChange,
  rowClassName,
}) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(defaultItemsPerPage);
  const [sortConfig, setSortConfig] = useState({ key: null, direction: null });

  // Check if a value is numeric
  const isNumeric = (value) => {
    if (value == null || value === "") return false;
    return !isNaN(value) && !isNaN(parseFloat(value));
  };

  // Default search filter - searches all column values
  const defaultSearchFilter = (item, query) => {
    const lowerQuery = query.toLowerCase();
    return columns.some((column) => {
      const value = item[column.key];
      if (value == null) return false;
      return String(value).toLowerCase().includes(lowerQuery);
    });
  };

  // Sort data
  const sortedData = useMemo(() => {
    if (!sortConfig.key) return data;

    const sorted = [...data].sort((a, b) => {
      let aValue = a[sortConfig.key];
      let bValue = b[sortConfig.key];

      // Handle null/undefined values
      if (aValue == null && bValue == null) return 0;
      if (aValue == null) return 1;
      if (bValue == null) return -1;

      // Array comparison (sort by length)
      if (Array.isArray(aValue) && Array.isArray(bValue)) {
        return sortConfig.direction === 'asc'
          ? aValue.length - bValue.length
          : bValue.length - aValue.length;
      }

      // Numeric comparison
      if (isNumeric(aValue) && isNumeric(bValue)) {
        return sortConfig.direction === 'asc'
          ? parseFloat(aValue) - parseFloat(bValue)
          : parseFloat(bValue) - parseFloat(aValue);
      }

      // String comparison
      const aStr = String(aValue).toLowerCase();
      const bStr = String(bValue).toLowerCase();

      if (sortConfig.direction === 'asc') {
        return aStr.localeCompare(bStr);
      } else {
        return bStr.localeCompare(aStr);
      }
    });

    return sorted;
  }, [data, sortConfig, isNumeric]);

  // Filter data based on search query
  const filteredData = useMemo(() => {
    if (!searchQuery.trim()) return sortedData;
    const filterFn = searchFilter || defaultSearchFilter;
    return sortedData.filter((item) => filterFn(item, searchQuery));
  }, [sortedData, searchQuery, searchFilter, columns]);

  // Pagination logic
  const totalPages = Math.ceil(filteredData.length / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = paginated
    ? filteredData.slice(indexOfFirstItem, indexOfLastItem)
    : filteredData;

  // Reset to page 1 when search changes
  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
    setCurrentPage(1);
  };

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
  };

  const handleItemsPerPageChange = (newItemsPerPage) => {
    setItemsPerPage(newItemsPerPage);
    setCurrentPage(1);
  };

  // Handle column sort
  const handleSort = (columnKey) => {
    setSortConfig((prevConfig) => {
      if (prevConfig.key === columnKey) {
        // Toggle through: asc -> desc -> none
        if (prevConfig.direction === 'asc') {
          return { key: columnKey, direction: 'desc' };
        } else if (prevConfig.direction === 'desc') {
          return { key: null, direction: null };
        }
      }
      // Start with ascending
      return { key: columnKey, direction: 'asc' };
    });
    setCurrentPage(1);
  };

  // Get sort icon for column
  const getSortIcon = (columnKey) => {
    if (sortConfig.key !== columnKey) {
      return <ArrowUpDown className="w-4 h-4 text-gray-400" />;
    }
    return sortConfig.direction === 'asc'
      ? <ChevronUp className="w-4 h-4 text-gray-700" />
      : <ChevronDown className="w-4 h-4 text-gray-700" />;
  };

  // Detect if a column contains numeric data
  const isColumnNumeric = (column) => {
    if (!data.length) return false;
    // Check first few non-null values to determine if column is numeric
    const sampleSize = Math.min(5, data.length);
    const samples = data
      .slice(0, sampleSize)
      .map((item) => item[column.key])
      .filter((val) => val != null && val !== "");

    if (samples.length === 0) return false;
    return samples.every((val) => isNumeric(val));
  };

  // Get alignment class - auto-detect numeric columns
  const getAlignmentClass = (column) => {
    // If align is explicitly set, use that
    if (column.align) {
      switch (column.align) {
        case "center":
          return "text-center";
        case "right":
          return "text-right";
        default:
          return "text-left";
      }
    }
    // Auto-detect: right-align numeric columns
    return isColumnNumeric(column) ? "text-right" : "text-left";
  };

  // Default empty state
  const defaultEmptyState = (
    <div className="text-center py-12">
      <p className="text-gray-500 text-sm">
        {searchQuery ? "No results found" : "No data available"}
      </p>
    </div>
  );

  return (
    <div className={`bg-white rounded-lg shadow overflow-hidden ${className}`}>
      {/* Header with search and actions */}
      {(searchable || actions || filterOptions) && (
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center gap-4">
            {/* Search */}
            {searchable && (
              <div className="flex-1">
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Search className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type="text"
                    placeholder={searchPlaceholder}
                    value={searchQuery}
                    onChange={handleSearchChange}
                    className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none transition-colors"
                  />
                </div>
              </div>
            )}

            {/* Filter Dropdown */}
            {filterOptions && (
              <Select.Root value={filterValue} onValueChange={onFilterChange}>
                <Select.Trigger className="px-4 py-2 border border-gray-300 rounded-md bg-white text-left text-sm flex items-center justify-between hover:border-[#E83F24] focus:outline-none transition-colors min-w-[140px]">
                  <Select.Value />
                  <Select.Icon>
                    <ChevronDown className="w-4 h-4" />
                  </Select.Icon>
                </Select.Trigger>
                <Select.Portal>
                  <Select.Content className="bg-white rounded-lg shadow-lg border border-gray-200 overflow-hidden z-50">
                    <Select.Viewport className="p-1">
                      {filterOptions.map((option) => (
                        <Select.Item
                          key={option.value}
                          value={option.value}
                          className="px-3 py-2 text-sm text-gray-700 cursor-pointer hover:bg-gray-100 rounded outline-none data-[highlighted]:bg-gray-100"
                        >
                          <Select.ItemText>{option.label}</Select.ItemText>
                        </Select.Item>
                      ))}
                    </Select.Viewport>
                  </Select.Content>
                </Select.Portal>
              </Select.Root>
            )}

            {/* Actions */}
            {actions && (
              <div className="flex items-center gap-2">{actions}</div>
            )}
          </div>
        </div>
      )}

      {/* Table */}
      <div className="overflow-x-auto">
        {currentItems.length > 0 ? (
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                {columns.map((column, index) => (
                  <th
                    key={column.key || index}
                    className={`px-4 py-3 text-sm font-semibold text-gray-700 whitespace-nowrap ${getAlignmentClass(
                      column
                    )} ${column.width || ""}`}
                  >
                    {column.sortable ? (
                      <button
                        onClick={() => handleSort(column.key)}
                        className="inline-flex items-center gap-2 hover:text-gray-900 transition-colors"
                      >
                        <span>{column.label}</span>
                        {getSortIcon(column.key)}
                      </button>
                    ) : (
                      column.label
                    )}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {currentItems.map((item, rowIndex) => {
                const globalIndex = indexOfFirstItem + rowIndex;
                return (
                  <tr
                    key={item[keyField] || rowIndex}
                    className={`
                      ${striped && rowIndex % 2 === 1 ? "bg-gray-50" : ""}
                      ${hoverable ? "hover:bg-gray-50" : ""}
                      ${rowClassName ? rowClassName(item, rowIndex) : ""}
                      transition-colors
                    `}
                  >
                    {columns.map((column, colIndex) => (
                      <td
                        key={column.key || colIndex}
                        className={`px-4 py-4 text-sm text-gray-600 ${getAlignmentClass(
                          column
                        )} ${column.width || ""} ${column.sortable ? "pr-[40px]" : ""}`}
                      >
                        {column.render
                          ? column.render(item[column.key], item, globalIndex)
                          : item[column.key]}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        ) : (
          emptyState || defaultEmptyState
        )}
      </div>

      {/* Pagination */}
      {paginated && filteredData.length > 0 && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          itemsPerPage={itemsPerPage}
          totalItems={filteredData.length}
          onPageChange={handlePageChange}
          onItemsPerPageChange={handleItemsPerPageChange}
        />
      )}
    </div>
  );
};

export default Table;
