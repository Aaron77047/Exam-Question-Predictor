import React from 'react';
import { LucideIcon, AlertCircle, CheckCircle2 } from 'lucide-react';

interface InputFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder: string;
  disabled: boolean;
  icon?: LucideIcon;
  helperText?: string;
  error?: string;
  isValid?: boolean;
  required?: boolean;
}

export const InputField: React.FC<InputFieldProps> = ({ 
  id, 
  label, 
  value, 
  onChange, 
  placeholder, 
  disabled, 
  icon: Icon, 
  helperText, 
  error, 
  isValid,
  required = false
}) => {
  return (
    <div className="flex flex-col space-y-1.5 w-full">
      <label 
        htmlFor={id} 
        className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center justify-between"
      >
        <span>
          {label}
          {required && <span className="text-rose-500 ml-0.5">*</span>}
        </span>
        {isValid && !error && value && (
          <span className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" /> Valid
          </span>
        )}
      </label>

      <div className="relative flex items-center">
        {Icon && (
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400 dark:text-slate-500">
            <Icon className="h-4 w-4" />
          </div>
        )}
        
        <input
          id={id}
          type="text"
          value={value}
          onChange={onChange}
          disabled={disabled}
          placeholder={placeholder}
          className={`
            w-full h-10 rounded-lg border text-xs sm:text-sm font-normal text-slate-900 dark:text-slate-100 
            bg-white dark:bg-slate-900 transition-colors
            disabled:opacity-50 disabled:cursor-not-allowed
            focus:outline-none focus:ring-2 focus:ring-offset-0
            ${Icon ? 'pl-9 pr-8' : 'px-3 pr-8'}
            ${error 
              ? 'border-rose-400 dark:border-rose-500 focus:border-rose-500 focus:ring-rose-500/20' 
              : isValid && value
              ? 'border-emerald-300 dark:border-emerald-700 focus:border-emerald-500 focus:ring-emerald-500/20'
              : 'border-slate-300 dark:border-slate-700 hover:border-slate-400 dark:hover:border-slate-600 focus:border-indigo-500 focus:ring-indigo-500/20'
            }
          `}
        />
      </div>
      
      {error ? (
        <p className="text-[11px] font-medium text-rose-500 dark:text-rose-400 flex items-center gap-1 mt-0.5">
          <AlertCircle className="w-3 h-3 shrink-0" />
          {error}
        </p>
      ) : helperText ? (
        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{helperText}</p>
      ) : null}
    </div>
  );
};

export default React.memo(InputField);
