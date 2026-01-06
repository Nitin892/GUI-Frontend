import React, { useState } from 'react';
import * as Checkbox from '@radix-ui/react-checkbox';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import { Check, Filter, RefreshCw, Download } from 'lucide-react';
import Table from '../components/ui/Table';

const Query = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedItems, setSelectedItems] = useState([]);

  const queryData = [
    { id: 1, fileName: 'TECHNIQUE_20240214_Pt.txt', fileType: 'DEFAULT', element: 'Pt' },
    { id: 2, fileName: 'Pt_bar.txt', fileType: 'DEFAULT', element: 'Pt' },
    { id: 3, fileName: 'TECHNIQUE_20230214_Pt.nor', fileType: 'DEFAULT', element: 'Pt' },
    { id: 4, fileName: 'Pd.chi', fileType: 'DEFAULT', element: 'Pd' },
    { id: 5, fileName: 'Pt.dat', fileType: 'DEFAULT', element: 'Pt' },
    { id: 6, fileName: 'FQFP_MA_249522_B_EC.txt', fileType: 'DEFAULT', element: 'Pt' },
    { id: 7, fileName: 'FQFP_MA_249522_B_EC.chi#', fileType: 'DEFAULT', element: 'Pt' },
    { id: 8, fileName: 'FQFP_MA_249522_B_EC.nor', fileType: 'DEFAULT', element: 'Pt' },
    { id: 9, fileName: 'Pt_bar.txt', fileType: 'DEFAULT', element: 'Pt' },
    { id: 10, fileName: 'Pt_Pt_30_250t_01_50_05.chi', fileType: 'DEFAULT', element: 'Pt' },
  ];

  const handleSelectAll = (checked) => {
    if (checked) {
      setSelectedItems(queryData.map(item => item.id));
    } else {
      setSelectedItems([]);
    }
  };

  const handleSelectItem = (id, checked) => {
    if (checked) {
      setSelectedItems([...selectedItems, id]);
    } else {
      setSelectedItems(selectedItems.filter(itemId => itemId !== id));
    }
  };

  const handleSearch = () => {
    // TODO: Implement search API call
  };

  const handleDownload = () => {
    // TODO: Implement download functionality
  };

  const handleRefresh = () => {
    setSearchTerm('');
    setSelectedItems([]);
  };

  const columns = [
    {
      key: 'checkbox',
      label: (
        <Checkbox.Root
          checked={selectedItems.length === queryData.length}
          onCheckedChange={handleSelectAll}
          className="w-5 h-5 rounded border-2 border-gray-300 bg-white data-[state=checked]:bg-[#E83F24] data-[state=checked]:border-[#E83F24] flex items-center justify-center"
        >
          <Checkbox.Indicator>
            <Check className="w-4 h-4 text-white" />
          </Checkbox.Indicator>
        </Checkbox.Root>
      ),
      width: 'w-12',
      render: (_, item) => (
        <Checkbox.Root
          checked={selectedItems.includes(item.id)}
          onCheckedChange={(checked) => handleSelectItem(item.id, checked)}
          className="w-5 h-5 rounded border-2 border-gray-300 bg-white data-[state=checked]:bg-[#E83F24] data-[state=checked]:border-[#E83F24] flex items-center justify-center"
        >
          <Checkbox.Indicator>
            <Check className="w-4 h-4 text-white" />
          </Checkbox.Indicator>
        </Checkbox.Root>
      ),
    },
    {
      key: 'sno',
      label: 'S.No.',
      width: 'w-16',
      align: 'right',
      render: (_, __, index) => index + 1,
    },
    {
      key: 'fileName',
      label: 'File Name',
      render: (value) => (
        <a href="#" className="text-blue-600 hover:underline">
          {value}
        </a>
      ),
    },
    {
      key: 'fileType',
      label: 'File Type',
    },
    {
      key: 'element',
      label: 'Element',
    },
  ];

  return (
    <div className="p-6">
      {/* Search Section */}
      <div className="bg-white rounded-lg shadow-sm p-6 mb-6 overflow-hidden">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Search</h2>
        <div className="flex gap-3 items-center">
          <input
            type="text"
            placeholder="Search elements e.g. Pt"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="flex-1 px-4 py-2 border border-gray-300 rounded-md text-sm focus:outline-none"
          />
          <DropdownMenu.Root>
            <DropdownMenu.Trigger asChild>
              <button className="p-2 border border-gray-300 rounded-md hover:bg-gray-50">
                <Filter className="w-5 h-5 text-[#E83F24]" />
              </button>
            </DropdownMenu.Trigger>
            <DropdownMenu.Portal>
              <DropdownMenu.Content className="min-w-[180px] bg-white rounded-lg shadow-lg border border-gray-200 p-1 z-50" sideOffset={5}>
                <DropdownMenu.Item className="px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded cursor-pointer">
                  All Elements
                </DropdownMenu.Item>
                <DropdownMenu.Item className="px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded cursor-pointer">
                  Pt (Platinum)
                </DropdownMenu.Item>
                <DropdownMenu.Item className="px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded cursor-pointer">
                  Pd (Palladium)
                </DropdownMenu.Item>
                <DropdownMenu.Separator className="h-px bg-gray-200 my-1" />
                <DropdownMenu.Item className="px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded cursor-pointer">
                  .txt Files
                </DropdownMenu.Item>
                <DropdownMenu.Item className="px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded cursor-pointer">
                  .chi Files
                </DropdownMenu.Item>
              </DropdownMenu.Content>
            </DropdownMenu.Portal>
          </DropdownMenu.Root>
          <button onClick={handleRefresh} className="p-2 border border-gray-300 rounded-md hover:bg-gray-50">
            <RefreshCw className="w-5 h-5 text-gray-600" />
          </button>
          <button onClick={handleSearch} className="px-6 py-2 bg-[#E83F24] text-white rounded-md text-sm font-medium hover:bg-[#d63820] transition-colors">
            Search
          </button>
          <button onClick={handleDownload} className="px-6 py-2 bg-gray-600 text-white rounded-md text-sm font-medium hover:bg-gray-700 transition-colors flex items-center gap-2">
            <Download className="w-5 h-5" />
            Download
          </button>
        </div>
      </div>

      {/* Results Table */}
      <Table
        columns={columns}
        data={queryData}
        keyField="id"
        searchable={false}
        paginated={true}
        defaultItemsPerPage={5}
      />
    </div>
  );
};

export default Query;
