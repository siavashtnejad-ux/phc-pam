import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AssessmentState } from '../data/types';
import { getOverallScorePct, getBandForPct, getToneClasses } from '../utils/scoreCalculator';
import { faNum } from '../utils/jalali';
import { FolderOpen, X, Trash2, Calendar, User, Clock, Check } from 'lucide-react';

interface SavedModalProps {
  isOpen: boolean;
  onClose: () => void;
  savedMap: Record<string, AssessmentState>;
  onLoadSave: (savedState: AssessmentState) => void;
  onDeleteSave: (keyName: string) => void;
}

export const SavedModal: React.FC<SavedModalProps> = ({
  isOpen,
  onClose,
  savedMap,
  onLoadSave,
  onDeleteSave,
}) => {
  if (!isOpen) return null;

  const names = Object.keys(savedMap);

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-xs">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          className="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-lg overflow-hidden flex flex-col max-h-[85vh]"
        >
          {/* Header */}
          <div className="bg-slate-900 text-white p-4 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2">
              <FolderOpen className="w-5 h-5 text-amber-400" />
              <span className="font-semibold text-sm">مدیریت و بارگذاری خودارزیابی‌ها</span>
            </div>
            <button
              onClick={onClose}
              className="p-1 hover:bg-slate-800 rounded-lg transition-colors text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* List Content */}
          <div className="p-4 overflow-y-auto space-y-3 flex-1">
            {names.length === 0 ? (
              <div className="text-center py-12 text-slate-400 text-xs">
                هیچ خودارزیابی ذخیره‌شده‌ای یافت نشد.
              </div>
            ) : (
              names.map((name) => {
                const itemState = savedMap[name];
                const overall = getOverallScorePct(itemState);
                const band = getBandForPct(overall);
                const tone = getToneClasses(band.tone);

                return (
                  <div
                    key={name}
                    className="p-3.5 border border-slate-200 rounded-xl hover:border-amber-400 transition-all bg-slate-50/50 hover:bg-white flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-bold text-sm text-slate-900 truncate">{name}</span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${tone.bg} ${tone.text} ${tone.border}`}
                        >
                          {band.label} ({overall === null ? '—' : `${faNum(overall)}٪`})
                        </span>
                      </div>

                      <div className="flex items-center gap-3 text-[11px] text-slate-500 flex-wrap">
                        {itemState.meta.network && (
                          <span className="flex items-center gap-1">
                            <User className="w-3 h-3 text-slate-400" />
                            {itemState.meta.network}
                          </span>
                        )}
                        {itemState.meta.date && (
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3 h-3 text-slate-400" />
                            {itemState.meta.date}
                          </span>
                        )}
                        {itemState._savedAt && (
                          <span className="flex items-center gap-1 text-slate-400 font-mono text-[10px]">
                            <Clock className="w-3 h-3" />
                            {new Date(itemState._savedAt).toLocaleDateString('fa-IR')}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={() => {
                          onLoadSave(itemState);
                          onClose();
                        }}
                        className="p-2 bg-slate-900 hover:bg-slate-800 text-amber-400 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer"
                        title="بارگذاری خودارزیابی"
                      >
                        <Check className="w-4 h-4" />
                        <span>انتخاب</span>
                      </button>

                      <button
                        onClick={() => onDeleteSave(name)}
                        className="p-2 hover:bg-rose-50 text-slate-400 hover:text-rose-600 rounded-lg transition-colors cursor-pointer"
                        title="حذف"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Footer */}
          <div className="p-3 bg-slate-50 border-t border-slate-100 text-left shrink-0">
            <button
              onClick={onClose}
              className="px-4 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-medium rounded-lg transition-colors"
            >
              بستن
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
