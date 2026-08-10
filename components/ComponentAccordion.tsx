import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Component, AssessmentState } from '../data/types';
import { CriterionCard } from './CriterionCard';
import { getComponentScorePct, getBandForPct, getToneClasses } from '../utils/scoreCalculator';
import { faNum } from '../utils/jalali';
import { ChevronDown, CheckCircle2 } from 'lucide-react';

interface ComponentAccordionProps {
  component: Component;
  state: AssessmentState;
  isOpen: boolean;
  onToggleOpen: () => void;
  onToggleEvidence: (code: string) => void;
  onUpdateNote: (criterionId: string, text: string) => void;
  onSelectLevel: (criterionId: string, score: number | null) => void;
}

export const ComponentAccordion: React.FC<ComponentAccordionProps> = ({
  component,
  state,
  isOpen,
  onToggleOpen,
  onToggleEvidence,
  onUpdateNote,
  onSelectLevel,
}) => {
  const pct = getComponentScorePct(component, state);
  const band = getBandForPct(pct);
  const toneStyle = getToneClasses(band.tone);

  // Stats
  let scoredCount = 0;
  component.criteria.forEach((cr) => {
    if (state.levels[cr.id] !== undefined && state.levels[cr.id] !== null) {
      scoredCount++;
    }
  });

  return (
    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs mb-4">
      {/* Component Header / Trigger */}
      <button
        onClick={onToggleOpen}
        className="w-full px-5 py-4 flex items-center justify-between gap-4 bg-gradient-to-b from-slate-50 to-white hover:bg-slate-50 transition-colors text-right cursor-pointer"
      >
        <div className="flex items-center gap-3">
          <span className="font-mono text-xs font-bold bg-slate-900 text-slate-50 px-2.5 py-1 rounded-lg shrink-0">
            {component.code}
          </span>
          <div>
            <h3 className="text-base font-bold text-slate-900 leading-snug">
              {component.title}
            </h3>
            <span className="text-xs text-slate-500 font-medium">
              {faNum(scoredCount)} از {faNum(component.criteria.length)} معیار امتیازدهی شده
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="text-left hidden sm:block">
            <span className="block font-mono font-extrabold text-slate-900 text-sm">
              {pct === null ? '—' : `${faNum(pct)}٪`}
            </span>
            <span
              className={`inline-block px-2 py-0.5 rounded-md text-[10px] font-bold border ${toneStyle.bg} ${toneStyle.text} ${toneStyle.border}`}
            >
              {band.label}
            </span>
          </div>

          <motion.div
            animate={{ rotate: isOpen ? 180 : 0 }}
            transition={{ duration: 0.2 }}
            className="p-1 rounded-lg bg-slate-100 text-slate-600"
          >
            <ChevronDown className="w-5 h-5" />
          </motion.div>
        </div>
      </button>

      {/* Accordion Content */}
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: 'easeInOut' }}
            className="overflow-hidden border-t border-slate-100"
          >
            <div className="p-4 sm:p-5 space-y-4 bg-slate-50/50">
              {component.criteria.map((cr) => (
                <CriterionCard
                  key={cr.id}
                  criterion={cr}
                  state={state}
                  onToggleEvidence={onToggleEvidence}
                  onUpdateNote={(text) => onUpdateNote(cr.id, text)}
                  onSelectLevel={(score) => onSelectLevel(cr.id, score)}
                />
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
