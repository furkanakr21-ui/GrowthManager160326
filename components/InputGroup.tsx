
import React from 'react';

interface InputGroupProps {
  label: string;
  value: number;
  onChange: (val: number) => void;
  unit?: string;
  icon?: React.ReactNode;
  step?: number;
  min?: number;
  max?: number;
  tooltip?: string;
  error?: string;
  disabled?: boolean;
}

export const InputGroup: React.FC<InputGroupProps> = ({
  label,
  value,
  onChange,
  unit,
  icon,
  step = 1,
  min = 0,
  max,
  tooltip,
  error,
  disabled,
}) => {
  return (
    <div className="group">
      <div className="flex items-center gap-2 mb-1.5">
        <label className={`text-sm font-medium transition-colors ${error ? 'text-red-500 dark:text-red-400' : 'text-slate-600 dark:text-slate-300 group-focus-within:text-primary-600 dark:group-focus-within:text-primary-500'}`}>
          {label}
        </label>
        {tooltip && (
          <div className="group/tooltip relative">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4 text-slate-400 cursor-help hover:text-primary-500 transition-colors">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zM8.94 6.94a.75.75 0 11-1.061-1.061 3 3 0 112.871 5.026v.345a.75.75 0 01-1.5 0v-.5c0-.72.57-1.172 1.081-1.287A1.5 1.5 0 108.94 6.94zM10 15a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
            </svg>
            <div className="absolute left-0 bottom-full mb-2 w-48 p-2 bg-slate-800 text-xs text-white rounded shadow-lg opacity-0 invisible group-hover/tooltip:opacity-100 group-hover/tooltip:visible transition-all z-10">
              {tooltip}
            </div>
          </div>
        )}
      </div>
      <div className="relative rounded-xl shadow-sm transition-all duration-200">
        {icon && (
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400 group-focus-within:text-primary-500 transition-colors">
            {icon}
          </div>
        )}
        <input
          type="number"
          value={value}
          onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
          disabled={disabled}
          className={`block w-full rounded-xl border-0 py-3 text-slate-900 dark:text-white ring-1 ring-inset placeholder:text-slate-400 focus:ring-2 focus:ring-inset sm:text-sm sm:leading-6 transition-all shadow-sm ${
            disabled ? 'bg-slate-100 dark:bg-dark-900/50 opacity-60 cursor-not-allowed' : 'bg-white dark:bg-dark-800'
          } ${error ? 'ring-red-300 dark:ring-red-700 focus:ring-red-500' : 'ring-slate-200 dark:ring-dark-700 focus:ring-primary-500'} ${
            icon ? 'pl-10' : 'pl-3'
          } ${unit ? 'pr-12' : 'pr-3'}`}
          step={step}
          min={min}
          max={max}
        />
        {unit && (
          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3">
            <span className="text-slate-400 font-medium sm:text-xs bg-slate-100 dark:bg-dark-700 px-2 py-0.5 rounded text-[10px] tracking-wide uppercase">
              {unit}
            </span>
          </div>
        )}
      </div>
      {error && (
        <p className="mt-1 text-xs text-red-500 dark:text-red-400">{error}</p>
      )}
    </div>
  );
};
