import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Plus, Copy, Download, Trash2, ArrowRight } from 'lucide-react';
import { Navbar } from '../components/navbar';
import { Footer } from '../components/footer';
import { SectionHeader } from '../components/ui/section-header';
import { Card, StickerBadge } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { ResumeRenderer } from '../components/resume-renderer';
import { getTemplateById } from '../data/templates';
import { computeATSScore } from '../utils/ats-score';
import { downloadManager } from '../utils/download-manager';
import {
  listSavedResumes,
  deleteSavedResume,
  duplicateSavedResume,
} from '../utils/resume-storage';

export default function DashboardPage() {
  const navigate = useNavigate();
  const [resumes, setResumes] = useState(() => listSavedResumes());
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const handleOpen = (resume) => {
    navigate(`/builder?template=${resume.templateId || 'harvard-classic'}`, {
      state: {
        initialData: resume.data,
        templateId: resume.templateId || 'harvard-classic',
      },
    });
  };

  return (
    <div className="min-h-screen bg-paper text-ink flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-[1200px] w-full mx-auto px-4 sm:px-6 lg:px-8 pt-28 sm:pt-32 pb-16 space-y-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionHeader
            sticker="WORKSPACE"
            title="My Resumes"
            subtitle="Saved locally in your browser. Duplicate a resume to tailor keywords for each job application."
          />
          <Button to="/builder" variant="primary">
            <Plus className="w-4 h-4" /> Create New Resume
          </Button>
        </div>

        {resumes.length === 0 ? (
          <Card shadow="sm" className="p-10 text-center space-y-4 max-w-lg mx-auto">
            <h2 className="font-display text-xl font-bold text-ink">No saved resumes yet</h2>
            <p className="text-sm text-ink-muted">
              Start with our sample resume or a blank canvas — your work is autosaved here automatically.
            </p>
            <Button to="/builder" variant="primary">
              Create your first resume <ArrowRight className="w-4 h-4" />
            </Button>
          </Card>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Dashed New Resume Card */}
            <Link
              to="/builder"
              className="flex flex-col items-center justify-center min-h-[320px] border-2 border-dashed border-ink rounded-[16px] bg-white/60 hover:bg-white transition-colors p-6 text-center gap-3"
            >
              <div className="w-12 h-12 rounded-full border-2 border-ink bg-tag flex items-center justify-center">
                <Plus className="w-6 h-6 text-ink" />
              </div>
              <span className="font-display font-bold text-base text-ink">New resume</span>
              <span className="text-xs text-ink-muted">Start blank, sample, or upload PDF/DOCX</span>
            </Link>

            {resumes.map((resume) => {
              const tpl = getTemplateById(resume.templateId);
              const scoreObj = computeATSScore(
                resume.data,
                tpl.id,
                resume.jobDescription || '',
                resume.styleOverrides || {}
              );
              const updatedStr = resume.updatedAt
                ? new Date(resume.updatedAt).toLocaleDateString()
                : 'Recently';

              return (
                <Card key={resume.id} shadow="sm" hoverLift className="overflow-hidden flex flex-col">
                  {/* Mini Rendered Thumbnail */}
                  <div className="relative bg-paper p-3 border-b-2 border-ink h-[190px] flex justify-center overflow-hidden">
                    <div className="absolute top-2.5 right-2.5 z-10">
                      <StickerBadge
                        tone={scoreObj.score >= 75 ? 'good' : scoreObj.score >= 50 ? 'tag' : 'white'}
                        rotate="rotate-2"
                      >
                        ATS {scoreObj.score}
                      </StickerBadge>
                    </div>
                    <div
                      className="pointer-events-none select-none border border-ink/20 bg-white origin-top"
                      style={{ transform: 'scale(0.21)', width: '210mm', height: '297mm' }}
                    >
                      <ResumeRenderer
                        data={resume.data}
                        templateId={tpl.id}
                        styleOverrides={resume.styleOverrides || {}}
                      />
                    </div>
                  </div>

                  <div className="p-4 flex-1 flex flex-col justify-between gap-4">
                    <div>
                      <h2 className="font-display font-bold text-base text-ink truncate">
                        {resume.name || 'Untitled Resume'}
                      </h2>
                      <p className="text-xs text-ink-muted mt-0.5">
                        {tpl.name} • Edited {updatedStr}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-3 border-t border-ink/15">
                      <Button size="sm" variant="primary" onClick={() => handleOpen(resume)}>
                        Open
                      </Button>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setResumes(duplicateSavedResume(resume.id))}
                          title="Duplicate"
                          aria-label="Duplicate resume"
                          className="min-h-[36px] min-w-[36px] rounded-[8px] border border-ink/25 hover:border-ink flex items-center justify-center"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            downloadManager.downloadPDF(resume.data, tpl.id, resume.styleOverrides || {})
                          }
                          title="Download PDF"
                          aria-label="Download PDF"
                          className="min-h-[36px] min-w-[36px] rounded-[8px] border border-ink/25 hover:border-ink flex items-center justify-center"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(resume.id)}
                          title="Delete"
                          aria-label="Delete resume"
                          className="min-h-[36px] min-w-[36px] rounded-[8px] border border-ink/25 hover:border-danger text-danger flex items-center justify-center"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </main>

      {confirmDeleteId && (
        <div className="fixed inset-0 z-50 bg-ink/60 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <Card shadow="lg" className="p-6 max-w-sm w-full space-y-4">
            <h2 className="font-display text-lg font-bold text-ink">Delete this resume?</h2>
            <p className="text-xs text-ink-muted">This removes the saved draft from your browser storage.</p>
            <div className="flex justify-end gap-2">
              <Button variant="secondary" size="sm" onClick={() => setConfirmDeleteId(null)}>
                Cancel
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={() => {
                  setResumes(deleteSavedResume(confirmDeleteId));
                  setConfirmDeleteId(null);
                }}
              >
                Delete
              </Button>
            </div>
          </Card>
        </div>
      )}

      <Footer />
    </div>
  );
}
