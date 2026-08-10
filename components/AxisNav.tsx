import React from 'react';
import { AXES_META, ALL_AXES } from '../data/phcData';
import { AssessmentState } from '../data/types';
import { getAxisScorePct } from '../utils/scoreCalculator';
import { faNum } from '../utils/jalali';
import { LayoutDashboard, Lock, CheckCircle2 } from 'lucide-react';

interface AxisNavProps {
  activeTab: string; // 'overview' | 'A' | 'B' | 'C' | 'D' | 'F' | 'compare'
  onSelectTab: (tabId: string) => void;
  state: AssessmentState;
}

export const AxisNav: React.FC<AxisNavProps> = ({
  activeTab,
  onSelectTab,
  state,
}) => {
  return (
    <nav className="bg-slate-100/80 border-b border-slate-200 sticky top-[53px] z-30 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex gap-2 overflow-x-auto py-2 scrollbar-none text-xs font-medium">
          {/* Overview Tab */}
          <button
            onClick={() => onSelectTab('overview')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl whitespace-nowrap transition-all cursor-pointer ${
              activeTab === 'overview'
                ? 'bg-slate-900 text-white shadow-xs font-semibold'
                : 'text-slate-600 hover:bg-slate-200/70 hover:text-slate-900'
            }`}
          >
            <LayoutDashboard className="w-4 h-4 text-amber-400" />
            <span>داشبورد و نمای کلی</span>
          </button>

          <div className="h-5 w-px bg-slate-300 my-auto shrink-0" />

          {/* Evaluation Axes */}
          {AXES_META.map((meta) => {
            const axisObj = ALL_AXES.find((a) => a.id === meta.id);
            const pct = axisObj ? getAxisScorePct(axisObj, state) : null;
            const isLocked = meta.status !== 'active';
            const isActive = activeTab === meta.id;

            return (
              <button
                key={meta.id}
                disabled={isLocked}
                onClick={() => !isLocked && onSelectTab(meta.id)}
                className={`flex items-center gap-2 px-3 py-2 rounded-xl whitespace-nowrap transition-all ${
                  isLocked
                    ? 'opacity-40 cursor-not-allowed text-slate-400'
                    : isActive
                    ? 'bg-white text-slate-900 shadow-xs border border-slate-200 font-bold cursor-pointer'
                    : 'text-slate-600 hover:bg-white/60 hover:text-slate-900 cursor-pointer'
                }`}
              >
                <span
                  className={`font-mono px-1.5 py-0.5 rounded-md text-[11px] ${
                    isActive
                      ? 'bg-amber-500 text-slate-950 font-bold'
                      : 'bg-slate-200 text-slate-700'
                  }`}
                >
                  {meta.code}
                </span>
                <span>{meta.title}</span>

                {isLocked ? (
                  <span className="flex items-center gap-1 text-[10px] bg-slate-200/80 px-1.5 py-0.5 rounded text-slate-500 font-sans">
                    <Lock className="w-3 h-3" />
                    به‌زودی
                  </span>
                ) : pct !== null ? (
                  <span className="flex items-center gap-1 text-[11px] font-mono text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded-md font-semibold border border-emerald-200">
                    <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                    {faNum(pct)}٪
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
};
