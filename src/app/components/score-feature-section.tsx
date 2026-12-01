import React, { useMemo } from 'react';
import { SectionHeader } from './ui/section-header';
import { Button } from './ui/button';
import { AtsScorePanel } from './ats-score-panel';
import { SAMPLE_RESUME } from '../data/resume-model';
import { computeATSScore } from '../utils/ats-score';

const RUBRIC = [
  { label: 'Format & Parseability', pts: 30, desc: 'Single-column template, body contact block, standard headings, Mon YYYY dates, page fit.' },
  { label: 'Content Quality', pts: 30, desc: 'Summary length, 3–6 bullets per role, action verbs, quantified metrics, zero pronouns.' },
  { label: 'Skills & Keywords', pts: 20, desc: '8–20 hard skills, overlap inside bullets, target role alignment.' },
  { label: 'JD Keyword Match', pts: 20, desc: 'Exact terms and acronym pairs extracted from your pasted job description.' },
];

export function ScoreFeatureSection() {
  const sampleAnalysis = useMemo(
    () => computeATSScore(SAMPLE_RESUME, 'harvard-classic', ''),
    []
  );

  return (
    <section className="py-20 bg-paper">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-6 space-y-6">
          <SectionHeader
            sticker="COMPUTED SCORE"
            title="A real ATS score — never a marketing badge"
            subtitle="Every point is calculated live from your resume data so you know exactly what to fix."
          />

          <div className="space-y-4">
            {RUBRIC.map((item) => (
              <div
                key={item.label}
                className="bg-white border-2 border-ink rounded-[14px] p-4 shadow-[3px_3px_0_#101828]"
              >
                <div className="flex items-center justify-between text-sm font-bold text-ink mb-1">
                  <span>{item.label}</span>
                  <span className="text-navy">{item.pts} pts</span>
                </div>
                <div className="h-2 bg-paper border border-ink rounded-full overflow-hidden mb-2">
                  <div className="h-full bg-navy" style={{ width: `${(item.pts / 30) * 100}%` }} />
                </div>
                <p className="text-xs text-ink-muted leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>

          <Button to="/checker" variant="primary" size="md">
            Try the free ATS Checker
          </Button>
        </div>

        <div className="lg:col-span-6">
          <div className="bg-white border-2 border-ink rounded-[16px] shadow-[6px_6px_0_#101828] p-5">
            <AtsScorePanel analysis={sampleAnalysis} existingSkills={SAMPLE_RESUME.skills} />
          </div>
        </div>
      </div>
    </section>
  );
}
