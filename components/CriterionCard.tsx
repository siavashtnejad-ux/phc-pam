import React from 'react';
import { Criterion, AssessmentState } from '../data/types';
import { LEVELS, CRITICAL_CRITERIA_CODES } from '../data/phcData';
import { getCriterionScore, getEvidenceCompletion } from '../utils/scoreCalculator';
import { faNum } from '../utils/jalali';
import { AlertTriangle, FileText, CheckCircle2 } from 'lucide-react';

interface CriterionCardProps {
  criterion: Criterion;
  state: AssessmentState;
  onToggleEvidence: (code: string) => void;
  onUpdateNote: (text: string) => void;
  onSelectLevel: (score: number | null) => void;
}

export const CriterionCard: React.FC<CriterionCardProps> = ({
  criterion,
  state,
  onToggleEvidence,
  onUpdateNote,
  onSelectLevel,
}) => {
  const currentScore = getCriterionScore(criterion.id, state);
  const { done, total } = getEvidenceCompletion(criterion, state);
  const isCritical = CRITICAL_CRITERIA_CODES.includes(criterion.code);
  const note = state.notes[criterion.id] || '';

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs transition-shadow hover:shadow-md">
      {/* Header */}
      <div className="flex items-start justify-between gap-3 mb-4">
        <div className="flex items-start gap-3">
          <span className="font-mono text-xs font-bold bg-slate-900 text-slate-50 px-2.5 py-1 rounded-lg shrink-0 mt-0.5">
            {criterion.code}
          </span>
          <div>
            <h4 className="text-sm sm:text-base font-bold text-slate-900 leading-snug">
              {criterion.title}
            </h4>
            <div className="flex items-center gap-2 mt-1.5 flex-wrap">
              {isCritical && (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200 px-2 py-0.5 rounded-md">
                  <AlertTriangle className="w-3 h-3 text-rose-600" />
                  معیار حیاتی
                </span>
              )}
              <span className="inline-flex items-center gap-1 text-[11px] font-mono font-medium text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md">
                <CheckCircle2 className="w-3 h-3 text-slate-500" />
                شواهد تکمیل‌شده: {faNum(done)} از {faNum(total)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Evidence Checklist */}
      <div className="space-y-2 mb-4 bg-slate-50/70 p-3.5 rounded-xl border border-slate-100">
        <div className="text-xs font-semibold text-slate-500 mb-2 flex items-center justify-between">
          <span>چک‌لیست شواهد و مستندات ارزیابی:</span>
          <span className="text-[11px] text-slate-400 font-normal">
            (سامانه‌ای = مستندات اتوماسیون و گزارش‌ها / میدانی = بازرسی و مصاحبه)
          </span>
        </div>
        <div className="grid grid-cols-1 gap-2">
          {criterion.evidences.map((ev) => {
            const isChecked = !!state.evidence[ev.code];
            return (
              <label
                key={ev.code}
                className={`flex items-start gap-3 p-2.5 rounded-xl border text-xs cursor-pointer transition-all ${
                  isChecked
                    ? 'bg-emerald-50/60 border-emerald-200 text-slate-900'
                    : 'bg-white border-slate-200 hover:border-slate-300 text-slate-700'
                }`}
              >
                <input
                  type="checkbox"
                  checked={isChecked}
                  onChange={() => onToggleEvidence(ev.code)}
                  className="mt-0.5 w-4 h-4 rounded text-amber-500 focus:ring-amber-400 accent-amber-500 shrink-0 cursor-pointer"
                />
                <div className="flex-1 min-w-0">
                  <p className="leading-relaxed font-normal">{ev.text}</p>
                  <span className="block font-mono text-[10px] text-slate-400 mt-1">
                    کد شاهد: {ev.code}
                  </span>
                </div>
                <span
                  className={`text-[10px] font-semibold px-2 py-0.5 rounded-md shrink-0 whitespace-nowrap ${
                    ev.type === 'system'
                      ? 'bg-blue-50 text-blue-700 border border-blue-200'
                      : 'bg-amber-50 text-amber-800 border border-amber-200'
                  }`}
                >
                  {ev.type === 'system' ? 'سامانه‌ای' : 'میدانی'}
                </span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Evaluator Notes */}
      <div className="mb-4">
        <label className="block text-xs font-semibold text-slate-600 mb-1.5 flex items-center gap-1.5">
          <FileText className="w-3.5 h-3.5 text-slate-400" />
          <span>توضیحات و مستندات ارزیاب (اختیاری):</span>
        </label>
        <textarea
          value={note}
          onChange={(e) => onUpdateNote(e.target.value)}
          placeholder="نکات، دلایل عدم تحقق شواهد یا مستندات پشتیبان..."
          rows={2}
          className="w-full text-xs p-3 rounded-xl border border-slate-200 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 bg-white text-slate-900 transition-colors resize-y"
        />
      </div>

      {/* Level Picker 0-5 */}
      <div>
        <div className="text-xs font-semibold text-slate-700 mb-2 flex items-center justify-between">
          <span>تعیین سطح استقرار (امتیاز ۰ تا ۵):</span>
          {currentScore !== null && (
            <span className="font-mono text-xs font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200">
              سطح انتخاب‌شده: {faNum(currentScore)}
            </span>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
          {LEVELS.map((lvl) => {
            const isSelected = currentScore === lvl.score;

            // Score color styles
            const getScoreStyle = (s: number, active: boolean) => {
              if (!active) return 'bg-white border-slate-200 hover:border-amber-400 text-slate-700';
              switch (s) {
                case 0:
                  return 'bg-rose-700 border-rose-800 text-white shadow-xs font-bold';
                case 1:
                  return 'bg-orange-700 border-orange-800 text-white shadow-xs font-bold';
                case 2:
                  return 'bg-amber-600 border-amber-700 text-white shadow-xs font-bold';
                case 3:
                  return 'bg-lime-700 border-lime-800 text-white shadow-xs font-bold';
                case 4:
                  return 'bg-emerald-700 border-emerald-800 text-white shadow-xs font-bold';
                case 5:
                  return 'bg-teal-800 border-teal-900 text-white shadow-xs font-bold';
                default:
                  return 'bg-slate-900 text-white';
              }
            };

            return (
              <button
                key={lvl.score}
                onClick={() => onSelectLevel(isSelected ? null : lvl.score)}
                title={lvl.desc}
                className={`p-2.5 rounded-xl border text-center transition-all cursor-pointer flex flex-col items-center justify-between min-h-[72px] ${getScoreStyle(
                  lvl.score,
                  isSelected
                )}`}
              >
                <span className="font-mono text-base font-extrabold">{faNum(lvl.score)}</span>
                <span className="text-[11px] font-medium leading-tight mt-1 line-clamp-2">
                  {lvl.title}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
