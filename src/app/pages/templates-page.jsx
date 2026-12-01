import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, AlertTriangle } from 'lucide-react';
import { Navbar } from '../components/navbar';
import { Footer } from '../components/footer';
import { SectionHeader } from '../components/ui/section-header';
import { TemplateCard } from '../components/ui/template-card';
import { Card, StickerBadge } from '../components/ui/card';
import { TEMPLATES } from '../data/templates';

const FILTERS = [
  { id: 'All', label: 'All' },
  { id: 'ATS-Safe', label: 'ATS-Safe' },
  { id: 'Visual', label: 'Visual' },
  { id: 'Fresher', label: 'Fresher' },
  { id: 'IT/Software', label: 'IT' },
  { id: 'Executive', label: 'Executive' },
];

export default function TemplatesPage() {
  const [activeFilter, setActiveFilter] = useState('All');

  const filtered = TEMPLATES.filter((t) => {
    if (activeFilter === 'All') return true;
    if (activeFilter === 'ATS-Safe') return t.isATS;
    if (activeFilter === 'Visual') return !t.isATS;
    return t.professions.includes(activeFilter);
  });

  return (
    <div className="min-h-screen bg-paper text-ink flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-[1200px] w-full mx-auto px-4 sm:px-6 lg:px-8 pt-28 sm:pt-32 pb-16 space-y-10">
        <SectionHeader
          sticker="8 TEMPLATES"
          title="Pick a template that passes the machine first"
          subtitle="All 6 ATS-Safe templates share one clean single-column structure; 2 Visual templates are clearly marked for direct email or portfolio sharing."
        />

        {/* Sticky Filter Bar */}
        <div className="sticky top-22 z-30 flex justify-start">
          <div className="bg-white border-2 border-ink rounded-full shadow-[4px_4px_0_#101828] p-1.5 flex flex-wrap gap-1.5">
            {FILTERS.map((f) => {
              const active = activeFilter === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setActiveFilter(f.id)}
                  className={`min-h-[38px] px-4 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                    active ? 'bg-navy text-white' : 'text-ink hover:bg-paper'
                  }`}
                >
                  {f.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Animated Template Grid */}
        <motion.div layout className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((tpl) => (
            <motion.div key={tpl.id} layout transition={{ duration: 0.2 }}>
              <TemplateCard template={tpl} />
            </motion.div>
          ))}
        </motion.div>

        {/* ATS-Safe vs Visual Comparison Strip */}
        <section className="pt-8">
          <h2 className="font-display text-2xl font-extrabold text-ink mb-5">
            ATS-Safe vs Visual — which should you use?
          </h2>
          <div className="grid md:grid-cols-2 gap-6">
            <Card shadow="sm" className="p-6 space-y-3">
              <div className="flex items-center gap-2">
                <StickerBadge tone="good" rotate="rotate-0">ATS-SAFE</StickerBadge>
                <span className="font-display font-bold text-base text-ink">Online job portals</span>
              </div>
              <p className="text-sm text-ink-muted leading-relaxed">
                Use an ATS-Safe template whenever you upload a resume to Workday, Taleo, iCIMS, Greenhouse, Lever, Naukri, or LinkedIn Easy Apply. Single-column text ensures nothing gets scrambled.
              </p>
              <div className="flex items-center gap-2 text-xs font-semibold text-good">
                <CheckCircle2 className="w-4 h-4" /> Single column • Standard headings • Real text
              </div>
            </Card>

            <Card shadow="sm" className="p-6 space-y-3">
              <div className="flex items-center gap-2">
                <StickerBadge tone="tag" rotate="rotate-0">VISUAL</StickerBadge>
                <span className="font-display font-bold text-base text-ink">Direct email &amp; walk-ins</span>
              </div>
              <p className="text-sm text-ink-muted leading-relaxed">
                Use Modern Sidebar or Creative Studio only when emailing a recruiter directly, attaching to a design portfolio, or handing out printed copies in person.
              </p>
              <div className="flex items-center gap-2 text-xs font-semibold text-warn">
                <AlertTriangle className="w-4 h-4" /> Sidebars &amp; banners can confuse automated ATS parsers
              </div>
            </Card>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
