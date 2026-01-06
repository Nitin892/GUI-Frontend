import React, { useState } from 'react';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import { FolderOpen, Pencil, Check, Trash2, MoreVertical } from 'lucide-react';
import Table from '../components/ui/Table';
import DatePicker from '../components/DatePicker';

const Stage = () => {
  const [fromDate, setFromDate] = useState(null);
  const [toDate, setToDate] = useState(null);

  const stages = [
    { id: 1, name: 'Stage_Analysis_1', createdDate: '2025-11-18', status: 'In Progress', version: 'v1.0' },
    { id: 2, name: 'Stage_Preprocessing_1', createdDate: '2025-11-19', status: 'In Progress', version: 'v1.1' },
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
      label: 'Stage Name',
      sortable: true,
      render: (value) => <span className="text-blue-600">{value}</span>,
    },
    {
      key: 'createdDate',
      label: 'Created Date',
      sortable: true,
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (value) => (
        <span className="px-2 py-1 bg-yellow-100 text-yellow-800 rounded text-xs">
          {value}
        </span>
      ),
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
                  onSelect={() => {/* TODO: Implement open */}}
                >
                  <FolderOpen className="w-4 h-4" />
                  Open
                </DropdownMenu.Item>
                <DropdownMenu.Item
                  className="flex items-center gap-2 px-3 py-2 text-sm text-gray-700 cursor-pointer hover:bg-gray-100 rounded outline-none"
                  onSelect={() => {/* TODO: Implement edit */}}
                >
                  <Pencil className="w-4 h-4" />
                  Edit
                </DropdownMenu.Item>
                <DropdownMenu.Item
                  className="flex items-center gap-2 px-3 py-2 text-sm text-gray-700 cursor-pointer hover:bg-gray-100 rounded outline-none"
                  onSelect={() => {/* TODO: Implement complete */}}
                >
                  <Check className="w-4 h-4" />
                  Complete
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
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Stages</h1>

      <Table
        columns={columns}
        data={stages}
        keyField="id"
        searchPlaceholder="Search stages"
        searchable={true}
        paginated={true}
        defaultItemsPerPage={5}
        actions={actions}
      />
    </div>
  );
};

export default Stage;
