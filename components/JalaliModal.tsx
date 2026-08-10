import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, ChevronRight, X, Calendar as CalendarIcon, Check } from 'lucide-react';
import {
  MONTH_NAMES_FA,
  WEEKDAYS_FA,
  getTodayJalali,
  jalaliMonthLength,
  j2d,
  faNum,
  formatJalaliDate
} from '../utils/jalali';

interface JalaliModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (dateStr: string) => void;
  currentValue?: string;
}

export const JalaliModal: React.FC<JalaliModalProps> = ({
  isOpen,
  onClose,
  onSelect,
  currentValue
}) => {
  const [todayY, todayM, todayD] = getTodayJalali();

  let initialY = todayY;
  let initialM = todayM;

  if (currentValue) {
    const match = currentValue.match(/([0-9۰-۹]{4})\/([0-9۰-۹]{1,2})\/([0-9۰-۹]{1,2})/);
    if (match) {
      const toEn = (s: string) => s.replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)));
      initialY = parseInt(toEn(match[1]), 10) || todayY;
      initialM = parseInt(toEn(match[2]), 10) || todayM;
    }
  }

  const [viewY, setViewY] = useState(initialY);
  const [viewM, setViewM] = useState(initialM);

  if (!isOpen) return null;

  const monthLen = jalaliMonthLength(viewY, viewM);
  const firstJdn = j2d(viewY, viewM, 1);
  const firstWeekday = (firstJdn + 2) % 7; // Saturday = 0

  const prevMonth = () => {
    if (viewM === 1) {
      setViewM(12);
      setViewY(viewY - 1);
    } else {
      setViewM(viewM - 1);
    }
  };

  const nextMonth = () => {
    if (viewM === 12) {
      setViewM(1);
      setViewY(viewY + 1);
    } else {
      setViewM(viewM + 1);
    }
  };

  const handlePick = (day: number) => {
    const formatted = formatJalaliDate(viewY, viewM, day);
    onSelect(formatted);
    onClose();
  };

  const handleToday = () => {
    const formatted = formatJalaliDate(todayY, todayM, todayD);
    onSelect(formatted);
    onClose();
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-xs">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          className="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-sm overflow-hidden"
        >
          {/* Header */}
          <div className="bg-slate-900 text-white p-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CalendarIcon className="w-5 h-5 text-amber-400" />
              <span className="font-semibold text-sm">انتخاب تاریخ ارزیابی (شمسی)</span>
            </div>
            <button
              onClick={onClose}
              className="p-1 hover:bg-slate-800 rounded-lg transition-colors text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Month/Year Navigation */}
          <div className="p-4 border-b border-slate-100 flex items-center justify-between">
            <button
              onClick={nextMonth}
              className="p-1.5 rounded-lg hover:bg-slate-100 transition-colors text-slate-600"
              title="ماه بعد"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
            <div className="font-bold text-slate-800 text-base">
              {MONTH_NAMES_FA[viewM - 1]} {faNum(viewY)}
            </div>
            <button
              onClick={prevMonth}
              className="p-1.5 rounded-lg hover:bg-slate-100 transition-colors text-slate-600"
              title="ماه قبل"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
          </div>

          {/* Calendar Grid */}
          <div className="p-4">
            {/* Weekdays */}
            <div className="grid grid-cols-7 gap-1 text-center mb-2">
              {WEEKDAYS_FA.map((w, idx) => (
                <span key={idx} className="text-xs font-semibold text-slate-400 py-1">
                  {w}
                </span>
              ))}
            </div>

            {/* Days */}
            <div className="grid grid-cols-7 gap-1">
              {Array.from({ length: firstWeekday }).map((_, i) => (
                <div key={`empty-${i}`} className="p-2" />
              ))}
              {Array.from({ length: monthLen }).map((_, i) => {
                const day = i + 1;
                const isToday = viewY === todayY && viewM === todayM && day === todayD;
                return (
                  <button
                    key={`day-${day}`}
                    onClick={() => handlePick(day)}
                    className={`p-2 rounded-xl text-sm font-mono font-medium transition-all ${
                      isToday
                        ? 'bg-amber-500 text-slate-950 font-bold shadow-xs'
                        : 'hover:bg-slate-100 text-slate-700'
                    }`}
                  >
                    {faNum(day)}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Footer Actions */}
          <div className="bg-slate-50 p-3 border-t border-slate-100 flex items-center justify-between text-xs">
            <button
              onClick={handleToday}
              className="px-3 py-1.5 rounded-lg bg-amber-100 text-amber-900 font-medium hover:bg-amber-200 transition-colors flex items-center gap-1"
            >
              <Check className="w-3.5 h-3.5" />
              انتخاب امروز ({faNum(todayY)}/{faNum(String(todayM).padStart(2, '0'))}/{faNum(String(todayD).padStart(2, '0'))})
            </button>
            <button
              onClick={() => {
                onSelect('');
                onClose();
              }}
              className="text-slate-500 hover:text-slate-800 transition-colors font-medium"
            >
              پاک کردن
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
