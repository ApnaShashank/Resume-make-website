import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useSearchParams, useLocation } from 'react-router-dom';
import { useReactToPrint } from 'react-to-print';
import { Reorder } from 'framer-motion';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Download,
  Eye,
  EyeOff,
  FileText,
  GripVertical,
  Loader2,
  Printer,
  RotateCcw,
  Sparkles,
  Upload,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  EMPTY_RESUME,
  SAMPLE_RESUME,
  STANDARD_HEADINGS,
  DEFAULT_SECTION_ORDER,
  normalizeResumeData,
} from '../data/resume-model';
import {
  TEMPLATES,
  ATS_SAFE_COLORS,
  VISUAL_COLORS,
  resolveTemplateConfig,
} from '../data/templates';
import { ResumeRenderer, estimatePageCount } from '../components/resume-renderer';
import { ResumePreview } from './components/resume-preview';
import { ResumeForm } from './components/resume-form';
import { BuilderNavbar } from '../components/builder-navbar';
import { AtsScorePanel } from '../components/ats-score-panel';
import { ParsePreviewModal } from '../components/parse-preview-modal';
import { Button } from '../components/ui/button';
import { Card, StickerBadge } from '../components/ui/card';
import { computeATSScore } from '../utils/ats-score';
import { sanitizeDownloadFilename } from '../utils/resume-serializer';
import { downloadManager } from '../utils/download-manager';
import { loadDraft, saveDraft } from '../utils/resume-storage';
import { apiUrl } from '../utils/api';

const WIZARD_STEPS = [
  { id: 'personal', label: 'Personal' },
  { id: 'summary', label: 'Summary' },
  { id: 'experience', label: 'Experience' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'education', label: 'Education' },
  { id: 'certifications', label: 'Certifications' },
];

