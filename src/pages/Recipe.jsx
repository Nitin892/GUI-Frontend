import React, { useState } from 'react';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import { CheckCircle, Pencil, Trash2, MoreVertical } from 'lucide-react';
import Table from '../components/ui/Table';
import DatePicker from '../components/DatePicker';

const Recipe = () => {
  const [fromDate, setFromDate] = useState(null);
  const [toDate, setToDate] = useState(null);

  const recipes = [
    { id: 1, name: 'Recipe_v1', dataset: 'Ni_XRD.gr', createdDate: '2025-11-18', version: 'v1.0' },
    { id: 2, name: 'Recipe_v2', dataset: 'Sample_01.gr', createdDate: '2025-11-19', version: 'v1.1' },
    { id: 3, name: 'Recipe_v3', dataset: 'Ni_PDF.gr', createdDate: '2025-11-20', version: 'v2.0' },
  ];

  const columns = [
    {
      key: 'sno',
      label: 'S.No.',
      width: 'w-16',
      align: 'left',
      render: (_, __, index) => index + 1,
    },
    {
      key: 'name',
      label: 'Recipe Name',
      sortable: true,
      render: (value) => <span className="text-blue-600">{value}</span>,
    },
    {
      key: 'dataset',
      label: 'Dataset',
      sortable: true,
    },
    {
      key: 'createdDate',
      label: 'Created Date',
      sortable: true,
    },
    {
      key: 'version',
      label: 'Version',
      sortable: true,
    },
    {
      key: 'actions',
      label: 'Actions',
      width: 'w-[5%]',
      align: 'center',
      render: () => (
        <div className="flex justify-center">
          <DropdownMenu.Root>
            <DropdownMenu.Trigger asChild>
              <button className="p-2 hover:bg-gray-100 rounded-md transition-colors focus:outline-none">
                <MoreVertical className="w-5 h-5 text-gray-600" />
              </button>
            </DropdownMenu.Trigger>
            <DropdownMenu.Portal>
              <DropdownMenu.Content
                className="min-w-[160px] bg-white rounded-lg shadow-lg border border-gray-200 p-1 z-50"
                sideOffset={5}
                align="end"
              >
                <DropdownMenu.Item
                  className="flex items-center gap-2 px-3 py-2 text-sm text-gray-700 cursor-pointer hover:bg-gray-100 rounded outline-none"
                  onSelect={() => {/* TODO: Implement select */}}
                >
                  <CheckCircle className="w-4 h-4" />
                  Select
                </DropdownMenu.Item>
                <DropdownMenu.Item
                  className="flex items-center gap-2 px-3 py-2 text-sm text-gray-700 cursor-pointer hover:bg-gray-100 rounded outline-none"
                  onSelect={() => {/* TODO: Implement edit */}}
                >
                  <Pencil className="w-4 h-4" />
                  Edit
                </DropdownMenu.Item>
                <DropdownMenu.Item
                  className="flex items-center gap-2 px-3 py-2 text-sm text-red-600 cursor-pointer hover:bg-red-50 rounded outline-none"
                  onSelect={() => {/* TODO: Implement delete */}}
                >
                  <Trash2 className="w-4 h-4" />
                  Delete
                </DropdownMenu.Item>
              </DropdownMenu.Content>
            </DropdownMenu.Portal>
          </DropdownMenu.Root>
        </div>
      ),
    },
  ];

  const actions = (
    <>
      <div className="flex items-center gap-2">
        <span className="text-sm text-gray-600">From</span>
        <DatePicker
          selected={fromDate}
          onChange={(date) => setFromDate(date)}
          placeholderText="From date"
        />
      </div>
      <div className="flex items-center gap-2">
        <span className="text-sm text-gray-600">To</span>
        <DatePicker
          selected={toDate}
          onChange={(date) => setToDate(date)}
          placeholderText="To date"
        />
      </div>
    </>
  );

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Recipes</h1>

      <Table
        columns={columns}
        data={recipes}
        keyField="id"
        searchPlaceholder="Search recipes"
        searchable={true}
        paginated={true}
        defaultItemsPerPage={5}
        actions={actions}
      />
    </div>
  );
};

export default Recipe;
