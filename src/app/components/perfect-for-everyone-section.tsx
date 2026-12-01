import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Card, StickerBadge } from './ui/card';
import { SectionHeader } from './ui/section-header';
import { ResumeRenderer } from './resume-renderer';
import { SAMPLE_RESUME } from '../data/resume-model';

const AUDIENCES = [
  {
    role: 'Freshers & Students',
    templateId: 'fresher-first',
    templateName: 'Fresher First',
    note: 'Promotes Education and Projects above Work Experience.',
  },
  {
    role: 'IT & Software',
    templateId: 'tech-minimal',
    templateName: 'Tech Minimal',
    note: 'Groups skills cleanly into Languages, Frameworks, and Tools.',
  },
  {
    role: 'Experienced Professionals',
    templateId: 'executive-ats',
    templateName: 'Executive ATS',
    note: 'Adds a plain-text Core Competencies block for 8+ years careers.',
  },
  {
    role: 'Career Switchers',
    templateId: 'corporate-sans',
    templateName: 'Corporate Sans',
    note: 'Clean left-aligned hierarchy that highlights transferable impact.',
  },
];

export function PerfectForEveryoneSection() {
  return (
    <section className="py-20 bg-white border-y-2 border-ink">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <SectionHeader
          sticker="WHO IT'S FOR"
          title="Tailored structure for every career stage"
          subtitle="Pick a starting layout built for your experience level, then customize freely."
        />

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {AUDIENCES.map((item) => (
            <Link key={item.role} to={`/builder?template=${item.templateId}`} className="group block h-full">
              <Card shadow="sm" hoverLift className="p-4 h-full flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <div className="bg-paper border-2 border-ink rounded-[12px] h-[170px] p-2.5 overflow-hidden flex justify-center">
                    <div
                      className="pointer-events-none select-none origin-top"
                      style={{ transform: 'scale(0.20)', width: '210mm', height: '297mm' }}
                    >
                      <ResumeRenderer data={SAMPLE_RESUME} templateId={item.templateId} />
                    </div>
                  </div>
                  <StickerBadge tone="white" rotate="rotate-0">
                    {item.templateName}
                  </StickerBadge>
                  <h3 className="font-display text-base font-bold text-ink group-hover:text-navy">
                    {item.role}
                  </h3>
                  <p className="text-xs text-ink-muted leading-relaxed">{item.note}</p>
                </div>

                <div className="flex items-center gap-1 text-xs font-semibold text-navy pt-2 border-t border-ink/15">
                  <span>Start with {item.templateName}</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                </div>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
