import React, { useRef } from 'react';
import { AssessmentState } from '../data/types';
import { getOverallScorePct, getBandForPct, getToneClasses } from '../utils/scoreCalculator';
import { faNum } from '../utils/jalali';
import {
  Save,
  FolderOpen,
  RotateCcw,
  Download,
  Upload,
  Printer,
  BarChart2
} from 'lucide-react';

interface ToolbarProps {
  state: AssessmentState;
  onSave: () => void;
  onOpenLoadModal: () => void;
  onNewAssessment: () => void;
  onExportJson: () => void;
  onImportJson: (imported: AssessmentState) => void;
  onPrint: () => void;
  onToggleCompare: () => void;
  isCompareActive: boolean;
}

export const Toolbar: React.FC<ToolbarProps> = ({
  state,
  onSave,
  onOpenLoadModal,
  onNewAssessment,
  onExportJson,
  onImportJson,
  onPrint,
  onToggleCompare,
  isCompareActive,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const overall = getOverallScorePct(state);
  const band = getBandForPct(overall);
  const toneStyle = getToneClasses(band.tone);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (parsed && typeof parsed === 'object' && parsed.meta) {
          onImportJson(parsed);
        } else {
          alert('فایل JSON معتبر برای خودارزیابی PAM-PHC نیست.');
        }
      } catch (err) {
        alert('خطا در خواندن فایل JSON.');
      }
    };
    reader.readAsText(file);
    if (e.target) e.target.value = '';
  };

  return (
    <div className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-xs backdrop-blur-md bg-white/95">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
        {/* Action Button Row */}
        <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
          <button
            onClick={onSave}
            className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-slate-50 text-xs font-medium rounded-lg flex items-center gap-1.5 shadow-2xs transition-colors cursor-pointer"
          >
            <Save className="w-3.5 h-3.5 text-amber-400" />
            <span>ذخیره</span>
          </button>

          <button
            onClick={onOpenLoadModal}
            className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <FolderOpen className="w-3.5 h-3.5 text-slate-500" />
            <span>بارگذاری</span>
          </button>

          <button
            onClick={onNewAssessment}
            className="px-3 py-1.5 hover:bg-slate-100 text-slate-600 hover:text-slate-900 text-xs font-medium rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 text-slate-400" />
            <span>پیش‌نویس جدید</span>
          </button>

          <div className="h-4 w-px bg-slate-200 mx-1 hidden sm:block" />

          <button
            onClick={onExportJson}
            className="px-2.5 py-1.5 hover:bg-slate-100 text-slate-600 text-xs font-medium rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
            title="خروجی فایل JSON"
          >
            <Download className="w-3.5 h-3.5 text-slate-500" />
            <span className="hidden sm:inline">خروجی JSON</span>
          </button>

          <button
            onClick={() => fileInputRef.current?.click()}
            className="px-2.5 py-1.5 hover:bg-slate-100 text-slate-600 text-xs font-medium rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
            title="ورودی فایل JSON"
          >
            <Upload className="w-3.5 h-3.5 text-slate-500" />
            <span className="hidden sm:inline">ورودی JSON</span>
          </button>

          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept=".json"
            className="hidden"
          />

          <button
            onClick={onPrint}
            className="px-2.5 py-1.5 hover:bg-slate-100 text-slate-600 text-xs font-medium rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
            title="چاپ یا ذخیره PDF"
          >
            <Printer className="w-3.5 h-3.5 text-slate-500" />
            <span className="hidden sm:inline">چاپ گزارش</span>
          </button>

          <button
            onClick={onToggleCompare}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer ${
              isCompareActive
                ? 'bg-amber-500 text-slate-950 shadow-xs'
                : 'bg-amber-100 text-amber-900 hover:bg-amber-200'
            }`}
          >
            <BarChart2 className="w-3.5 h-3.5" />
            <span>مقایسه شبکه‌ها</span>
          </button>
        </div>

        {/* Overall Live Score Badge */}
        <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1 text-xs">
          <span className="text-slate-500 font-medium">امتیاز کل وزنی:</span>
          <span className="font-mono font-bold text-slate-900 text-sm">
            {overall === null ? '—' : `${faNum(overall)}٪`}
          </span>
          <span
            className={`px-2 py-0.5 rounded-full text-[11px] font-bold border ${toneStyle.bg} ${toneStyle.text} ${toneStyle.border}`}
          >
            {band.label}
          </span>
        </div>
      </div>
    </div>
  );
};
