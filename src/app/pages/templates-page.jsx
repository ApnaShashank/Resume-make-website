import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, AlertTriangle, ArrowRight } from 'lucide-react';
import { Navbar } from '../components/navbar';
import { Footer } from '../components/footer';
import { TEMPLATES } from '../data/templates';
import { SAMPLE_RESUME } from '../data/resume-model';
import { ResumeRenderer } from '../components/resume-renderer';

const TYPE_FILTERS = ['All', 'ATS-Safe', 'Visual'];
const PROFESSION_FILTERS = ['All Roles', 'Fresher', 'IT/Software', 'Sales & Marketing', 'Operations', 'Executive'];

export default function TemplatesPage() {
  const [typeFilter, setTypeFilter] = useState('All');
  const [professionFilter, setProfessionFilter] = useState('All Roles');

  const filtered = TEMPLATES.filter((t) => {
    const matchesType =
      typeFilter === 'All' ||
      (typeFilter === 'ATS-Safe' && t.isATS) ||
      (typeFilter === 'Visual' && !t.isATS);
    const matchesRole =
      professionFilter === 'All Roles' || t.professions.includes(professionFilter);
    return matchesType && matchesRole;
  });

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-slate-950 text-[#0F172A] dark:text-slate-100 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="max-w-3xl mb-8">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0F172A] dark:text-white">
            Resume Templates
          </h1>
          <p className="mt-3 text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            Every ATS-Safe template uses a single-column layout, standard headings, and real selectable text. Visual templates are clearly marked for direct email or portfolio sharing.
          </p>
        </div>

        {/* Filter Chips */}
        <div className="space-y-3 mb-8">
          <div className="flex flex-wrap gap-2">
            {TYPE_FILTERS.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setTypeFilter(f)}
                className={`min-h-[40px] px-4 rounded-full text-xs font-semibold border transition-colors ${
                  typeFilter === f
                    ? 'bg-[#1F3864] text-white border-[#1F3864]'
                    : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-800 hover:border-[#1F3864]'
                }`}
              >
                {f}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-2">
            {PROFESSION_FILTERS.map((role) => (
              <button
                key={role}
                type="button"
                onClick={() => setProfessionFilter(role)}
                className={`min-h-[36px] px-3.5 rounded-full text-xs font-medium border transition-colors ${
                  professionFilter === role
                    ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 border-slate-900 dark:border-white'
                    : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800'
                }`}
              >
                {role}
              </button>
            ))}
          </div>
        </div>

        {/* Template Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((tpl) => (
            <Link
              key={tpl.id}
              to={`/builder?template=${tpl.id}`}
              className="group bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden hover:border-[#1F3864] hover:shadow-md transition-all flex flex-col"
            >
              {/* Rendered Live Thumbnail */}
              <div className="bg-slate-100 dark:bg-slate-950 p-4 border-b border-slate-200 dark:border-slate-800 flex justify-center overflow-hidden h-[290px]">
                <div
                  className="pointer-events-none select-none shadow-sm origin-top"
                  style={{ transform: 'scale(0.32)', width: '210mm', height: '297mm' }}
                >
                  <ResumeRenderer data={SAMPLE_RESUME} templateId={tpl.id} />
                </div>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <h2 className="text-base font-bold text-[#0F172A] dark:text-white group-hover:text-[#1F3864] dark:group-hover:text-blue-400">
                      {tpl.name}
                    </h2>
                    {tpl.isATS ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0">
                        <CheckCircle2 className="w-3 h-3" /> ATS-Safe
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-800 border border-amber-200 shrink-0">
                        <AlertTriangle className="w-3 h-3" /> Visual
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {tpl.bestFor}
                  </p>
                  {!tpl.isATS && (
                    <p className="text-[11px] text-amber-700 dark:text-amber-400 mt-1.5 font-medium">
                      For email or portfolio sharing — not recommended for ATS job portals.
                    </p>
                  )}
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-semibold text-[#1F3864] dark:text-blue-400">
                  <span>Use this template</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </main>

      <Footer />
    </div>
  );
}
