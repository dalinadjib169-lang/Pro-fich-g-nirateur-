import React from 'react';
import { cn } from '../../lib/utils';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
}

export function Input({ label, className, ...props }: InputProps) {
  return (
    <div className={cn("flex flex-col gap-1", className)}>
      <label className="text-[10px] text-gray-500 uppercase font-tajawal">{label}</label>
      <input
        className="bg-[#1F1F24] border border-gray-700 rounded p-2 text-sm text-gray-200 focus:outline-none focus:border-indigo-500 transition-all font-cairo placeholder:text-gray-600"
        {...props}
      />
    </div>
  );
}

export function Textarea({ label, className, ...props }: React.TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string }) {
  return (
    <div className={cn("flex flex-col gap-1", className)}>
      <label className="text-[10px] text-gray-500 uppercase font-tajawal">{label}</label>
      <textarea
        className="bg-[#1F1F24] border border-gray-700 rounded p-3 text-sm text-gray-200 focus:outline-none focus:border-indigo-500 transition-all font-cairo placeholder:text-gray-600 min-h-[100px] resize-y"
        {...props}
      />
    </div>
  );
}

export function Select({ label, options, className, ...props }: React.SelectHTMLAttributes<HTMLSelectElement> & { label: string, options: {value: string, label: string}[] }) {
  return (
    <div className={cn("flex flex-col gap-1", className)}>
      <label className="text-[10px] text-gray-500 uppercase font-tajawal">{label}</label>
      <select
        className="bg-[#1F1F24] border border-gray-700 rounded p-2 text-sm text-gray-200 focus:outline-none focus:border-indigo-500 transition-all font-cairo"
        {...props}
      >
        <option value="" disabled hidden>اختر...</option>
        {options.map(opt => (
          <option key={opt.value} value={opt.value}>{opt.label}</option>
        ))}
      </select>
    </div>
  );
}
