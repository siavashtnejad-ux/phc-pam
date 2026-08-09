import React, { useState, useEffect } from 'react';
import { AssessmentState } from './types';
import { ALL_AXES, AXES_META } from './data/phcData';
import { Header } from './components/Header';
import { Toolbar } from './components/Toolbar';
import { AxisNav } from './components/AxisNav';
import { Overview } from './components/Overview';
import { ComponentAccordion } from './components/ComponentAccordion';
import { CompareView } from './components/CompareView';
import { SavedModal } from './components/SavedModal';
import { Toast } from './components/Toast';

const STORAGE_KEY = 'pamphc_current_v1';
const SAVES_KEY = 'pamphc_saves_v1';

const initialAssessmentState: AssessmentState = {
  meta: { network: '', evaluator: '', date: '' },
  evidence: {},
  notes: {},
  levels: {},
  openComponents: { A1: true },
};

export default function App() {
  // Assessment State
  const [state, setState] = useState<AssessmentState>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          meta: parsed.meta || { network: '', evaluator: '', date: '' },
          evidence: parsed.evidence || {},
          notes: parsed.notes || {},
          levels: parsed.levels || {},
          openComponents: parsed.openComponents || { A1: true },
        };
      }
    } catch (e) {
      console.error('Error loading current assessment state:', e);
    }
    return initialAssessmentState;
  });

  // Saved assessments map
  const [savedMap, setSavedMap] = useState<Record<string, AssessmentState>>(() => {
    try {
      const raw = localStorage.getItem(SAVES_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (e) {
      return {};
    }
  });

  // Navigation tab: 'overview' | 'A' | 'B' | 'C' | 'D' | 'F' | 'compare'
  const [activeTab, setActiveTab] = useState<string>('overview');

  // Modals & Toasts
  const [isSavedModalOpen, setIsSavedModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Auto-save state to local storage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.error('Failed to save assessment to localStorage:', e);
    }
  }, [state]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 2500);
  };

  // State Mutators
  const updateMeta = (updated: Partial<AssessmentState['meta']>) => {
    setState((prev) => ({
      ...prev,
      meta: { ...prev.meta, ...updated },
    }));
  };

  const toggleEvidence = (code: string) => {
    setState((prev) => ({
      ...prev,
      evidence: {
        ...prev.evidence,
        [code]: !prev.evidence[code],
      },
    }));
  };

  const updateNote = (criterionId: string, text: string) => {
    setState((prev) => ({
      ...prev,
      notes: {
        ...prev.notes,
        [criterionId]: text,
      },
    }));
  };

  const selectLevel = (criterionId: string, score: number | null) => {
    setState((prev) => ({
      ...prev,
      levels: {
        ...prev.levels,
        [criterionId]: score,
      },
    }));
  };

  const toggleComponentOpen = (componentId: string) => {
    setState((prev) => ({
      ...prev,
      openComponents: {
        ...prev.openComponents,
        [componentId]: !prev.openComponents[componentId],
      },
    }));
  };

  // Action Handlers
  const handleSave = () => {
    const defaultName = state.meta.network.trim() || 'خودارزیابی شبکه بهداشت';
    const name = prompt('نام این خودارزیابی را برای ذخیره‌سازی وارد کنید:', defaultName);
    if (!name || !name.trim()) return;

    const keyName = name.trim();
    const updatedMap = {
      ...savedMap,
      [keyName]: {
        ...state,
        _savedAt: new Date().toISOString(),
        _name: keyName,
      },
    };

    setSavedMap(updatedMap);
    try {
      localStorage.setItem(SAVES_KEY, JSON.stringify(updatedMap));
      showToast(`خودارزیابی با نام «${keyName}» با موفقیت ذخیره شد.`);
    } catch (e) {
      showToast('خطا در ذخیره‌سازی.');
    }
  };

  const handleDeleteSave = (keyName: string) => {
    if (!confirm(`آیا از حذف خودارزیابی «${keyName}» اطمینان دارید؟`)) return;
    const copy = { ...savedMap };
    delete copy[keyName];
    setSavedMap(copy);
    try {
      localStorage.setItem(SAVES_KEY, JSON.stringify(copy));
      showToast(`خودارزیابی «${keyName}» حذف شد.`);
    } catch (e) {}
  };

  const handleLoadSave = (savedState: AssessmentState) => {
    setState(savedState);
    showToast('خودارزیابی با موفقیت بارگذاری شد.');
  };

  const handleNewAssessment = () => {
    if (confirm('ایجاد پیش‌نویس جدید باعث پاک شدن تغییرات فعلی ذخیره‌نشده می‌شود. ادامه می‌دهید؟')) {
      setState({
        meta: { network: '', evaluator: '', date: '' },
        evidence: {},
        notes: {},
        levels: {},
        openComponents: { A1: true },
      });
      showToast('پیش‌نویس جدید ایجاد شد.');
    }
  };

  const handleExportJson = () => {
    const filename = `pam-phc-${(state.meta.network || 'assessment').replace(/\s+/g, '_')}.json`;
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(state, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', filename);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    showToast('فایل JSON خروجی گرفته شد.');
  };

  const handleImportJson = (imported: AssessmentState) => {
    setState(imported);
    showToast('فایل JSON با موفقیت وارد شد.');
  };

  const handlePrint = () => {
    // Open all components for print
    const allOpen: Record<string, boolean> = {};
    ALL_AXES.forEach((ax) => ax.components.forEach((c) => (allOpen[c.id] = true)));
    setState((prev) => ({ ...prev, openComponents: allOpen }));
    setTimeout(() => {
      window.print();
    }, 200);
  };

  const currentAxisObj = ALL_AXES.find((a) => a.id === activeTab);
  const currentAxisMeta = AXES_META.find((m) => m.id === activeTab);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans">
      {/* Header with Network Metadata */}
      <Header meta={state.meta} onChange={updateMeta} />

      {/* Sticky Action Toolbar */}
      <Toolbar
        state={state}
        onSave={handleSave}
        onOpenLoadModal={() => setIsSavedModalOpen(true)}
        onNewAssessment={handleNewAssessment}
        onExportJson={handleExportJson}
        onImportJson={handleImportJson}
        onPrint={handlePrint}
        onToggleCompare={() => setActiveTab(activeTab === 'compare' ? 'overview' : 'compare')}
        isCompareActive={activeTab === 'compare'}
      />

      {/* Axis & Overview Tab Navigation */}
      <AxisNav
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        state={state}
      />

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 flex-1 w-full">
        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <Overview
            state={state}
            onSelectAxis={(id) => setActiveTab(id)}
            onToggleEvidence={toggleEvidence}
            onUpdateNote={updateNote}
            onSelectLevel={selectLevel}
          />
        )}

        {/* Compare View */}
        {activeTab === 'compare' && (
          <CompareView
            savedMap={savedMap}
            currentState={state}
            onBack={() => setActiveTab('overview')}
          />
        )}

        {/* Individual Axis View */}
        {currentAxisObj && currentAxisMeta && activeTab !== 'overview' && activeTab !== 'compare' && (
          <div className="space-y-6">
            {/* Axis Title & Goal */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
              <div className="flex items-center gap-3 mb-2">
                <span className="font-mono text-sm font-bold bg-slate-900 text-amber-400 px-3 py-1 rounded-lg">
                  محور {currentAxisMeta.code}
                </span>
                <span className="text-xs font-mono font-semibold text-slate-500">
                  وزن در امتیاز کل: {currentAxisMeta.weight}٪
                </span>
              </div>
              <h2 className="text-xl font-bold text-slate-900">{currentAxisMeta.title}</h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-2 leading-relaxed">
                {currentAxisObj.goal}
              </p>
            </div>

            {/* Component Accordions */}
            <div className="space-y-4">
              {currentAxisObj.components.map((comp) => (
                <ComponentAccordion
                  key={comp.id}
                  component={comp}
                  state={state}
                  isOpen={!!state.openComponents[comp.id]}
                  onToggleOpen={() => toggleComponentOpen(comp.id)}
                  onToggleEvidence={toggleEvidence}
                  onUpdateNote={updateNote}
                  onSelectLevel={selectLevel}
                />
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 border-t border-slate-800 py-6 text-center text-xs mt-auto">
        <div className="max-w-7xl mx-auto px-4">
          <p>سامانه خودارزیابی عملکرد شبکه بهداشت (PAM-PHC) · نسخه بومی و هوشمند ارزیابی سلامت اولیه</p>
        </div>
      </footer>

      {/* Load/Save Modal */}
      <SavedModal
        isOpen={isSavedModalOpen}
        onClose={() => setIsSavedModalOpen(false)}
        savedMap={savedMap}
        onLoadSave={handleLoadSave}
        onDeleteSave={handleDeleteSave}
      />

      {/* Notification Toast */}
      <Toast message={toastMessage} />
    </div>
  );
}
