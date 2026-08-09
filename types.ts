export type EvidenceType = 'system' | 'field';

export interface EvidenceItem {
  code: string;
  type: EvidenceType;
  text: string;
}

export interface Criterion {
  id: string;
  code: string;
  title: string;
  evidences: EvidenceItem[];
}

export interface Component {
  id: string;
  code: string;
  title: string;
  criteria: Criterion[];
}

export interface Axis {
  id: string;
  code: string;
  title: string;
  goal: string;
  components: Component[];
}

export interface AxisMeta {
  id: string;
  code: string;
  title: string;
  weight: number;
  status: 'active' | 'soon';
}

export interface LevelDef {
  score: number;
  title: string;
  desc: string;
}

export interface PerformanceBand {
  max: number;
  label: string;
  tone: 'crit' | 'poor' | 'fair' | 'good' | 'vgood' | 'excellent';
}

export interface AssessmentMeta {
  network: string;
  evaluator: string;
  date: string;
}

export interface AssessmentState {
  meta: AssessmentMeta;
  evidence: Record<string, boolean>; // evidenceCode -> boolean
  notes: Record<string, string>;       // criterionId -> text
  levels: Record<string, number | null>; // criterionId -> score (0-5)
  openComponents: Record<string, boolean>; // componentId -> boolean
  _savedAt?: string;
  _name?: string;
}

export type FilterStatus = 'all' | 'unscored' | 'critical' | 'incomplete_evidence';
