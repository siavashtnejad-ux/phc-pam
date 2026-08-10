import React, { useState } from 'react';
import { AssessmentState } from '../data/types';
import { ALL_AXES } from '../data/phcData';
import {
  getOverallScorePct,
  getAxisScorePct,
  getBandForPct,
  getToneClasses
} from '../utils/scoreCalculator';
import { faNum } from '../utils/jalali';
import { ArrowRight, BarChart3, Building2, CheckSquare } from 'lucide-react';

interface CompareViewProps {
  savedMap: Record<string, AssessmentState>;
  currentState: AssessmentState;
  onBack: () => void;
}

const CHART_COLORS = [
  '#b48a3f', // brass
  '#4f7a5c', // sage
  '#9c4432', // rust
  '#33445e', // ink-soft
  '#6f8a3f', // olive
  '#2f6e5e', // teal
  '#b56a35', // orange
];

export const CompareView: React.FC<CompareViewProps> = ({
  savedMap,
  currentState,
  onBack,
}) => {
  // Combine current draft + saved assessments into selectable list
  const entries = [
    {
      key: '__current__',
      label: `▸ وضعیت فعلی (${currentState.meta.network || 'پیش‌نویس بدون‌نام'})`,
      state: currentState,
    },
    ...Object.keys(savedMap).map((k) => ({
      key: `save:${k}`,
      label: k,
      state: savedMap[k],
    })),
  ];

  const [selectedKeys, setSelectedKeys] = useState<string[]>(
    entries.slice(0, 2).map((e) => e.key)
  );

  const toggleSelection = (key: string) => {
    if (selectedKeys.includes(key)) {
      setSelectedKeys(selectedKeys.filter((k) => k !== key));
    } else {
      setSelectedKeys([...selectedKeys, key]);
    }
  };

  const selectedEntries = entries.filter((e) => selectedKeys.includes(e.key));

  // Chart layout dimensions
  const chartAxes = ALL_AXES;
  const W = Math.max(600, chartAxes.length * (selectedEntries.length * 36 + 48));
  const H = 280;
  const padL = 40;
  const padB = 40;
  const padT = 20;
  const padR = 15;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const groupW = plotW / chartAxes.length;
  const barW = Math.min(26, (groupW - 16) / Math.max(1, selectedEntries.length));

  return (
    <div className="space-y-6">
      {/* View Header */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-amber-500" />
            <span>مقایسه نموداری و تحلیلی عملکرد شبکه‌ها</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            انتخاب چند شبکه برای مقایسه عملکرد در سطح کلی و به تفکیک ۵ محور ارزیابی
          </p>
        </div>

        <button
          onClick={onBack}
          className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-amber-400 text-xs font-semibold rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          <ArrowRight className="w-4 h-4" />
          <span>بازگشت به ارزیابی</span>
        </button>
      </div>

      {/* Selector Checkboxes */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
        <h3 className="text-xs font-bold text-slate-700 mb-3 flex items-center gap-1.5">
          <CheckSquare className="w-4 h-4 text-amber-500" />
          <span>انتخاب شبکه‌ها برای مقایسه:</span>
        </h3>

        <div className="flex flex-wrap gap-2">
          {entries.map((entry, idx) => {
            const isChecked = selectedKeys.includes(entry.key);
            const color = CHART_COLORS[idx % CHART_COLORS.length];

            return (
              <label
                key={entry.key}
                className={`flex items-center gap-2.5 px-3.5 py-2 rounded-xl border text-xs font-medium cursor-pointer transition-all ${
                  isChecked
                    ? 'bg-slate-900 text-white border-slate-900 shadow-2xs'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                <input
                  type="checkbox"
                  checked={isChecked}
                  onChange={() => toggleSelection(entry.key)}
                  className="hidden"
                />
                <span
                  className="w-3 h-3 rounded-full border border-white/50 shrink-0"
                  style={{ backgroundColor: color }}
                />
                <span className="truncate max-w-[200px]">{entry.label}</span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Comparative Summary Cards */}
      {selectedEntries.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-2xl border border-dashed border-slate-200 text-slate-500 text-xs">
          حداقل یک گزینه را برای نمایش مقایسه انتخاب کنید.
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {selectedEntries.map((entry, idx) => {
              const overall = getOverallScorePct(entry.state);
              const band = getBandForPct(overall);
              const tone = getToneClasses(band.tone);
              const color = CHART_COLORS[entries.findIndex((e) => e.key === entry.key) % CHART_COLORS.length];

              return (
                <div
                  key={entry.key}
                  className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs flex flex-col justify-between"
                >
                  <div className="flex items-center gap-2 mb-2">
                    <span
                      className="w-3 h-3 rounded-full shrink-0"
                      style={{ backgroundColor: color }}
                    />
                    <h4 className="text-sm font-bold text-slate-900 truncate">{entry.label}</h4>
                  </div>

                  <div className="my-2 text-center py-2 bg-slate-50 rounded-xl border border-slate-100">
                    <span className="font-mono text-2xl font-extrabold text-slate-900">
                      {overall === null ? '—' : `${faNum(overall)}٪`}
                    </span>
                    <span className="block text-[10px] text-slate-400 font-medium mt-0.5">
                      امتیاز کل وزنی
                    </span>
                  </div>

                  <div className="text-center">
                    <span
                      className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-bold border ${tone.bg} ${tone.text} ${tone.border}`}
                    >
                      {band.label}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Grouped Bar Chart SVG Container */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs overflow-x-auto">
            <h3 className="text-sm font-bold text-slate-800 mb-4 flex items-center justify-between">
              <span>مقایسه تفکیکی محورها (امتیاز ۰ تا ۱۰۰٪)</span>
              <span className="text-xs text-slate-400 font-normal">
                محورهای ارزیابی PAM-PHC
              </span>
            </h3>

            <div className="min-w-[500px]">
              <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto">
                {/* Horizontal Grid lines */}
                {[0, 20, 40, 60, 80, 100].map((val, i) => {
                  const y = padT + plotH - (i / 5) * plotH;
                  return (
                    <g key={val}>
                      <line
                        x1={padL}
                        y1={y}
                        x2={W - padR}
                        y2={y}
                        stroke="#f1f5f9"
                        strokeWidth="1"
                      />
                      <text
                        x={padL - 8}
                        y={y + 4}
                        fontSize="10"
                        fill="#94a3b8"
                        textAnchor="end"
                        fontFamily="JetBrains Mono"
                      >
                        {faNum(val)}
                      </text>
                    </g>
                  );
                })}

                {/* Bars per Axis */}
                {chartAxes.map((axis, gi) => {
                  const groupX = padL + gi * groupW;
                  return (
                    <g key={axis.id}>
                      {/* Axis Code Label */}
                      <text
                        x={groupX + groupW / 2}
                        y={H - 12}
                        fontSize="12"
                        fill="#0f172a"
                        textAnchor="middle"
                        fontWeight="bold"
                      >
                        محور {axis.code}
                      </text>

                      {/* Bars */}
                      {selectedEntries.map((entry, si) => {
                        const val = getAxisScorePct(axis, entry.state);
                        const h = val === null ? 0 : (val / 100) * plotH;
                        const x =
                          groupX +
                          (groupW - selectedEntries.length * barW) / 2 +
                          si * barW;
                        const y = padT + plotH - h;
                        const originalIndex = entries.findIndex((e) => e.key === entry.key);
                        const color = CHART_COLORS[originalIndex % CHART_COLORS.length];

                        return (
                          <g key={entry.key}>
                            <rect
                              x={x}
                              y={y}
                              width={barW - 4}
                              height={h}
                              fill={val === null ? 'transparent' : color}
                              stroke={val === null ? '#cbd5e1' : 'none'}
                              strokeDasharray={val === null ? '3 3' : '0'}
                              rx="3"
                            />
                            {val !== null && (
                              <text
                                x={x + (barW - 4) / 2}
                                y={y - 5}
                                fontSize="9"
                                fill="#475569"
                                textAnchor="middle"
                                fontFamily="JetBrains Mono"
                                fontWeight="bold"
                              >
                                {faNum(val)}
                              </text>
                            )}
                          </g>
                        );
                      })}
                    </g>
                  );
                })}

                {/* X Axis Line */}
                <line
                  x1={padL}
                  y1={padT + plotH}
                  x2={W - padR}
                  y2={padT + plotH}
                  stroke="#cbd5e1"
                  strokeWidth="1.5"
                />
              </svg>
            </div>

            {/* Axis titles legend */}
            <div className="mt-4 pt-4 border-t border-slate-100 flex flex-wrap gap-x-6 gap-y-2 text-xs text-slate-600">
              {chartAxes.map((a) => (
                <span key={a.id}>
                  <strong className="font-mono text-slate-900">محور {a.code}:</strong> {a.title}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
