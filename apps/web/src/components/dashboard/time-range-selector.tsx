'use client';

import { useState } from 'react';

interface TimeRangeSelectorProps {
  onChange?: (range: string) => void;
}

export function TimeRangeSelector({ onChange }: TimeRangeSelectorProps) {
  const [activeRange, setActiveRange] = useState('24h');

  const ranges = [
    { label: '1 Hour', value: '1h' },
    { label: '6 Hours', value: '6h' },
    { label: '24 Hours', value: '24h' },
    { label: '7 Days', value: '7d' },
  ];

  const handleRangeChange = (value: string) => {
    setActiveRange(value);
    if (onChange) onChange(value);
  };

  return (
    <div className="flex bg-slate-950/60 p-1 border border-white/5 rounded-xl">
      {ranges.map((range) => (
        <button
          key={range.value}
          onClick={() => handleRangeChange(range.value)}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-300 ${
            activeRange === range.value
              ? 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-md shadow-indigo-500/10'
              : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
          }`}
        >
          {range.label}
        </button>
      ))}
    </div>
  );
}