export default function ResumeBuilderPage() {
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const previewPrintRef = useRef(null);
  const uploadInputRef = useRef(null);

  const urlTemplate = searchParams.get('template');
  const existingDraft = useMemo(() => loadDraft(), []);

  const [draftId, setDraftId] = useState(() => existingDraft?.id || `resume-${Date.now()}`);
  const [resumeName, setResumeName] = useState(
    () => existingDraft?.name || existingDraft?.data?.personal?.fullName || 'My ATS Resume'
  );
  const [templateId, setTemplateId] = useState(
    () => location.state?.templateId || urlTemplate || existingDraft?.templateId || 'harvard-classic'
  );
  const [styleOverrides, setStyleOverrides] = useState(() => existingDraft?.styleOverrides || {});
  const [jobDescription, setJobDescription] = useState(() => existingDraft?.jobDescription || '');
  const [resumeData, setResumeData] = useState(() => {
    if (location.state?.initialData) return normalizeResumeData(location.state.initialData);
    if (urlTemplate && !existingDraft) return normalizeResumeData(SAMPLE_RESUME);
    if (existingDraft?.data) return existingDraft.data;
    return normalizeResumeData(SAMPLE_RESUME);
  });

  const [hiddenSections, setHiddenSections] = useState({});
  const [showStartScreen, setShowStartScreen] = useState(
    () => !location.state?.initialData && !urlTemplate && !existingDraft
  );
  const [activeSection, setActiveSection] = useState('personal');
  const [centerMode, setCenterMode] = useState('form'); // 'form' | 'score'
  const [wizardStep, setWizardStep] = useState(0);
  const [showFinishDrawer, setShowFinishDrawer] = useState(false);
  const [mobilePreviewOpen, setMobilePreviewOpen] = useState(false);
  const [showParsePreview, setShowParsePreview] = useState(false);
  const [zoom, setZoom] = useState(0.68);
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

  // Filter out hidden sections when rendering/exporting
  const effectiveData = useMemo(() => {
    const baseOrder = resumeData.sectionOrder || templateConfig.sectionOrder || DEFAULT_SECTION_ORDER;
    return {
      ...resumeData,
      sectionOrder: baseOrder.filter((id) => !hiddenSections[id]),
    };
  }, [resumeData, templateConfig.sectionOrder, hiddenSections]);

  const [analysis, setAnalysis] = useState(() =>
    computeATSScore(effectiveData, templateId, jobDescription, styleOverrides)
  );
  const prevScoreRef = useRef(analysis.score);

  useEffect(() => {
    const t = setTimeout(() => {
      const next = computeATSScore(effectiveData, templateId, jobDescription, styleOverrides);
      setAnalysis(next);
      const delta = next.score - prevScoreRef.current;
      if (delta >= 3) {
        setScoreToast(`+${delta} pts — ATS score improved to ${next.score}`);
        setTimeout(() => setScoreToast(null), 3500);
      }
      prevScoreRef.current = next.score;
    }, 180);
    return () => clearTimeout(t);
  }, [effectiveData, templateId, jobDescription, styleOverrides]);

  useEffect(() => {
    saveDraft({
      id: draftId,
      name: resumeName,
      templateId,
      styleOverrides,
      jobDescription,
      data: resumeData,
    });
  }, [draftId, resumeName, templateId, styleOverrides, jobDescription, resumeData]);

  useEffect(() => {
    if (location.state?.initialData) {
      setResumeData(normalizeResumeData(location.state.initialData));
      setShowStartScreen(false);
    }
    if (location.state?.templateId) {
      setTemplateId(location.state.templateId);
    }
  }, [location.state]);

  const handlePrintFallback = useReactToPrint({
    contentRef: previewPrintRef,
    documentTitle: sanitizeDownloadFilename(effectiveData.personal?.fullName, ''),
  });

  const handleDownload = async () => {
    setIsExporting(true);
    setDownloadSuccess(null);
    try {
      const filename =
        exportFormat === 'pdf'
          ? await downloadManager.downloadPDF(effectiveData, templateId, styleOverrides)
          : await downloadManager.downloadDOCX(effectiveData, templateId, styleOverrides);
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
      const res = await fetch(apiUrl('/api/parse-resume'), { method: 'POST', body: formData });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Could not parse resume');
      const normalized = normalizeResumeData(json.data);
      setResumeData(normalized);
      if (normalized.personal?.fullName) setResumeName(normalized.personal.fullName);
      setShowStartScreen(false);
    } catch (err) {
      setUploadError(err.message || 'Upload failed. Ensure parser server is running.');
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
    setShowFinishDrawer(false);
    if (section === 'jd') {
      setCenterMode('score');
      return;
    }
    setCenterMode('form');
    if (section && section !== 'template') {
      setActiveSection(section);
      const idx = WIZARD_STEPS.findIndex((s) => s.id === section);
      if (idx >= 0) setWizardStep(idx);
    }
    setTimeout(() => {
      const el = document.getElementById(fieldId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        el.focus?.();
      }
    }, 100);
  };

  const sectionOrder = resumeData.sectionOrder || templateConfig.sectionOrder || DEFAULT_SECTION_ORDER;
  const pageCount = estimatePageCount(effectiveData, templateConfig);
  const availableColors = templateConfig.isATS ? ATS_SAFE_COLORS : VISUAL_COLORS;
  const currentFilename = sanitizeDownloadFilename(effectiveData.personal?.fullName, exportFormat);

  // Start Screen (3 big choice cards)
  if (showStartScreen) {
    return (
      <div className="min-h-screen bg-paper-dots text-ink flex flex-col">
        <BuilderNavbar
          resumeName={resumeName}
          onRename={setResumeName}
          templateConfig={templateConfig}
          analysis={analysis}
          onOpenFinish={() => setShowStartScreen(false)}
          onOpenScore={() => setShowStartScreen(false)}
        />
        <input
          ref={uploadInputRef}
          type="file"
          accept=".pdf,.docx,.doc,.txt,.png,.jpg,.jpeg"
          onChange={handleFileUpload}
          className="sr-only"
        />
        <main className="flex-1 max-w-[1000px] w-full mx-auto px-4 py-14 flex flex-col justify-center space-y-8">
          <div className="space-y-2">
            <StickerBadge tone="tag">GET STARTED</StickerBadge>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-ink">
              How do you want to build your resume?
            </h1>
            <p className="text-sm sm:text-base text-ink-muted">
              Pick a starting point — you can switch templates or import a job description anytime.
            </p>
            {uploadError && <p className="text-xs font-bold text-danger">{uploadError}</p>}
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            <Card shadow="sm" hoverLift className="p-6 flex flex-col justify-between gap-6">
              <div className="space-y-2">
                <StickerBadge tone="good">RECOMMENDED</StickerBadge>
                <h2 className="font-display text-xl font-bold text-ink pt-1">Start with sample</h2>
                <p className="text-sm text-ink-muted leading-relaxed">
                  Edit a realistic software fresher resume with ATS-ready structure and metrics already in place.
                </p>
              </div>
              <Button
                variant="primary"
                className="w-full"
                onClick={() => {
                  setResumeData(normalizeResumeData(SAMPLE_RESUME));
                  setResumeName(SAMPLE_RESUME.personal.fullName);
                  setShowStartScreen(false);
                }}
              >
                Use sample data <ArrowRight className="w-4 h-4" />
              </Button>
            </Card>

            <Card shadow="sm" hoverLift className="p-6 flex flex-col justify-between gap-6">
              <div className="space-y-2">
                <StickerBadge tone="white">CLEAN SLATE</StickerBadge>
                <h2 className="font-display text-xl font-bold text-ink pt-1">Start blank</h2>
                <p className="text-sm text-ink-muted leading-relaxed">
                  Begin with empty sections and build step-by-step with action-verb hints and live ATS checks.
                </p>
              </div>
              <Button
                variant="secondary"
                className="w-full"
                onClick={() => {
                  setResumeData(normalizeResumeData(EMPTY_RESUME));
                  setResumeName('Untitled Resume');
                  setShowStartScreen(false);
                }}
              >
                Start blank
              </Button>
            </Card>

            <Card shadow="sm" hoverLift className="p-6 flex flex-col justify-between gap-6">
              <div className="space-y-2">
                <StickerBadge tone="tag">IMPORT</StickerBadge>
                <h2 className="font-display text-xl font-bold text-ink pt-1">Upload my resume</h2>
                <p className="text-sm text-ink-muted leading-relaxed">
                  Upload an existing PDF, DOCX, or TXT file. We extract your details and delete the file immediately.
                </p>
              </div>
              <Button
                variant="secondary"
                className="w-full"
                disabled={isUploading}
                onClick={() => uploadInputRef.current?.click()}
              >
                {isUploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                {isUploading ? 'Parsing...' : 'Upload PDF / DOCX'}
              </Button>
            </Card>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-paper text-ink flex flex-col">
      <BuilderNavbar
        resumeName={resumeName}
        onRename={setResumeName}
        templateConfig={templateConfig}
        analysis={analysis}
        onOpenPreview={() => setMobilePreviewOpen(true)}
        onOpenFinish={() => setShowFinishDrawer(true)}
        onOpenScore={() => setCenterMode((m) => (m === 'score' ? 'form' : 'score'))}
      />

      {!templateConfig.isATS && (
        <div className="bg-tag border-b-2 border-ink px-4 py-2 text-xs font-semibold text-ink flex items-center justify-center gap-2 text-center">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>
            {templateConfig.name} is a Visual template for direct email/portfolio sharing — switch to an ATS-Safe template for job portals.
          </span>
        </div>
      )}

      {/* DESKTOP 3-ZONE SHELL (>=1024px) */}
      <div className="hidden lg:flex flex-1 min-h-[calc(100vh-66px)]">
        {/* LEFT RAIL (300px) */}
        <aside className="w-[300px] shrink-0 bg-white border-r-2 border-ink p-4 space-y-6 overflow-y-auto">
          {/* Template Switcher Thumbnail List */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xs font-bold uppercase tracking-wider text-ink">
                Templates
              </h2>
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="text-[11px] font-semibold text-ink-muted hover:text-ink inline-flex items-center gap-1"
              >
                <RotateCcw className="w-3 h-3" /> Reset
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {TEMPLATES.map((tpl) => {
                const selected = tpl.id === templateId;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => setTemplateId(tpl.id)}
                    className={`text-left rounded-[10px] border-2 p-1.5 transition-all cursor-pointer ${
                      selected
                        ? 'border-ink bg-tag shadow-[2px_2px_0_#101828]'
                        : 'border-ink/25 bg-paper hover:border-ink'
                    }`}
                  >
                    <div className="h-16 bg-white border border-ink/20 rounded-[6px] overflow-hidden flex justify-center mb-1.5 pointer-events-none">
                      <div style={{ transform: 'scale(0.11)', transformOrigin: 'top center', width: '210mm' }}>
                        <ResumeRenderer data={SAMPLE_RESUME} templateId={tpl.id} />
                      </div>
                    </div>
                    <div className="text-[11px] font-bold text-ink truncate">{tpl.name}</div>
                    <div className="text-[10px] font-semibold text-ink-muted">
                      {tpl.isATS ? 'ATS-Safe' : 'Visual'}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Accent & Density */}
          <div className="space-y-2.5 pt-3 border-t-2 border-ink/15">
            <h2 className="font-display text-xs font-bold uppercase tracking-wider text-ink">Style</h2>
            <div className="flex items-center gap-2 flex-wrap">
              {availableColors.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setStyleOverrides((prev) => ({ ...prev, accentColor: c.value }))}
                  title={c.label}
                  aria-label={`Accent color ${c.label}`}
                  className={`w-6 h-6 rounded-full border-2 cursor-pointer ${
                    templateConfig.accentColor === c.value ? 'border-ink scale-110 ring-2 ring-tag' : 'border-ink/40'
                  }`}
                  style={{ backgroundColor: c.value }}
                />
              ))}
            </div>
            <div className="grid grid-cols-2 gap-1.5 pt-1">
              {['comfortable', 'compact'].map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setStyleOverrides((prev) => ({ ...prev, density: d }))}
                  className={`py-1.5 rounded-[8px] border-[1.5px] border-ink text-xs font-semibold capitalize cursor-pointer ${
                    templateConfig.density === d ? 'bg-navy text-white' : 'bg-paper text-ink'
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>

          {/* Draggable Sections with Eye Toggles */}
          <div className="space-y-2 pt-3 border-t-2 border-ink/15">
            <h2 className="font-display text-xs font-bold uppercase tracking-wider text-ink">
              Sections (drag to reorder)
            </h2>
            <button
              type="button"
              onClick={() => {
                setCenterMode('form');
                setActiveSection('personal');
              }}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-[10px] border-2 text-xs font-bold cursor-pointer ${
                centerMode === 'form' && activeSection === 'personal'
                  ? 'border-ink bg-navy text-white'
                  : 'border-ink/25 bg-paper text-ink hover:border-ink'
              }`}
            >
              <span>Personal &amp; Role</span>
              <span className="text-[10px] opacity-80">Fixed</span>
            </button>

            <Reorder.Group
              axis="y"
              values={sectionOrder}
              onReorder={(newOrder) => setResumeData((prev) => ({ ...prev, sectionOrder: newOrder }))}
              className="space-y-1.5"
            >
              {sectionOrder.map((secId) => {
                const isSelected = centerMode === 'form' && activeSection === secId;
                const isHidden = Boolean(hiddenSections[secId]);
                return (
                  <Reorder.Item
                    key={secId}
                    value={secId}
                    className={`flex items-center justify-between gap-2 px-2.5 py-2 rounded-[10px] border-2 text-xs font-semibold cursor-grab active:cursor-grabbing ${
                      isSelected
                        ? 'border-ink bg-navy text-white'
                        : 'border-ink/25 bg-white text-ink hover:border-ink'
                    } ${isHidden ? 'opacity-50' : ''}`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setCenterMode('form');
                        setActiveSection(secId);
                      }}
                      className="flex items-center gap-2 flex-1 text-left cursor-pointer"
                    >
                      <GripVertical className="w-3.5 h-3.5 shrink-0 opacity-60" />
                      <span>{STANDARD_HEADINGS[secId]}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setHiddenSections((prev) => ({ ...prev, [secId]: !prev[secId] }))
                      }
                      aria-label={isHidden ? `Show ${STANDARD_HEADINGS[secId]}` : `Hide ${STANDARD_HEADINGS[secId]}`}
                      className="p-1 rounded hover:bg-black/10"
                    >
                      {isHidden ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </Reorder.Item>
                );
              })}
            </Reorder.Group>
          </div>
        </aside>

        {/* CENTRE: Clean Form Card Stack OR ATS Score & JD Panel */}
        <main className="flex-1 min-w-0 max-w-[540px] p-5 overflow-y-auto space-y-4">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setCenterMode('form')}
              className={`min-h-[42px] rounded-[12px] border-2 border-ink text-xs font-bold cursor-pointer ${
                centerMode === 'form'
                  ? 'bg-navy text-white shadow-[3px_3px_0_#101828]'
                  : 'bg-white text-ink'
              }`}
            >
              Edit Section
            </button>
            <button
              type="button"
              onClick={() => setCenterMode('score')}
              className={`min-h-[42px] rounded-[12px] border-2 border-ink text-xs font-bold cursor-pointer ${
                centerMode === 'score'
                  ? 'bg-navy text-white shadow-[3px_3px_0_#101828]'
                  : 'bg-white text-ink'
              }`}
            >
              ATS Score ({analysis.score}) &amp; JD
            </button>
          </div>

          {centerMode === 'form' ? (
            <ResumeForm
              data={resumeData}
              updateData={setResumeData}
              sectionId={activeSection}
              isVisualTemplate={!templateConfig.isATS}
              jdMissingKeywords={analysis.jdAnalysis.missingKeywords}
              onDeleteWithUndo={handleDeleteWithUndo}
            />
          ) : (
            <AtsScorePanel
              analysis={analysis}
              jobDescription={jobDescription}
              onChangeJD={setJobDescription}
              onAddSkill={(term) =>
                setResumeData((prev) =>
                  (prev.skills || []).some((s) => s.toLowerCase() === term.toLowerCase())
                    ? prev
                    : { ...prev, skills: [...(prev.skills || []), term] }
                )
              }
              onJumpToField={handleJumpToField}
              onOpenParsePreview={() => setShowParsePreview(true)}
              existingSkills={resumeData.skills}
            />
          )}
        </main>

        {/* RIGHT: Dotted Paper Canvas Zone */}
        <section className="flex-1 bg-paper-dots border-l-2 border-ink relative overflow-auto p-6 flex justify-center items-start">
          <div
            style={{
              transform: `scale(${zoom})`,
              transformOrigin: 'top center',
              marginBottom: `${(zoom - 1) * 297}mm`,
            }}
          >
            <ResumePreview
              ref={previewPrintRef}
              data={effectiveData}
              templateId={templateId}
              styleOverrides={styleOverrides}
            />
          </div>

          {/* Floating Bottom-Right Zoom & Page Indicator */}
          <div className="fixed bottom-5 right-5 z-20 bg-white border-2 border-ink rounded-full shadow-[4px_4px_0_#101828] px-3 py-1.5 flex items-center gap-2 text-xs font-bold">
            <span>Page 1 of {pageCount}</span>
            <span className="text-ink/30">|</span>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.45, Math.round((z - 0.1) * 10) / 10))}
              aria-label="Zoom out"
              className="p-1 hover:bg-paper rounded-full"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="font-mono w-9 text-center">{Math.round(zoom * 100)}%</span>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(1.0, Math.round((z + 0.1) * 10) / 10))}
              aria-label="Zoom in"
              className="p-1 hover:bg-paper rounded-full"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
          </div>
        </section>
      </div>

      {/* MOBILE WIZARD (<1024px) */}
      <div className="lg:hidden flex-1 flex flex-col pb-24">
        <div className="bg-white border-b-2 border-ink px-4 py-3">
          <div className="flex items-center justify-between text-xs font-bold mb-2">
            <span>
              Step {wizardStep + 1} of {WIZARD_STEPS.length} — {WIZARD_STEPS[wizardStep].label}
            </span>
            <span className="text-ink-muted">Page 1 of {pageCount}</span>
          </div>
          <div className="h-2.5 bg-paper border border-ink rounded-full overflow-hidden">
            <div
              className="h-full bg-navy transition-all duration-300"
              style={{ width: `${((wizardStep + 1) / WIZARD_STEPS.length) * 100}%` }}
            />
          </div>
        </div>

        <div className="p-4 space-y-4 flex-1">
          {centerMode === 'score' ? (
            <div className="space-y-3">
              <Button variant="secondary" size="sm" onClick={() => setCenterMode('form')}>
                <ArrowLeft className="w-4 h-4" /> Back to Form
              </Button>
              <AtsScorePanel
                analysis={analysis}
                jobDescription={jobDescription}
                onChangeJD={setJobDescription}
                onAddSkill={(term) =>
                  setResumeData((prev) =>
                    (prev.skills || []).some((s) => s.toLowerCase() === term.toLowerCase())
                      ? prev
                      : { ...prev, skills: [...(prev.skills || []), term] }
                  )
                }
                onJumpToField={handleJumpToField}
                onOpenParsePreview={() => setShowParsePreview(true)}
                existingSkills={resumeData.skills}
              />
            </div>
          ) : (
            <ResumeForm
              data={resumeData}
              updateData={setResumeData}
              sectionId={WIZARD_STEPS[wizardStep].id}
              isVisualTemplate={!templateConfig.isATS}
              jdMissingKeywords={analysis.jdAnalysis.missingKeywords}
              onDeleteWithUndo={handleDeleteWithUndo}
            />
          )}
        </div>

        {/* Mobile Bottom Action Bar */}
        <div className="fixed bottom-0 inset-x-0 z-30 bg-white border-t-2 border-ink px-4 py-2.5 flex items-center justify-between gap-2">
          <Button
            variant="secondary"
            size="sm"
            disabled={wizardStep === 0}
            onClick={() => {
              setCenterMode('form');
              setWizardStep((s) => Math.max(0, s - 1));
            }}
          >
            Back
          </Button>
          <button
            type="button"
            onClick={() => setCenterMode((m) => (m === 'score' ? 'form' : 'score'))}
            className="min-h-[38px] px-3 rounded-full border-2 border-ink bg-tag text-xs font-bold"
          >
            Score {analysis.score}
          </button>
          <Button
            variant="primary"
            size="sm"
            onClick={() => {
              if (wizardStep < WIZARD_STEPS.length - 1) {
                setCenterMode('form');
                setWizardStep((s) => s + 1);
              } else {
                setShowFinishDrawer(true);
              }
            }}
          >
            {wizardStep < WIZARD_STEPS.length - 1 ? 'Continue' : 'Finish'}
          </Button>
        </div>
      </div>

      {/* Right Slide-Over Finish & Download Panel */}
      {showFinishDrawer && (
        <div className="fixed inset-0 z-50 bg-ink/60 flex justify-end" role="dialog" aria-modal="true">
          <div className="bg-white border-l-2 border-ink w-full max-w-md h-full overflow-y-auto p-6 space-y-5">
            <div className="flex items-center justify-between border-b-2 border-ink pb-3">
              <div>
                <h2 className="font-display text-lg font-bold text-ink">Finish &amp; Download</h2>
                <p className="text-xs text-ink-muted">Real text-based export matching {templateConfig.name}</p>
              </div>
              <button
                type="button"
                onClick={() => setShowFinishDrawer(false)}
                aria-label="Close download panel"
                className="min-h-[40px] min-w-[40px] rounded-[10px] border-2 border-ink flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setExportFormat('pdf')}
                className={`min-h-[46px] rounded-[12px] border-2 border-ink text-sm font-bold cursor-pointer ${
                  exportFormat === 'pdf' ? 'bg-navy text-white shadow-[3px_3px_0_#101828]' : 'bg-paper text-ink'
                }`}
              >
                PDF (Text)
              </button>
              <button
                type="button"
                onClick={() => setExportFormat('docx')}
                className={`min-h-[46px] rounded-[12px] border-2 border-ink text-sm font-bold cursor-pointer ${
                  exportFormat === 'docx' ? 'bg-navy text-white shadow-[3px_3px_0_#101828]' : 'bg-paper text-ink'
                }`}
              >
                DOCX (Word)
              </button>
            </div>

            <div className="rounded-[12px] border-2 border-ink bg-paper p-3 text-xs flex items-center justify-between">
              <span className="font-semibold text-ink-muted">File name:</span>
              <code className="font-mono font-bold text-ink">{currentFilename}</code>
            </div>

            <Button variant="primary" size="lg" className="w-full" onClick={handleDownload} disabled={isExporting}>
              {isExporting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
              {isExporting ? 'Generating...' : `Download ${exportFormat.toUpperCase()}`}
            </Button>

            <div className="flex items-center justify-between text-xs">
              <button
                type="button"
                onClick={() => {
                  setShowFinishDrawer(false);
                  setShowParsePreview(true);
                }}
                className="font-bold text-navy hover:underline inline-flex items-center gap-1 min-h-[36px]"
              >
                <FileText className="w-3.5 h-3.5" /> Parse Preview
              </button>
              <button
                type="button"
                onClick={handlePrintFallback}
                className="text-ink-muted hover:text-ink inline-flex items-center gap-1 min-h-[36px]"
              >
                <Printer className="w-3.5 h-3.5" /> Browser Print
              </button>
            </div>

            {downloadSuccess && (
              <div className="rounded-[12px] border-2 border-ink bg-good/10 p-3.5 text-xs space-y-1">
                <div className="flex items-center gap-1.5 font-bold text-good">
                  <CheckCircle2 className="w-4 h-4" />
                  Downloaded {downloadSuccess.filename} (ATS Score: {downloadSuccess.score}/100)
                </div>
                <p className="text-ink">Tip: Tailor keywords per job — duplicate this resume for each role.</p>
              </div>
            )}

            {analysis.issues.length > 0 && (
              <div className="pt-3 border-t-2 border-ink/15 space-y-2.5">
                <h3 className="font-display text-xs font-bold uppercase tracking-wider text-ink">
                  Top 3 Remaining Fixes
                </h3>
                {analysis.issues.slice(0, 3).map((issue) => (
                  <div
                    key={issue.id}
                    className="rounded-[10px] border-[1.5px] border-ink bg-paper p-3 flex items-center justify-between gap-2 text-xs"
                  >
                    <span className="font-semibold text-ink truncate">{issue.title}</span>
                    <button
                      type="button"
                      onClick={() => handleJumpToField(issue.section, issue.fieldId)}
                      className="font-bold text-navy hover:underline shrink-0"
                    >
                      Fix (-{issue.pointsLost})
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Mobile Full-Screen Preview Sheet */}
      {mobilePreviewOpen && (
        <div className="fixed inset-0 z-50 bg-paper-dots flex flex-col">
          <div className="bg-white border-b-2 border-ink px-4 py-3 flex items-center justify-between">
            <span className="font-display text-sm font-bold">Preview ({templateConfig.name})</span>
            <button
              type="button"
              onClick={() => setMobilePreviewOpen(false)}
              className="min-h-[40px] min-w-[40px] rounded-[10px] border-2 border-ink flex items-center justify-center"
              aria-label="Close preview"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="flex-1 overflow-auto p-3">
            <div style={{ transform: 'scale(0.42)', transformOrigin: 'top left', width: '210mm' }}>
              <ResumePreview data={effectiveData} templateId={templateId} styleOverrides={styleOverrides} />
            </div>
          </div>
        </div>
      )}

      <ParsePreviewModal
        isOpen={showParsePreview}
        onClose={() => setShowParsePreview(false)}
        data={effectiveData}
        templateId={templateId}
        styleOverrides={styleOverrides}
      />

      {confirmReset && (
        <div className="fixed inset-0 z-50 bg-ink/60 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <Card shadow="lg" className="p-6 max-w-sm w-full space-y-4">
            <h2 className="font-display text-lg font-bold text-ink">Start over?</h2>
            <p className="text-xs text-ink-muted">This clears your current draft fields and returns to the start choices.</p>
            <div className="flex gap-2 justify-end">
              <Button variant="secondary" size="sm" onClick={() => setConfirmReset(false)}>
                Cancel
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={() => {
                  setDraftId(`resume-${Date.now()}`);
                  setResumeData(normalizeResumeData(EMPTY_RESUME));
                  setJobDescription('');
                  setConfirmReset(false);
                  setShowStartScreen(true);
                }}
              >
                Clear resume
              </Button>
            </div>
          </Card>
        </div>
      )}

      {undoToast && (
        <div className="fixed bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 z-50 bg-ink-band text-white border-2 border-ink rounded-full px-4 py-2 shadow-[4px_4px_0_#101828] flex items-center gap-3 text-xs font-semibold">
          <span>Removed item</span>
          <button type="button" onClick={handleUndo} className="font-bold text-tag hover:underline">
            Undo
          </button>
        </div>
      )}

      {scoreToast && (
        <div className="fixed top-20 right-4 z-50 bg-good text-white border-2 border-ink rounded-full px-4 py-2 shadow-[4px_4px_0_#101828] flex items-center gap-2 text-xs font-bold">
          <Sparkles className="w-4 h-4" />
          <span>{scoreToast}</span>
        </div>
      )}
    </div>
  );
}
