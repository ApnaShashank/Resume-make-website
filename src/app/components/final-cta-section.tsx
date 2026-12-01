import React from 'react';
import { ArrowRight } from 'lucide-react';
import { Button } from './ui/button';
import { StickerBadge } from './ui/card';

export function FinalCtaSection() {
  return (
    <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-6">
      <div className="bg-ink-band text-white border-2 border-ink rounded-[24px] shadow-[6px_6px_0_#101828] px-6 py-12 sm:px-12 sm:py-16 text-center space-y-6">
        <div>
          <StickerBadge tone="tag" rotate="-rotate-2">
            READY IN MINUTES
          </StickerBadge>
        </div>
        <h2 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight max-w-2xl mx-auto">
          Your next job is one good resume away.
        </h2>
        <p className="text-sm sm:text-base text-slate-300 max-w-xl mx-auto">
          Build with single-column ATS-safe templates, verify your Parse Preview, and download real text PDF or DOCX for free.
        </p>
        <div className="pt-2">
          <Button to="/builder" variant="whiteOnInk" size="lg">
            Build my resume free <ArrowRight className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </section>
  );
}
