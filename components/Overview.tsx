import React, { useState } from 'react';
import { AssessmentState, FilterStatus } from '../data/types';
import { ALL_AXES, AXES_META, LEVELS } from '../data/phcData';
import {
  getOverallScorePct,
  getAxisScorePct,
  getComponentScorePct,
  getBandForPct,
  getToneClasses,
  getTotalStats,
  getCriterionScore,
  getEvidenceCompletion
} from '../utils/scoreCalculator';
import { faNum } from '../utils/jalali';
import { CriterionCard } from './CriterionCard';
import {
  PieChart,
  Search,
  Filter,
  CheckCircle2,
  AlertTriangle,
  FileCheck,
  TrendingUp,
  Info,
  HelpCircle
} from 'lucide-react';

interface OverviewProps {
  state: AssessmentState;
  onSelectAxis: (axisId: string) => void;
  onToggleEvidence: (code: string) => void;
  onUpdateNote: (criterionId: string, text: string) => void;
  onSelectLevel: (criterionId: string, score: number | null) => void;
}

export const Overview: React.FC<OverviewProps> = ({
  state,
  onSelectAxis,
  onToggleEvidence,
  onUpdateNote,
  onSelectLevel,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('all');

  const overall = getOverallScorePct(state);
  const band = getBandForPct(overall);
  const toneStyle = getToneClasses(band.tone);
  const stats = getTotalStats(state);

  // SVG Gauge calculations
  const size = 160;
  const strokeWidth = 14;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const pctVal = overall === null ? 0 : overall;
  const strokeDashoffset = circumference - (pctVal / 100) * circumference;

  // Search & Filter criteria across all axes
  const allCriteriaList = ALL_AXES.flatMap((axis) =>
    axis.components.flatMap((comp) =>
      comp.criteria.map((cr) => ({
        axis,
        comp,
        criterion: cr,
        score: getCriterionScore(cr.id, state),
        evidence: getEvidenceCompletion(cr, state),
      }))
    )
  );

  const filteredCriteria = allCriteriaList.filter(({ criterion, score, evidence }) => {
    // Filter status
    if (filterStatus === 'unscored' && score !== null) return false;
    if (filterStatus === 'critical' && !['الف5-1', 'الف6-3', 'ه1-1', 'ه1-5', 'ه3-4'].includes(criterion.code))
      return false;
    if (filterStatus === 'incomplete_evidence' && evidence.done === evidence.total) return false;

    // Search query
    if (!searchQuery.trim()) return true;
    const q = searchQuery.trim().toLowerCase();
    const titleMatch = criterion.title.toLowerCase().includes(q);
    const codeMatch = criterion.code.toLowerCase().includes(q);
    const evidenceMatch = criterion.evidences.some((e) => e.text.toLowerCase().includes(q) || e.code.toLowerCase().includes(q));

    return titleMatch || codeMatch || evidenceMatch;
  });

  return (
    <div className="space-y-8">
      {/* Intro & Overview Header */}
      <div>
        <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
          نمای کلی عملکرد شبکه و وضعیت ارزیابی
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-4xl leading-relaxed">
          امتیاز هر معیار بر اساس سطوح ۵‌گانه ارزیابی تعیین می‌شود. امتیاز کل به‌صورت وزنی بر مبنای محورهای فعال محاسبه می‌گردد.
        </p>
      </div>

      {/* Stats & Score Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
        {/* Main Gauge Score Card */}
        <div className="md:col-span-5 lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col items-center justify-between text-center">
          <div className="w-full flex items-center justify-between text-xs font-semibold text-slate-500 mb-2">
            <span>ارزیابی عملکرد کلی</span>
            <span className="font-mono text-slate-400">PHC-PAM</span>
          </div>

          <div className="relative my-4 flex items-center justify-center">
            <svg width={size} height={size} className="transform -rotate-90">
              {/* Background circle */}
              <circle
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke="#e2e8f0"
                strokeWidth={strokeWidth}
              />
              {/* Animated Progress circle */}
              <circle
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke="currentColor"
                strokeWidth={strokeWidth}
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                className="text-amber-500 transition-all duration-700 ease-out"
              />
            </svg>

            {/* Score Text Overlay */}
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-mono text-3xl font-extrabold text-slate-900">
                {overall === null ? '—' : `${faNum(overall)}٪`}
              </span>
              <span className="text-[11px] font-medium text-slate-500 mt-0.5">
                امتیاز کلی وزنی
              </span>
            </div>
          </div>

          <div className="w-full pt-4 border-t border-slate-100 flex items-center justify-between">
            <span className="text-xs font-medium text-slate-600">سطح عملکرد:</span>
            <span
              className={`px-3 py-1 rounded-full text-xs font-bold border ${toneStyle.bg} ${toneStyle.text} ${toneStyle.border}`}
            >
              {band.label}
            </span>
          </div>
        </div>

        {/* Quick Stats & Progress Bar Card */}
        <div className="md:col-span-7 lg:col-span-8 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-800 mb-4 flex items-center gap-2">
              <PieChart className="w-4 h-4 text-amber-500" />
              <span>پیوستار پیشرفت تکمیل ارزیابی</span>
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
              <div className="bg-slate-50 border border-slate-100 rounded-xl p-3">
                <span className="block text-[11px] text-slate-500 font-medium">معیارهای ارزیابی‌شده</span>
                <span className="font-mono text-lg font-bold text-slate-900 mt-1 block">
                  {faNum(stats.scoredCriteria)} / {faNum(stats.totalCriteria)}
                </span>
                <span className="text-[10px] text-slate-400 font-mono mt-0.5 block">
                  ({faNum(stats.criteriaPct)}٪ تکمیل)
                </span>
              </div>

              <div className="bg-slate-50 border border-slate-100 rounded-xl p-3">
                <span className="block text-[11px] text-slate-500 font-medium">شواهد و مستندات</span>
                <span className="font-mono text-lg font-bold text-emerald-700 mt-1 block">
                  {faNum(stats.doneEvidences)} / {faNum(stats.totalEvidences)}
                </span>
                <span className="text-[10px] text-slate-400 font-mono mt-0.5 block">
                  ({faNum(stats.evidencePct)}٪ شواهد)
                </span>
              </div>

              <div className="bg-slate-50 border border-slate-100 rounded-xl p-3">
                <span className="block text-[11px] text-slate-500 font-medium">محورهای ارزیابی</span>
                <span className="font-mono text-lg font-bold text-slate-900 mt-1 block">
                  {faNum(ALL_AXES.length)} محور فعال
                </span>
                <span className="text-[10px] text-slate-400 font-mono mt-0.5 block">
                  (۳ محور به‌زودی)
                </span>
              </div>

              <div className="bg-slate-50 border border-slate-100 rounded-xl p-3">
                <span className="block text-[11px] text-slate-500 font-medium">معیارهای حیاتی</span>
                <span className="font-mono text-lg font-bold text-rose-700 mt-1 block">
                  {faNum(5)} معیار کلیدی
                </span>
                <span className="text-[10px] text-rose-500 font-mono mt-0.5 block">
                  پایش ویژه اولویت
                </span>
              </div>
            </div>
          </div>

          {/* Progress bar */}
          <div>
            <div className="flex justify-between text-xs font-semibold text-slate-600 mb-1.5">
              <span>درصد پیشرفت کلی ارزیابی</span>
              <span className="font-mono">{faNum(stats.criteriaPct)}٪</span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden">
              <div
                className="bg-amber-500 h-full rounded-full transition-all duration-500"
                style={{ width: `${stats.criteriaPct}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Axis Performance Breakdown Cards */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
        <h3 className="text-sm font-bold text-slate-800 mb-4 flex items-center justify-between">
          <span className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-amber-500" />
            <span>تفکیک عملکرد محورهای فعال</span>
          </span>
          <span className="text-xs text-slate-400 font-normal">
            برای ورود به جزییات هر محور، روی کارت کلیک کنید
          </span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {ALL_AXES.map((axis) => {
            const axisPct = getAxisScorePct(axis, state);
            const axisBand = getBandForPct(axisPct);
            const tone = getToneClasses(axisBand.tone);
            const meta = AXES_META.find((m) => m.id === axis.id);

            return (
              <div
                key={axis.id}
                onClick={() => onSelectAxis(axis.id)}
                className="border border-slate-200 rounded-2xl p-4 hover:border-amber-400 hover:shadow-md transition-all cursor-pointer bg-gradient-to-b from-white to-slate-50/50 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="font-mono text-xs font-bold bg-slate-900 text-white px-2 py-0.5 rounded-md">
                      محور {axis.code}
                    </span>
                    <span className="text-[11px] font-mono text-slate-400">
                      وزن: {faNum(meta?.weight || 10)}٪
                    </span>
                  </div>
                  <h4 className="text-sm font-bold text-slate-900 line-clamp-1">{axis.title}</h4>
                  <p className="text-xs text-slate-500 line-clamp-2 mt-1 leading-relaxed">
                    {axis.goal}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${tone.bg} ${tone.text} ${tone.border}`}
                  >
                    {axisBand.label}
                  </span>
                  <span className="font-mono text-sm font-bold text-slate-900">
                    {axisPct === null ? '—' : `${faNum(axisPct)}٪`}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Criteria Search & Interactive Filter Workspace */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Search className="w-4 h-4 text-amber-500" />
              <span>جستجو و فیلتر هوشمند معیارهای ارزیابی</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              جستجو بر اساس عنوان، کد معیار یا شواهد مرتبط
            </p>
          </div>

          {/* Filter Status Buttons */}
          <div className="flex items-center gap-1.5 flex-wrap text-xs">
            <button
              onClick={() => setFilterStatus('all')}
              className={`px-3 py-1.5 rounded-xl border font-medium transition-all cursor-pointer ${
                filterStatus === 'all'
                  ? 'bg-slate-900 text-white border-slate-900 shadow-2xs'
                  : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
              }`}
            >
              همه معیارها ({faNum(allCriteriaList.length)})
            </button>

            <button
              onClick={() => setFilterStatus('unscored')}
              className={`px-3 py-1.5 rounded-xl border font-medium transition-all cursor-pointer ${
                filterStatus === 'unscored'
                  ? 'bg-amber-500 text-slate-950 font-bold border-amber-600 shadow-2xs'
                  : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
              }`}
            >
              امتیازدهی‌نشده ({faNum(allCriteriaList.filter((c) => c.score === null).length)})
            </button>

            <button
              onClick={() => setFilterStatus('critical')}
              className={`px-3 py-1.5 rounded-xl border font-medium transition-all cursor-pointer ${
                filterStatus === 'critical'
                  ? 'bg-rose-700 text-white font-bold border-rose-800 shadow-2xs'
                  : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
              }`}
            >
              معیارهای حیاتی (۵)
            </button>
          </div>
        </div>

        {/* Input Field */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="عبارت مورد نظر برای جستجو در میان معیارها یا شواهد..."
            className="w-full pr-10 pl-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-amber-500 focus:bg-white transition-all"
          />
        </div>

        {/* Filtered Criteria Results */}
        {(searchQuery.trim() !== '' || filterStatus !== 'all') && (
          <div className="space-y-4 pt-2">
            <div className="text-xs font-semibold text-slate-500 flex items-center justify-between">
              <span>نتایج یافت‌شده ({faNum(filteredCriteria.length)} معیار):</span>
              <button
                onClick={() => {
                  setSearchQuery('');
                  setFilterStatus('all');
                }}
                className="text-amber-600 hover:underline cursor-pointer"
              >
                پاک کردن فیلترها
              </button>
            </div>

            {filteredCriteria.length === 0 ? (
              <div className="text-center py-8 bg-slate-50 rounded-xl border border-dashed border-slate-200 text-slate-500 text-xs">
                هیچ معیاری با این عبارت یا فیلتر یافت نشد.
              </div>
            ) : (
              <div className="space-y-4">
                {filteredCriteria.map(({ criterion }) => (
                  <CriterionCard
                    key={criterion.id}
                    criterion={criterion}
                    state={state}
                    onToggleEvidence={onToggleEvidence}
                    onUpdateNote={(text) => onUpdateNote(criterion.id, text)}
                    onSelectLevel={(score) => onSelectLevel(criterion.id, score)}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Rubric Reference Legend Strip */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 shadow-xs">
        <h3 className="text-sm font-bold text-amber-400 mb-3 flex items-center gap-2">
          <HelpCircle className="w-4 h-4" />
          <span>راهنمای سطوح ۵‌گانه ارزیابی عملکرد PAM-PHC</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {LEVELS.map((lvl) => (
            <div
              key={lvl.score}
              className="bg-slate-800/80 border border-slate-700 rounded-xl p-3 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="font-mono text-sm font-bold text-amber-400">
                    سطح {faNum(lvl.score)}
                  </span>
                  <span className="text-[11px] font-bold text-slate-200">{lvl.title}</span>
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed mt-1">{lvl.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
