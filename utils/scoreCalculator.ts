import { ALL_AXES, AXES_META, PERFORMANCE_BANDS } from '../data/phcData';
import { AssessmentState, Axis, Component, Criterion, PerformanceBand } from '../data/types';

export function getCriterionScore(criterionId: string, state: AssessmentState): number | null {
  const lvl = state.levels[criterionId];
  return lvl === undefined || lvl === null ? null : lvl;
}

export function getComponentScorePct(component: Component, state: AssessmentState): number | null {
  const scores = component.criteria
    .map((cr) => getCriterionScore(cr.id, state))
    .filter((s): s is number => s !== null);

  if (scores.length === 0) return null;
  const avg = scores.reduce((a, b) => a + b, 0) / scores.length;
  return Math.round((avg / 5) * 100);
}

export function getAxisScorePct(axis: Axis, state: AssessmentState): number | null {
  const compPcts = axis.components
    .map((comp) => getComponentScorePct(comp, state))
    .filter((p): p is number => p !== null);

  if (compPcts.length === 0) return null;
  const avg = compPcts.reduce((a, b) => a + b, 0) / compPcts.length;
  return Math.round(avg);
}

export function getOverallScorePct(state: AssessmentState): number | null {
  const scoredAxes = ALL_AXES.map((axis) => {
    const pct = getAxisScorePct(axis, state);
    const meta = AXES_META.find((m) => m.id === axis.id);
    return { axis, pct, weight: meta?.weight || 10 };
  }).filter((x): x is { axis: Axis; pct: number; weight: number } => x.pct !== null);

  if (scoredAxes.length === 0) return null;

  const totalWeight = scoredAxes.reduce((sum, item) => sum + item.weight, 0);
  const weightedSum = scoredAxes.reduce((sum, item) => sum + item.pct * (item.weight / totalWeight), 0);
  return Math.round(weightedSum);
}

export function getBandForPct(pct: number | null): PerformanceBand {
  if (pct === null) return { max: 0, label: 'بدون داده', tone: 'crit' };
  const band = PERFORMANCE_BANDS.find((b) => pct < b.max);
  return band || PERFORMANCE_BANDS[PERFORMANCE_BANDS.length - 1];
}

export function getToneColor(tone: PerformanceBand['tone']): string {
  switch (tone) {
    case 'crit':
      return '#9c4432'; // rust/critical
    case 'poor':
      return '#b56a35'; // orange/poor
    case 'fair':
      return '#b48a3f'; // brass/fair
    case 'good':
      return '#6f8a3f'; // green-olive/good
    case 'vgood':
      return '#4f7a5c'; // sage/very good
    case 'excellent':
      return '#2f6e5e'; // emerald/excellent
    default:
      return '#9c4432';
  }
}

export function getToneClasses(tone: PerformanceBand['tone']) {
  switch (tone) {
    case 'crit':
      return { bg: 'bg-rose-50', text: 'text-rose-800', border: 'border-rose-200' };
    case 'poor':
      return { bg: 'bg-amber-50', text: 'text-amber-800', border: 'border-amber-200' };
    case 'fair':
      return { bg: 'bg-yellow-50', text: 'text-yellow-800', border: 'border-yellow-200' };
    case 'good':
      return { bg: 'bg-lime-50', text: 'text-lime-800', border: 'border-lime-200' };
    case 'vgood':
      return { bg: 'bg-emerald-50', text: 'text-emerald-800', border: 'border-emerald-200' };
    case 'excellent':
      return { bg: 'bg-teal-50', text: 'text-teal-800', border: 'border-teal-200' };
    default:
      return { bg: 'bg-slate-50', text: 'text-slate-800', border: 'border-slate-200' };
  }
}

export function getEvidenceCompletion(criterion: Criterion, state: AssessmentState) {
  const total = criterion.evidences.length;
  const done = criterion.evidences.filter((e) => !!state.evidence[e.code]).length;
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;
  return { done, total, pct };
}

export function getTotalStats(state: AssessmentState) {
  let totalCriteria = 0;
  let scoredCriteria = 0;
  let totalEvidences = 0;
  let doneEvidences = 0;

  ALL_AXES.forEach((axis) => {
    axis.components.forEach((comp) => {
      comp.criteria.forEach((cr) => {
        totalCriteria++;
        if (getCriterionScore(cr.id, state) !== null) {
          scoredCriteria++;
        }
        cr.evidences.forEach((ev) => {
          totalEvidences++;
          if (state.evidence[ev.code]) {
            doneEvidences++;
          }
        });
      });
    });
  });

  return {
    totalCriteria,
    scoredCriteria,
    totalEvidences,
    doneEvidences,
    criteriaPct: totalCriteria > 0 ? Math.round((scoredCriteria / totalCriteria) * 100) : 0,
    evidencePct: totalEvidences > 0 ? Math.round((doneEvidences / totalEvidences) * 100) : 0,
  };
}
