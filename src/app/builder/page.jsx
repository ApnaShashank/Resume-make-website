import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Link, useSearchParams, useLocation } from 'react-router-dom';
import { useReactToPrint } from 'react-to-print';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Download,
  Eye,
  FileText,
  Loader2,
  Printer,
  RotateCcw,
  Sparkles,
  Upload,
  X,
  ZoomIn,
  ZoomOut,
  Sun,
  Moon,
} from 'lucide-react';
import { EMPTY_RESUME, SAMPLE_RESUME, normalizeResumeData } from '../data/resume-model';
import {
  TEMPLATES,
  ATS_TEMPLATES,
  VISUAL_TEMPLATES,
  ATS_SAFE_COLORS,
  VISUAL_COLORS,
  resolveTemplateConfig,
} from '../data/templates';
import { ResumeRenderer, estimatePageCount } from '../components/resume-renderer';
import { ResumeForm } from './components/resume-form';
import { AtsScorePanel } from '../components/ats-score-panel';
import { ParsePreviewModal } from '../components/parse-preview-modal';
import { computeATSScore } from '../utils/ats-score';
import { sanitizeDownloadFilename } from '../utils/resume-serializer';
import { downloadManager } from '../utils/download-manager';
import { loadDraft, saveDraft } from '../utils/resume-storage';
import { apiUrl } from '../utils/api';
import { useTheme } from '../../context/ThemeContext';

const WIZARD_STEPS = [
  { id: 'personal', label: 'Personal' },
  { id: 'summary', label: 'Summary' },
  { id: 'experience', label: 'Experience' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'education', label: 'Education' },
  { id: 'more', label: 'More' },
  { id: 'finish', label: 'Finish' },
];

