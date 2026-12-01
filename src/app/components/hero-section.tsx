import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { Button } from './ui/button';
import { StickerBadge } from './ui/card';
import { ResumeRenderer } from './resume-renderer';
import { SAMPLE_RESUME } from '../data/resume-model';
import { computeATSScore } from '../utils/ats-score';

const ROTATING_WORDS = ['robot', 'parser', 'screener'];
const MARQUEE_TEXT =
  'SINGLE-COLUMN • ATS-SAFE TEMPLATES • PDF + DOCX • JD KEYWORD MATCH • PARSE PREVIEW • ';

export function HeroSection() {
  const [wordIndex, setWordIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setWordIndex((i) => (i + 1) % ROTATING_WORDS.length);
    }, 2400);
    return () => clearInterval(timer);
  }, []);

  const sampleAnalysis = useMemo(
    () => computeATSScore(SAMPLE_RESUME, 'harvard-classic', ''),
    []
  );

  return (
    <section className="bg-paper-dots border-b-2 border-ink pt-28 sm:pt-32 overflow-hidden">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        {/* Centred Hero Copy */}
        <div className="max-w-3xl mx-auto text-center space-y-6">
          <div>
            <StickerBadge tone="tag" rotate="-rotate-2">
              FREE • NO SIGN-UP TO START
            </StickerBadge>
          </div>

          <h1 className="font-display font-extrabold tracking-tight text-ink leading-[1.08] text-[clamp(2.35rem,5.2vw,4rem)]">
            A resume that beats the{' '}
            <span className="inline-block bg-tag text-ink border-2 border-ink rounded-full px-4 py-0.5 -rotate-2 shadow-[4px_4px_0_#101828] align-baseline">
              <AnimatePresence mode="wait">
                <motion.span
                  key={ROTATING_WORDS[wordIndex]}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                  className="inline-block"
                >
                  {ROTATING_WORDS[wordIndex]}
                </motion.span>
              </AnimatePresence>
            </span>
            , then wins the human.
          </h1>

          <p className="text-base sm:text-lg text-ink-muted max-w-2xl mx-auto">
            Single-column ATS-safe templates, a real computed score, and clean text-based PDF &amp; DOCX exports.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <Button to="/builder" variant="primary" size="lg">
              Build my resume free <ArrowRight className="w-4 h-4" />
            </Button>
            <Button to="/checker" variant="secondary" size="lg">
              Check my ATS score
            </Button>
          </div>
        </div>

        {/* Fanned Stack of 3 Real Rendered Resume Cards */}
        <div className="relative mt-14 sm:mt-16 max-w-4xl mx-auto h-[340px] sm:h-[420px] flex items-start justify-center">
          {/* Left Tilted Card */}
          <div
            aria-hidden="true"
            className="hidden sm:block absolute left-1/2 -translate-x-[108%] top-8 -rotate-6 bg-white border-2 border-ink rounded-[16px] shadow-[6px_6px_0_#101828] overflow-hidden w-[250px] h-[340px] pointer-events-none"
          >
            <div style={{ transform: 'scale(0.31)', transformOrigin: 'top left', width: '210mm' }}>
              <ResumeRenderer data={SAMPLE_RESUME} templateId="corporate-sans" />
            </div>
          </div>

          {/* Right Tilted Card */}
          <div
            aria-hidden="true"
            className="hidden sm:block absolute left-1/2 translate-x-[8%] top-8 rotate-6 bg-white border-2 border-ink rounded-[16px] shadow-[6px_6px_0_#101828] overflow-hidden w-[250px] h-[340px] pointer-events-none"
          >
            <div style={{ transform: 'scale(0.31)', transformOrigin: 'top left', width: '210mm' }}>
              <ResumeRenderer data={SAMPLE_RESUME} templateId="tech-minimal" />
            </div>
          </div>

          {/* Centre Featured Card (Harvard Classic) */}
          <div className="relative z-10 bg-white border-2 border-ink rounded-[16px] shadow-[6px_6px_0_#101828] overflow-hidden w-[280px] sm:w-[310px] h-[330px] sm:h-[400px]">
            <div style={{ transform: 'scale(0.37)', transformOrigin: 'top left', width: '210mm' }}>
              <ResumeRenderer data={SAMPLE_RESUME} templateId="harvard-classic" />
            </div>
          </div>

          {/* Floating Computed Score Sticker */}
          <div className="absolute z-20 top-2 right-4 sm:right-[22%] rotate-3 bg-good text-white border-2 border-ink rounded-full px-4 py-2 shadow-[4px_4px_0_#101828] flex items-center gap-2 font-display font-bold text-sm">
            <CheckCircle2 className="w-4 h-4" />
            <span>ATS Score {sampleAnalysis.score}</span>
          </div>
        </div>
      </div>

      {/* Marquee Strip */}
      <div className="bg-ink-band text-white border-t-2 border-ink py-3 overflow-hidden whitespace-nowrap">
        <div className="inline-flex items-center gap-4 text-xs font-display font-bold tracking-widest uppercase">
          <span>{MARQUEE_TEXT}</span>
          <span>{MARQUEE_TEXT}</span>
          <span>{MARQUEE_TEXT}</span>
        </div>
      </div>
    </section>
  );
}
