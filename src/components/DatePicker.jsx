import React from 'react';
import ReactDatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { Calendar } from 'lucide-react';

const DatePicker = ({ selected, onChange, placeholderText = 'Select date', className = '' }) => {
  return (
    <div className="relative w-full">
      <ReactDatePicker
        selected={selected}
        onChange={onChange}
        dateFormat="yyyy/MM/dd"
        placeholderText={placeholderText}
        wrapperClassName="w-full"
        className={`pl-3 pr-10 py-2 border border-gray-300 rounded-md text-sm w-full focus:outline-none ${className}`}
      />
      <Calendar className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
    </div>
  );
};

export default DatePicker;
