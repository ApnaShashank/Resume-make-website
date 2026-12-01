import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Plus, Edit, Trash2, Copy, FileText } from 'lucide-react';
import { Navbar } from '../components/navbar';
import { Footer } from '../components/footer';
import { getTemplateById } from '../data/templates';
import {
  listSavedResumes,
  deleteSavedResume,
  duplicateSavedResume,
  getStoredUser,
} from '../utils/resume-storage';

export default function DashboardPage() {
  const navigate = useNavigate();
  const user = getStoredUser();
  const [resumes, setResumes] = useState(() => listSavedResumes());

  const handleOpen = (resume) => {
    navigate(`/builder?template=${resume.templateId || 'harvard-classic'}`, {
      state: {
        initialData: resume.data,
        templateId: resume.templateId || 'harvard-classic',
      },
    });
  };

  const handleDuplicate = (id) => {
    setResumes(duplicateSavedResume(id));
  };

  const handleDelete = (id) => {
    setResumes(deleteSavedResume(id));
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-slate-950 text-[#0F172A] dark:text-slate-100 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">My Resumes</h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              {user ? `Signed in as ${user.email}` : 'Saved locally in your browser. Duplicate a resume to tailor keywords per job.'}
            </p>
          </div>
          <Link
            to="/builder"
            className="inline-flex items-center gap-2 px-4 min-h-[44px] rounded-xl bg-[#1F3864] hover:bg-[#16294a] text-white text-sm font-semibold"
          >
            <Plus className="w-4 h-4" /> Create New Resume
          </Link>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <Link
            to="/builder"
            className="flex flex-col items-center justify-center min-h-[220px] border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-2xl hover:border-[#1F3864] hover:bg-white dark:hover:bg-slate-900 transition-colors p-6"
          >
            <div className="w-12 h-12 rounded-full bg-slate-200 dark:bg-slate-800 flex items-center justify-center mb-3">
              <Plus className="w-6 h-6 text-[#1F3864] dark:text-blue-400" />
            </div>
            <span className="text-sm font-semibold">Create New Resume</span>
          </Link>

          {resumes.map((resume) => {
            const tpl = getTemplateById(resume.templateId);
            const updatedStr = resume.updatedAt
              ? new Date(resume.updatedAt).toLocaleDateString()
              : 'Recently';

            return (
              <div
                key={resume.id}
                className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <FileText className="w-5 h-5 text-[#1F3864] dark:text-blue-400 shrink-0" />
                      <h2 className="font-bold text-base truncate">{resume.name || 'Untitled Resume'}</h2>
                    </div>
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 shrink-0">
                      {tpl.badge}
                    </span>
                  </div>
                  {resume.targetRole && (
                    <p className="text-xs text-slate-600 dark:text-slate-400 truncate">{resume.targetRole}</p>
                  )}
                  <p className="text-xs text-slate-500">
                    {tpl.name} • Updated {updatedStr}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => handleOpen(resume)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1F3864] dark:text-blue-400 hover:underline min-h-[36px]"
                  >
                    <Edit className="w-3.5 h-3.5" /> Edit
                  </button>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleDuplicate(resume.id)}
                      title="Duplicate resume"
                      aria-label="Duplicate resume"
                      className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 min-h-[36px] min-w-[36px]"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(resume.id)}
                      title="Delete resume"
                      aria-label="Delete resume"
                      className="p-2 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 min-h-[36px] min-w-[36px]"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </main>

      <Footer />
    </div>
  );
}
