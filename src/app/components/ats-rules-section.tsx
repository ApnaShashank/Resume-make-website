import React from 'react';
import { X, Check } from 'lucide-react';
import { SectionHeader } from './ui/section-header';

const RULES = [
  {
    bad: 'Two-column sidebars & tables (parsers interleave text)',
    good: 'Strict single-column reading order from top to bottom',
  },
  {
    bad: 'Photos, star ratings, skill bars & decorative icons',
    good: 'Plain text, standard round bullets (•), zero hidden graphics',
  },
  {
    bad: 'Creative headings like "My Journey" or "About Me"',
    good: 'Standard headings: Work Experience, Education, Skills',
  },
  {
    bad: 'Screenshot or image-based PDFs (unreadable text)',
    good: 'Real selectable-text PDF and styled DOCX exports',
  },
  {
    bad: 'Generic buzzwords with no job-specific terms',
    good: 'Exact JD keywords mirrored naturally in Skills & bullets',
  },
];

export function AtsRulesSection() {
  return (
    <section className="py-20 bg-ink-band text-white border-b-2 border-ink">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <SectionHeader
          onInk
          sticker="ATS RULEBOOK"
          title="Why most resumes never reach a human"
          subtitle="Most resumes are filtered before a human ever sees them — usually for fixable formatting and keyword reasons."
        />

        <div className="space-y-3">
          {RULES.map((row, idx) => (
            <div
              key={idx}
              className="grid md:grid-cols-2 gap-3 bg-white/5 border-2 border-white/20 rounded-[16px] p-4"
            >
              <div className="flex items-start gap-3 text-sm text-slate-300">
                <span className="w-6 h-6 rounded-full bg-danger text-white border border-ink flex items-center justify-center shrink-0 mt-0.5">
                  <X className="w-3.5 h-3.5" />
                </span>
                <span>{row.bad}</span>
              </div>
              <div className="flex items-start gap-3 text-sm text-white font-medium">
                <span className="w-6 h-6 rounded-full bg-good text-white border border-ink flex items-center justify-center shrink-0 mt-0.5">
                  <Check className="w-3.5 h-3.5" />
                </span>
                <span>{row.good}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
