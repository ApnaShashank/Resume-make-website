import React, { useState, useMemo } from 'react';
import { ChevronDown } from 'lucide-react';
import { SectionHeader } from './ui/section-header';

const FAQS = [
  {
    q: 'Is PDF or DOCX better for ATS?',
    a: 'Both work well when generated as real text documents in a single column. Most modern ATS platforms parse text-based PDFs cleanly, while some older enterprise portals prefer DOCX. Resume Maker exports both formats from the exact same ATS-safe structure.',
  },
  {
    q: 'What is a good ATS score?',
    a: 'Aim for 75+ (Good) or 90+ (Excellent) on our computed checklist, and paste your target job description to measure keyword alignment. An ATS score checks formatting and keyword rules — the recruiter and hiring manager make the final decision.',
  },
  {
    q: 'Why do ATS templates use a single column?',
    a: 'Automated parsers extract text left-to-right across the page. Two-column layouts and sidebars can interleave skills or dates with unrelated job descriptions. Single-column layouts preserve exact reading order.',
  },
  {
    q: 'Should I use a Visual template for job portals?',
    a: 'No. Visual templates use sidebars, photos, or header banners meant for direct emails, portfolios, or walk-in interviews. Use one of our 6 ATS-Safe templates when applying through online portals.',
  },
  {
    q: 'Are my uploaded resumes stored on your servers?',
    a: 'No. Your builder drafts are saved locally in your browser, and any file uploaded to the parser is deleted immediately after text extraction.',
  },
];

export function FaqSection() {
  const [openIdx, setOpenIdx] = useState(0);

  const schema = useMemo(
    () => ({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: FAQS.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
    }),
    []
  );

  return (
    <section className="py-20 bg-paper">
      <div className="max-w-[840px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <SectionHeader
          sticker="FAQ"
          title="Common questions about ATS resumes"
          subtitle="Clear, honest answers based on how Workday, Taleo, iCIMS, Greenhouse, and Lever parse files."
        />

        <div className="space-y-3">
          {FAQS.map((item, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div
                key={item.q}
                className="bg-white border-2 border-ink rounded-[16px] shadow-[4px_4px_0_#101828] overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenIdx(isOpen ? -1 : idx)}
                  aria-expanded={isOpen}
                  className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left font-display font-bold text-base text-ink min-h-[56px] cursor-pointer"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`w-5 h-5 shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-4 text-sm text-ink-muted leading-relaxed border-t border-ink/15 pt-3">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
    </section>
  );
}
