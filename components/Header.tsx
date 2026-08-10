import React, { useState } from 'react';
import { AssessmentMeta } from '../data/types';
import { JalaliModal } from './JalaliModal';
import { Building2, UserCheck, Calendar, ShieldCheck } from 'lucide-react';

interface HeaderProps {
  meta: AssessmentMeta;
  onChange: (updated: Partial<AssessmentMeta>) => void;
}

export const Header: React.FC<HeaderProps> = ({ meta, onChange }) => {
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);

  return (
    <header className="bg-slate-900 text-white border-b-4 border-amber-500 shadow-md relative overflow-hidden">
      {/* Decorative background grid texture */}
      <div className="absolute inset-0 opacity-5 pointer-events-none bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px]" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 relative z-10">
        {/* Subheader Eyebrow */}
        <div className="flex items-center gap-2 text-xs font-mono tracking-wider text-amber-400 font-medium mb-2">
          <ShieldCheck className="w-4 h-4 text-amber-400" />
          <span>PAM-PHC · مدل بومی ارزیابی عملکرد خدمات اولیه سلامت</span>
        </div>

        {/* Title & Metadata Layout */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-50 tracking-tight leading-tight">
              ابزار خودارزیابی عملکرد شبکه بهداشت
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 mt-1.5 leading-relaxed">
              ارزیابی مبتنی بر شواهد سامانه‌ای و میدانی بر اساس معیارهای جامع عملکردی مراکز سلامت اولیه
            </p>
          </div>

          {/* Form Input Metadata Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full lg:w-auto">
            {/* Network Name */}
            <div className="bg-slate-800/80 border border-slate-700/80 rounded-xl p-3 focus-within:border-amber-500 transition-colors">
              <label className="block text-[11px] font-medium text-slate-400 mb-1 flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-amber-400" />
                نام شبکه بهداشت
              </label>
              <input
                type="text"
                value={meta.network}
                onChange={(e) => onChange({ network: e.target.value })}
                placeholder="مثال: شبکه بهداشت و درمان..."
                className="w-full bg-transparent text-xs text-white placeholder-slate-500 focus:outline-none"
              />
            </div>

            {/* Evaluator */}
            <div className="bg-slate-800/80 border border-slate-700/80 rounded-xl p-3 focus-within:border-amber-500 transition-colors">
              <label className="block text-[11px] font-medium text-slate-400 mb-1 flex items-center gap-1.5">
                <UserCheck className="w-3.5 h-3.5 text-amber-400" />
                ارزیاب / تکمیل‌کننده
              </label>
              <input
                type="text"
                value={meta.evaluator}
                onChange={(e) => onChange({ evaluator: e.target.value })}
                placeholder="نام و سمت ارزیاب..."
                className="w-full bg-transparent text-xs text-white placeholder-slate-500 focus:outline-none"
              />
            </div>

            {/* Date Button/Input */}
            <div className="bg-slate-800/80 border border-slate-700/80 rounded-xl p-3 hover:border-amber-500/80 transition-colors cursor-pointer" onClick={() => setIsDatePickerOpen(true)}>
              <label className="block text-[11px] font-medium text-slate-400 mb-1 flex items-center gap-1.5 cursor-pointer">
                <Calendar className="w-3.5 h-3.5 text-amber-400" />
                تاریخ ارزیابی
              </label>
              <div className="text-xs text-white font-mono font-medium truncate">
                {meta.date || <span className="text-slate-500 font-sans">انتخاب تاریخ شمسی...</span>}
              </div>
            </div>
          </div>
        </div>
      </div>

      <JalaliModal
        isOpen={isDatePickerOpen}
        onClose={() => setIsDatePickerOpen(false)}
        onSelect={(dateStr) => onChange({ date: dateStr })}
        currentValue={meta.date}
      />
    </header>
  );
};
