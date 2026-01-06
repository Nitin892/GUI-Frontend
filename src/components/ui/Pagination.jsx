import * as Select from "@radix-ui/react-select";
import { ChevronDown } from "lucide-react";

const Pagination = ({
  currentPage,
  totalPages,
  itemsPerPage,
  totalItems,
  onPageChange,
  onItemsPerPageChange,
}) => {
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;

  const handlePreviousPage = () => {
    if (currentPage > 1) {
      onPageChange(currentPage - 1);
    }
  };

  const handleNextPage = () => {
    if (currentPage < totalPages) {
      onPageChange(currentPage + 1);
    }
  };

  // Generate page numbers for pagination (max 3 visible pages)
  const getPageNumbers = () => {
    const pages = [];
    const maxVisiblePages = 3;

    if (totalPages <= maxVisiblePages) {
      // Show all pages if total is 3 or less
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      // Always show first page
      pages.push(1);

      if (currentPage <= 2) {
        // Near the beginning: show [1, 2, 3, ..., last]
        pages.push(2);
        pages.push(3);
        pages.push("...");
        pages.push(totalPages);
      } else if (currentPage >= totalPages - 1) {
        // Near the end: show [1, ..., last-2, last-1, last]
        pages.push("...");
        pages.push(totalPages - 2);
        pages.push(totalPages - 1);
        pages.push(totalPages);
      } else {
        // In the middle: show [1, ..., current, ..., last]
        pages.push("...");
        pages.push(currentPage);
        pages.push("...");
        pages.push(totalPages);
      }
    }

    return pages;
  };

  return (
    <div className="flex items-center justify-between p-4 border-t border-gray-200 bg-white">
      {/* Left side - Items per page selector */}
      <div className="flex items-center gap-2">
        <span className="text-sm text-gray-700">Show</span>
        <Select.Root
          value={String(itemsPerPage)}
          onValueChange={(value) => onItemsPerPageChange(Number(value))}
        >
          <Select.Trigger className="px-3 py-1 border border-gray-300 rounded-md bg-white text-left text-sm flex items-center justify-between hover:border-[#E83F24] focus:outline-none transition-colors min-w-[70px]">
            <Select.Value />
            <Select.Icon>
              <ChevronDown className="w-4 h-4 ml-2" />
            </Select.Icon>
          </Select.Trigger>
          <Select.Portal>
            <Select.Content className="bg-white rounded-lg shadow-lg border border-gray-200 overflow-hidden z-50">
              <Select.Viewport className="p-1">
                <Select.Item
                  value="5"
                  className="px-4 py-2 hover:bg-[#E83F24]/5 cursor-pointer outline-none rounded text-sm"
                >
                  <Select.ItemText>5</Select.ItemText>
                </Select.Item>
                <Select.Item
                  value="10"
                  className="px-4 py-2 hover:bg-[#E83F24]/5 cursor-pointer outline-none rounded text-sm"
                >
                  <Select.ItemText>10</Select.ItemText>
                </Select.Item>
                <Select.Item
                  value="25"
                  className="px-4 py-2 hover:bg-[#E83F24]/5 cursor-pointer outline-none rounded text-sm"
                >
                  <Select.ItemText>25</Select.ItemText>
                </Select.Item>
              </Select.Viewport>
            </Select.Content>
          </Select.Portal>
        </Select.Root>
        <span className="text-sm text-gray-700">entries per page</span>
      </div>

      {/* Center - Showing info */}
      <div className={`text-sm text-gray-600 ${totalPages <= 1 ? 'flex-1 text-center' : ''}`}>
        Showing {indexOfFirstItem + 1} to {Math.min(indexOfLastItem, totalItems)}{" "}
        of {totalItems} entries
      </div>

      {/* Right side - Pagination controls (only show if more than 1 page) */}
      {totalPages > 1 && (
        <div className="flex items-center gap-2">
          <button
            onClick={handlePreviousPage}
            disabled={currentPage === 1}
            className={`px-3 py-2 text-sm font-medium rounded-md transition-colors ${
              currentPage === 1
                ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                : "bg-white text-gray-700 border border-gray-300 hover:bg-gray-50"
            }`}
          >
            Previous
          </button>

          {getPageNumbers().map((page, index) => (
            <button
              key={index}
              onClick={() => typeof page === "number" && onPageChange(page)}
              disabled={page === "..."}
              className={`min-w-[40px] h-10 rounded-md text-sm font-medium transition-colors ${
                page === currentPage
                  ? "bg-[#E83F24] text-white"
                  : page === "..."
                  ? "text-gray-400 cursor-default"
                  : "border border-gray-300 text-gray-700 hover:bg-gray-50"
              }`}
            >
              {page}
            </button>
          ))}

          <button
            onClick={handleNextPage}
            disabled={currentPage === totalPages}
            className={`px-3 py-2 text-sm font-medium rounded-md transition-colors ${
              currentPage === totalPages
                ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                : "bg-white text-gray-700 border border-gray-300 hover:bg-gray-50"
            }`}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};

export default Pagination;
