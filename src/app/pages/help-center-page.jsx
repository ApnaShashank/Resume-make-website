import React, { useState } from 'react';
import { ChevronDown, Search } from 'lucide-react';
import { Navbar } from '../components/navbar';
import { Footer } from '../components/footer';
import { SectionHeader } from '../components/ui/section-header';
import { Card } from '../components/ui/card';

const HELP_ITEMS = [
  {
    q: 'Why does the builder enforce standard headings on export?',
    a: 'Applicant tracking systems look for exact section headings like Work Experience, Education, and Skills. Even if you rename a section in the form for your own notes, exports map back to standard ATS headings.',
  },
  {
    q: 'How is the ATS score calculated?',
    a: 'The score is computed live across four categories: Format & Parseability (30 pts), Content Quality (30 pts), Skills & Keywords (20 pts), and JD Keyword Match (20 pts, redistributed proportionally if no JD is pasted).',
  },
  {
    q: 'Which template should I pick for online job portals?',
    a: 'Pick any of the 6 ATS-Safe templates (Harvard Classic, Corporate Sans, Tech Minimal, Fresher First, Executive ATS, Compact One-Page). Reserve Visual templates for direct email or portfolio sharing.',
  },
  {
    q: 'Are PDF and DOCX exports generated in my browser?',
    a: 'Yes. Both text-based PDF and styled DOCX exports are generated client-side from the same template configuration and data.',
  },
];

export default function HelpCenterPage() {
  const [query, setQuery] = useState('');
  const [openIdx, setOpenIdx] = useState(0);

  const filtered = HELP_ITEMS.filter(
    (item) =>
      item.q.toLowerCase().includes(query.toLowerCase()) ||
      item.a.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-paper text-ink flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-[760px] w-full mx-auto px-4 sm:px-6 pt-28 sm:pt-32 pb-16 space-y-8">
        <SectionHeader
          sticker="HELP CENTER"
          title="Answers to common questions"
          subtitle="Everything you need to know about ATS rules, scoring, and exports."
        />

        <div className="relative">
          <Search className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search help topics..."
            aria-label="Search help topics"
            className="w-full min-h-[46px] pl-10 pr-4 rounded-[12px] border-2 border-ink bg-white text-sm text-ink shadow-[3px_3px_0_#101828] focus:outline-none focus:ring-2 focus:ring-navy"
          />
        </div>

        <div className="space-y-3">
          {filtered.map((item, idx) => {
            const isOpen = openIdx === idx;
            return (
              <Card key={item.q} shadow="sm" className="overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenIdx(isOpen ? -1 : idx)}
                  aria-expanded={isOpen}
                  className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left font-display font-bold text-base text-ink min-h-[54px] cursor-pointer"
                >
                  <span>{item.q}</span>
                  <ChevronDown className={`w-5 h-5 shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                </button>
                {isOpen && (
                  <div className="px-5 pb-4 pt-3 border-t border-ink/15 text-sm text-ink-muted leading-relaxed">
                    {item.a}
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      </main>

      <Footer />
    </div>
  );
}