export default function ResumeBuilderPage() {
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const { isDarkMode, toggleTheme } = useTheme();
  const previewPrintRef = useRef(null);
  const uploadInputRef = useRef(null);

  const urlTemplate = searchParams.get('template');
  const existingDraft = useMemo(() => loadDraft(), []);

  const [draftId, setDraftId] = useState(() => existingDraft?.id || `resume-${Date.now()}`);
  const [templateId, setTemplateId] = useState(() => urlTemplate || existingDraft?.templateId || 'harvard-classic');
  const [styleOverrides, setStyleOverrides] = useState(() => existingDraft?.styleOverrides || {});
  const [jobDescription, setJobDescription] = useState(() => existingDraft?.jobDescription || '');
  const [resumeData, setResumeData] = useState(() => {
    if (location.state?.initialData) {
      return normalizeResumeData(location.state.initialData);
    }
    if (urlTemplate && !existingDraft) {
      return normalizeResumeData(SAMPLE_RESUME);
    }
    if (existingDraft?.data) {
      return existingDraft.data;
    }
    return normalizeResumeData(SAMPLE_RESUME);
  });

  const [showStartChooser, setShowStartChooser] = useState(() => !location.state?.initialData && !urlTemplate && !existingDraft);
  const [leftTab, setLeftTab] = useState('editor'); // 'editor' | 'score' | 'finish'
  const [activeSection, setActiveSection] = useState('personal');
  const [wizardStep, setWizardStep] = useState(0);
  const [mobileSheet, setMobileSheet] = useState(null); // null | 'preview' | 'score'
  const [showParsePreview, setShowParsePreview] = useState(false);
  const [zoom, setZoom] = useState(0.75);
  const [exportFormat, setExportFormat] = useState('pdf');
  const [isExporting, setIsExporting] = useState(false);
  const [downloadSuccess, setDownloadSuccess] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [undoToast, setUndoToast] = useState(null);
  const [scoreToast, setScoreToast] = useState(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const templateConfig = useMemo(
    () => resolveTemplateConfig(templateId, styleOverrides),
    [templateId, styleOverrides]
  );

  // Debounced ATS score
  const [analysis, setAnalysis] = useState(() =>
    computeATSScore(resumeData, templateId, jobDescription, styleOverrides)
  );
  const prevScoreRef = useRef(analysis.score);

  useEffect(() => {
    const timer = setTimeout(() => {
      const next = computeATSScore(resumeData, templateId, jobDescription, styleOverrides);
      setAnalysis(next);
      const delta = next.score - prevScoreRef.current;
      if (delta >= 3) {
        setScoreToast(`+${delta} pts — ATS score improved to ${next.score}`);
        setTimeout(() => setScoreToast(null), 3500);
      }
      prevScoreRef.current = next.score;
    }, 180);
    return () => clearTimeout(timer);
  }, [resumeData, templateId, jobDescription, styleOverrides]);

  // Autosave to localStorage
  useEffect(() => {
    saveDraft({
      id: draftId,
      templateId,
      styleOverrides,
      jobDescription,
      data: resumeData,
    });
  }, [draftId, templateId, styleOverrides, jobDescription, resumeData]);

  // Apply location state if navigated from /checker
  useEffect(() => {
    if (location.state?.initialData) {
      setResumeData(normalizeResumeData(location.state.initialData));
      setShowStartChooser(false);
    }
    if (location.state?.templateId) {
      setTemplateId(location.state.templateId);
    }
  }, [location.state]);

  const handlePrintFallback = useReactToPrint({
    contentRef: previewPrintRef,
    documentTitle: sanitizeDownloadFilename(resumeData.personal?.fullName, ''),
  });

  const handleDownload = async () => {
    setIsExporting(true);
    setDownloadSuccess(null);
    try {
      const filename =
        exportFormat === 'pdf'
          ? await downloadManager.downloadPDF(resumeData, templateId, styleOverrides)
          : await downloadManager.downloadDOCX(resumeData, templateId, styleOverrides);
      setDownloadSuccess({ filename, score: analysis.score });
    } catch (err) {
      console.error('Export failed:', err);
    } finally {
      setIsExporting(false);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    setUploadError('');
    try {
      const formData = new FormData();
      formData.append('resume', file);
      const res = await fetch(apiUrl('/api/parse-resume'), {
        method: 'POST',
        body: formData,
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Could not parse resume');
      setResumeData(normalizeResumeData(json.data));
      setShowStartChooser(false);
    } catch (err) {
      setUploadError(err.message || 'Upload failed. Ensure the parser server is running.');
    } finally {
      setIsUploading(false);
      e.target.value = '';
    }
  };

  const handleDeleteWithUndo = (section, index, item) => {
    setUndoToast({ section, index, item });
    setTimeout(() => {
      setUndoToast((cur) => (cur?.item === item ? null : cur));
    }, 5000);
  };

  const handleUndo = () => {
    if (!undoToast) return;
    const { section, index, item } = undoToast;
    setResumeData((prev) => {
      const list = [...(prev[section] || [])];
      list.splice(index, 0, item);
      return { ...prev, [section]: list };
    });
    setUndoToast(null);
  };

  const handleJumpToField = (section, fieldId) => {
    setMobileSheet(null);
    if (section === 'template') {
      setLeftTab('editor');
      return;
    }
    if (section === 'jd') {
      setLeftTab('score');
      return;
    }
    setLeftTab('editor');
    if (section) {
      setActiveSection(section);
      const stepIdx = WIZARD_STEPS.findIndex((s) => s.id === section);
      if (stepIdx >= 0) setWizardStep(stepIdx);
    }
    setTimeout(() => {
      const el = document.getElementById(fieldId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        el.focus?.();
      }
    }, 100);
  };

  const handleAddSkillFromJD = (term) => {
    setResumeData((prev) => {
      const exists = (prev.skills || []).some((s) => s.toLowerCase() === term.toLowerCase());
      if (exists) return prev;
      return { ...prev, skills: [...(prev.skills || []), term] };
    });
  };

  const pageCount = estimatePageCount(resumeData, templateConfig);
  const availableColors = templateConfig.isATS ? ATS_SAFE_COLORS : VISUAL_COLORS;
  const currentFilename = sanitizeDownloadFilename(resumeData.personal?.fullName, exportFormat);

  const renderFinishPanel = () => (
    <div className="space-y-4">
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Finish & Download</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Text-based export matching your selected template.
            </p>
          </div>
          <span
            className="px-2.5 py-1 rounded-full text-xs font-bold"
            style={{ backgroundColor: analysis.band.bg, color: analysis.band.color }}
          >
            ATS {analysis.score}/100
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setExportFormat('pdf')}
            className={`min-h-[44px] rounded-xl border text-sm font-semibold transition ${
              exportFormat === 'pdf'
                ? 'border-[#1F3864] bg-[#1F3864] text-white'
                : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
            }`}
          >
            PDF (Recommended)
          </button>
          <button
            type="button"
            onClick={() => setExportFormat('docx')}
            className={`min-h-[44px] rounded-xl border text-sm font-semibold transition ${
              exportFormat === 'docx'
                ? 'border-[#1F3864] bg-[#1F3864] text-white'
                : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
            }`}
          >
            DOCX (Word)
          </button>
        </div>

        <div className="rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-3 py-2 text-xs text-slate-600 dark:text-slate-300 flex items-center justify-between">
          <span>File name:</span>
          <code className="font-mono font-semibold text-slate-900 dark:text-white">{currentFilename}</code>
        </div>

        <button
          type="button"
          onClick={handleDownload}
          disabled={isExporting}
          className="w-full min-h-[48px] rounded-xl bg-[#1F3864] hover:bg-[#16294a] text-white font-semibold text-sm flex items-center justify-center gap-2 disabled:opacity-60"
        >
          {isExporting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
          {isExporting ? 'Generating...' : `Download ${exportFormat.toUpperCase()}`}
        </button>

        <div className="flex items-center justify-between pt-1">
          <button
            type="button"
            onClick={() => setShowParsePreview(true)}
            className="text-xs font-semibold text-[#1F3864] dark:text-blue-400 hover:underline inline-flex items-center gap-1 min-h-[36px]"
          >
            <Eye className="w-3.5 h-3.5" /> Parse Preview
          </button>
          <button
            type="button"
            onClick={handlePrintFallback}
            className="text-xs text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 inline-flex items-center gap-1 min-h-[36px]"
          >
            <Printer className="w-3.5 h-3.5" /> Browser Print (fallback)
          </button>
        </div>

        {downloadSuccess && (
          <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 p-3 text-xs text-emerald-900 dark:text-emerald-200 space-y-1">
            <div className="flex items-center gap-1.5 font-bold">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              Downloaded {downloadSuccess.filename} (Score: {downloadSuccess.score}/100)
            </div>
            <p>Tip: Tailor keywords per job — duplicate this resume for each role.</p>
          </div>
        )}
      </div>

      {/* Top 3 Remaining Fixes */}
      {analysis.issues.length > 0 && (
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-2.5">
          <h3 className="text-xs font-bold uppercase tracking-wide text-slate-500">Top Remaining Fixes</h3>
          {analysis.issues.slice(0, 3).map((issue) => (
            <div key={issue.id} className="flex items-center justify-between gap-2 text-xs py-1.5 border-b last:border-0 border-slate-100 dark:border-slate-800">
              <span className="text-slate-800 dark:text-slate-200 truncate">{issue.title}</span>
              <button
                type="button"
                onClick={() => handleJumpToField(issue.section, issue.fieldId)}
                className="text-[#1F3864] dark:text-blue-400 font-semibold shrink-0 hover:underline"
              >
                Fix (-{issue.pointsLost})
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col">
      <input
        ref={uploadInputRef}
        type="file"
        accept=".pdf,.docx,.doc,.txt,.png,.jpg,.jpeg"
        onChange={handleFileUpload}
        className="sr-only"
      />

      {/* Top Builder Header */}
      <header className="sticky top-0 z-30 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-[1440px] mx-auto px-4 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              to="/"
              aria-label="Back to home"
              className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 min-h-[44px] min-w-[44px] flex items-center justify-center"
            >
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div className="min-w-0">
              <h1 className="text-sm sm:text-base font-bold truncate">ATS Resume Builder</h1>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 hidden sm:block">
                Autosaved locally • {templateConfig.name} ({templateConfig.badge})
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Template Selector */}
            <label htmlFor="template-selector" className="sr-only">
              Select template
            </label>
            <select
              id="template-selector"
              value={templateId}
              onChange={(e) => setTemplateId(e.target.value)}
              className="min-h-[40px] text-xs sm:text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 font-medium max-w-[165px] sm:max-w-none"
            >
              <optgroup label="ATS-Safe Templates">
                {ATS_TEMPLATES.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name} (ATS-Safe)
                  </option>
                ))}
              </optgroup>
              <optgroup label="Visual (Not for ATS portals)">
                {VISUAL_TEMPLATES.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name} (Visual)
                  </option>
                ))}
              </optgroup>
            </select>

            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              title="Start over"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 min-h-[40px] rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Start over
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle color theme"
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 min-h-[40px] min-w-[40px] flex items-center justify-center"
            >
              {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Visual Template Warning Bar */}
        {!templateConfig.isATS && (
          <div className="bg-amber-50 dark:bg-amber-950/60 border-t border-amber-200 dark:border-amber-800 px-4 py-2 text-xs text-amber-900 dark:text-amber-200 flex items-center justify-center gap-2 text-center">
            <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600" />
            <span>
              <strong>{templateConfig.name}</strong> is a Visual template for direct email/portfolio sharing — switch to an ATS-Safe template before applying on job portals.
            </span>
          </div>
        )}
      </header>

      {/* Start Chooser Banner */}
      {showStartChooser && (
        <div className="max-w-[1440px] mx-auto w-full px-4 pt-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">How would you like to start?</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Edit our realistic sample resume, start from scratch, or import your existing PDF/DOCX.
              </p>
              {uploadError && <p className="text-xs text-red-600 mt-1">{uploadError}</p>}
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  setResumeData(normalizeResumeData(SAMPLE_RESUME));
                  setShowStartChooser(false);
                }}
                className="min-h-[44px] px-4 rounded-xl bg-[#1F3864] text-white text-xs font-semibold"
              >
                Use sample data
              </button>
              <button
                type="button"
                onClick={() => {
                  setResumeData(normalizeResumeData(EMPTY_RESUME));
                  setShowStartChooser(false);
                }}
                className="min-h-[44px] px-4 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold"
              >
                Start blank
              </button>
              <button
                type="button"
                onClick={() => uploadInputRef.current?.click()}
                disabled={isUploading}
                className="min-h-[44px] px-4 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold inline-flex items-center gap-1.5"
              >
                {isUploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                Upload existing resume
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DESKTOP LAYOUT (>=1024px) */}
      <div className="hidden lg:grid lg:grid-cols-12 gap-6 max-w-[1440px] w-full mx-auto px-4 py-6 flex-1">
        {/* Left Pane: Tabs + Scrollable Form / Score / Finish */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          {/* Style & Controls Bar */}
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">Accent:</span>
              <div className="flex items-center gap-1.5">
                {availableColors.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setStyleOverrides((prev) => ({ ...prev, accentColor: c.value }))}
                    title={c.label}
                    aria-label={`Accent color ${c.label}`}
                    className={`w-6 h-6 rounded-full border-2 ${
                      templateConfig.accentColor === c.value ? 'border-slate-900 dark:border-white scale-110' : 'border-transparent'
                    }`}
                    style={{ backgroundColor: c.value }}
                  />
                ))}
              </div>
            </div>

            <div id="template-density" className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-lg">
              {['comfortable', 'compact'].map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setStyleOverrides((prev) => ({ ...prev, density: d }))}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold capitalize ${
                    templateConfig.density === d
                      ? 'bg-white dark:bg-slate-900 text-[#1F3864] dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>

          {/* Left Pane Navigation Tabs */}
          <div className="grid grid-cols-3 gap-1 bg-slate-200/70 dark:bg-slate-800 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => setLeftTab('editor')}
              className={`min-h-[40px] rounded-lg text-xs font-bold ${
                leftTab === 'editor' ? 'bg-white dark:bg-slate-900 text-[#1F3864] dark:text-white shadow-xs' : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              1. Content
            </button>
            <button
              type="button"
              onClick={() => setLeftTab('score')}
              className={`min-h-[40px] rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 ${
                leftTab === 'score' ? 'bg-white dark:bg-slate-900 text-[#1F3864] dark:text-white shadow-xs' : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              <span>2. ATS Score</span>
              <span
                className="px-1.5 py-0.5 rounded text-[11px]"
                style={{ backgroundColor: analysis.band.bg, color: analysis.band.color }}
              >
                {analysis.score}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setLeftTab('finish')}
              className={`min-h-[40px] rounded-lg text-xs font-bold ${
                leftTab === 'finish' ? 'bg-white dark:bg-slate-900 text-[#1F3864] dark:text-white shadow-xs' : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              3. Download
            </button>
          </div>

          {leftTab === 'editor' && (
            <ResumeForm
              data={resumeData}
              updateData={setResumeData}
              isVisualTemplate={!templateConfig.isATS}
              jdMissingKeywords={analysis.jdAnalysis.missingKeywords}
              activeSection={activeSection}
              onSelectSection={setActiveSection}
              onDeleteWithUndo={handleDeleteWithUndo}
            />
          )}

          {leftTab === 'score' && (
            <AtsScorePanel
              analysis={analysis}
              jobDescription={jobDescription}
              onChangeJD={setJobDescription}
              onAddSkill={handleAddSkillFromJD}
              onJumpToField={handleJumpToField}
              onOpenParsePreview={() => setShowParsePreview(true)}
              existingSkills={resumeData.skills}
            />
          )}

          {leftTab === 'finish' && renderFinishPanel()}
        </div>

        {/* Right Pane: Sticky Live A4 Preview */}
        <div className="lg:col-span-7">
          <div className="sticky top-20 space-y-3">
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 px-4 py-2.5 flex items-center justify-between">
              <div className="flex items-center gap-3 text-xs">
                <span className="font-semibold text-slate-700 dark:text-slate-200">
                  Page 1 of {pageCount}
                </span>
                {pageCount > analysis.maxAllowedPages && (
                  <span className="text-amber-600 font-medium">
                    Exceeds {analysis.maxAllowedPages}-page target — trim or switch to Compact
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowParsePreview(true)}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center gap-1"
                >
                  <FileText className="w-3.5 h-3.5" /> Parse Preview
                </button>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.max(0.5, Math.round((z - 0.1) * 10) / 10))}
                  aria-label="Zoom out"
                  className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700"
                >
                  <ZoomOut className="w-4 h-4" />
                </button>
                <span className="text-xs font-mono w-10 text-center">{Math.round(zoom * 100)}%</span>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.min(1.0, Math.round((z + 0.1) * 10) / 10))}
                  aria-label="Zoom in"
                  className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="bg-slate-200/70 dark:bg-slate-900/70 rounded-2xl p-6 overflow-auto max-h-[calc(100vh-160px)] flex justify-center">
              <div
                style={{
                  transform: `scale(${zoom})`,
                  transformOrigin: 'top center',
                  marginBottom: `${(zoom - 1) * 297}mm`,
                }}
              >
                <div ref={previewPrintRef}>
                  <ResumeRenderer data={resumeData} templateId={templateId} styleOverrides={styleOverrides} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* MOBILE WIZARD (<1024px) */}
      <div className="lg:hidden flex-1 flex flex-col pb-24">
        {/* Progress Bar */}
        <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 py-3">
          <div className="flex items-center justify-between text-xs font-semibold mb-2">
            <span>
              Step {wizardStep + 1} of {WIZARD_STEPS.length} — {WIZARD_STEPS[wizardStep].label}
            </span>
            <span className="text-slate-500">Page 1 of {pageCount}</span>
          </div>
          <div className="h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#1F3864] transition-all duration-300"
              style={{ width: `${((wizardStep + 1) / WIZARD_STEPS.length) * 100}%` }}
            />
          </div>
        </div>

        {/* Step Body */}
        <div className="p-4 flex-1">
          {WIZARD_STEPS[wizardStep].id === 'finish' ? (
            renderFinishPanel()
          ) : (
            <ResumeForm
              data={resumeData}
              updateData={setResumeData}
              isVisualTemplate={!templateConfig.isATS}
              jdMissingKeywords={analysis.jdAnalysis.missingKeywords}
              wizardStepId={WIZARD_STEPS[wizardStep].id}
              onDeleteWithUndo={handleDeleteWithUndo}
            />
          )}

          {/* Step Prev / Next */}
          <div className="flex items-center justify-between gap-3 mt-6">
            <button
              type="button"
              onClick={() => setWizardStep((s) => Math.max(0, s - 1))}
              disabled={wizardStep === 0}
              className="flex-1 min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-semibold disabled:opacity-40 inline-flex items-center justify-center gap-1.5"
            >
              <ArrowLeft className="w-4 h-4" /> Previous
            </button>
            <button
              type="button"
              onClick={() => setWizardStep((s) => Math.min(WIZARD_STEPS.length - 1, s + 1))}
              disabled={wizardStep === WIZARD_STEPS.length - 1}
              className="flex-1 min-h-[44px] rounded-xl bg-[#1F3864] text-white text-sm font-semibold disabled:opacity-40 inline-flex items-center justify-center gap-1.5"
            >
              Next <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Persistent Mobile Bottom Bar */}
        <div className="fixed bottom-0 inset-x-0 z-30 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 px-4 py-2.5 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setMobileSheet('score')}
            className="min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center gap-2 text-xs font-bold"
          >
            <span
              className="w-2.5 h-2.5 rounded-full"
              style={{ backgroundColor: analysis.band.color }}
            />
            ATS Score: {analysis.score}/100
          </button>

          <button
            type="button"
            onClick={() => setMobileSheet('preview')}
            className="min-h-[44px] flex-1 rounded-xl bg-[#1F3864] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5"
          >
            <Eye className="w-4 h-4" /> Preview Resume
          </button>
        </div>
      </div>

      {/* Mobile Preview Full-Screen Sheet */}
      {mobileSheet === 'preview' && (
        <div className="fixed inset-0 z-50 bg-slate-900/80 flex flex-col">
          <div className="bg-white dark:bg-slate-900 px-4 py-3 flex items-center justify-between border-b border-slate-200 dark:border-slate-800">
            <span className="text-sm font-bold">Live Preview ({templateConfig.name})</span>
            <button
              type="button"
              onClick={() => setMobileSheet(null)}
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg"
              aria-label="Close preview"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="flex-1 overflow-auto p-3 bg-slate-200 dark:bg-slate-950">
            <div className="origin-top-left" style={{ transform: 'scale(0.42)', width: '210mm' }}>
              <ResumeRenderer data={resumeData} templateId={templateId} styleOverrides={styleOverrides} />
            </div>
          </div>
        </div>
      )}

      {/* Mobile Score Sheet */}
      {mobileSheet === 'score' && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 flex flex-col justify-end">
          <div className="bg-[#F8FAFC] dark:bg-slate-950 rounded-t-2xl max-h-[85vh] flex flex-col overflow-hidden">
            <div className="bg-white dark:bg-slate-900 px-4 py-3 flex items-center justify-between border-b border-slate-200 dark:border-slate-800">
              <span className="text-sm font-bold">ATS Score & JD Match</span>
              <button
                type="button"
                onClick={() => setMobileSheet(null)}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg"
                aria-label="Close score sheet"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 overflow-y-auto">
              <AtsScorePanel
                analysis={analysis}
                jobDescription={jobDescription}
                onChangeJD={setJobDescription}
                onAddSkill={handleAddSkillFromJD}
                onJumpToField={handleJumpToField}
                onOpenParsePreview={() => {
                  setMobileSheet(null);
                  setShowParsePreview(true);
                }}
                existingSkills={resumeData.skills}
              />
            </div>
          </div>
        </div>
      )}

      {/* Parse Preview Modal */}
      <ParsePreviewModal
        isOpen={showParsePreview}
        onClose={() => setShowParsePreview(false)}
        data={resumeData}
        templateId={templateId}
        styleOverrides={styleOverrides}
      />

      {/* Confirm Start Over Modal */}
      {confirmReset && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 max-w-sm w-full space-y-4">
            <h2 className="text-base font-bold">Start over?</h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              This will clear your current draft fields. You can also load the sample resume instead.
            </p>
            <div className="flex gap-2 justify-end">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="min-h-[40px] px-4 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setDraftId(`resume-${Date.now()}`);
                  setResumeData(normalizeResumeData(EMPTY_RESUME));
                  setJobDescription('');
                  setConfirmReset(false);
                  setShowStartChooser(true);
                }}
                className="min-h-[40px] px-4 rounded-lg bg-red-600 text-white text-xs font-semibold"
              >
                Clear resume
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Undo Delete Toast */}
      {undoToast && (
        <div className="fixed bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 z-50 bg-slate-900 text-white px-4 py-2.5 rounded-xl shadow-lg flex items-center gap-3 text-xs">
          <span>Removed item</span>
          <button type="button" onClick={handleUndo} className="font-bold text-blue-400 hover:underline">
            Undo
          </button>
        </div>
      )}

      {/* Score Improvement Toast */}
      {scoreToast && (
        <div className="fixed top-20 right-4 z-50 bg-emerald-700 text-white px-4 py-2.5 rounded-xl shadow-lg flex items-center gap-2 text-xs font-semibold">
          <Sparkles className="w-4 h-4" />
          <span>{scoreToast}</span>
        </div>
      )}
    </div>
  );
}
