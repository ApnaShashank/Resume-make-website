import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Card, StickerBadge } from './card';
import { ResumeRenderer } from '../resume-renderer';
import { SAMPLE_RESUME } from '../../data/resume-model';

export function TemplateCard({ template }) {
  return (
    <Link to={`/builder?template=${template.id}`} className="block group h-full">
      <Card shadow="sm" hoverLift className="h-full flex flex-col overflow-hidden">
        {/* Thumbnail */}
        <div className="relative bg-paper p-4 border-b-2 border-ink h-[280px] flex justify-center overflow-hidden">
          <div className="absolute top-3 left-3 z-10">
            <StickerBadge tone={template.isATS ? 'good' : 'tag'}>
              {template.isATS ? 'ATS-SAFE' : 'VISUAL'}
            </StickerBadge>
          </div>
          <div
            className="pointer-events-none select-none border border-ink/20 bg-white origin-top"
            style={{ transform: 'scale(0.30)', width: '210mm', height: '297mm' }}
          >
            <ResumeRenderer data={SAMPLE_RESUME} templateId={template.id} />
          </div>
        </div>

        {/* Body */}
        <div className="p-5 flex-1 flex flex-col justify-between gap-4">
          <div className="space-y-1.5">
            <h3 className="font-display text-lg font-semibold text-ink group-hover:text-navy">
              {template.name}
            </h3>
            <p className="text-sm text-ink-muted leading-snug">{template.bestFor}</p>
            <p className="text-xs text-ink-muted pt-1">
              {template.fontFamily} • {template.isATS ? 'Single-column' : 'Two-column / Banner'} • {template.density}
            </p>
          </div>

          <div className="pt-3 border-t border-ink/15 flex items-center justify-between text-sm font-semibold text-navy">
            <span>Use this template</span>
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </div>
        </div>
      </Card>
    </Link>
  );
}
