import * as Select from "@radix-ui/react-select";
import { ChevronDown } from "lucide-react";
import Input from "./Input";

const SearchFilter = ({
  searchValue,
  onSearchChange,
  filterValue,
  onFilterChange,
  searchPlaceholder = "Search",
  filterOptions = []
}) => {
  return (
    <div className="flex gap-4">
      <div className="flex-1 relative">
        <Input
          type="text"
          placeholder={searchPlaceholder}
          value={searchValue}
          onChange={onSearchChange}
        />
      </div>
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
                  className="px-4 py-2 hover:bg-[#E83F24]/5 cursor-pointer outline-none rounded text-sm"
                >
                  <Select.ItemText>{option.label}</Select.ItemText>
                </Select.Item>
              ))}
            </Select.Viewport>
          </Select.Content>
        </Select.Portal>
      </Select.Root>
    </div>
  );
};

export default SearchFilter;
