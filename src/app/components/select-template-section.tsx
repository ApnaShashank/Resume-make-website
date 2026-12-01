import React from 'react';
import { ArrowRight } from 'lucide-react';
import { TEMPLATES } from '../data/templates';
import { SectionHeader } from './ui/section-header';
import { TemplateCard } from './ui/template-card';
import { Button } from './ui/button';

export function SelectTemplateSection() {
  const previewTemplates = TEMPLATES.slice(0, 6);

  return (
    <section className="py-20 bg-white border-y-2 border-ink">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionHeader
            sticker="TEMPLATES"
            title="Built for parsers first, recruiters second"
            subtitle="All 6 ATS-Safe templates share one clean single-column structure; 2 Visual templates are clearly marked for direct email sharing."
          />
          <Button to="/templates" variant="secondary" size="md">
            View all templates <ArrowRight className="w-4 h-4" />
          </Button>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {previewTemplates.map((tpl) => (
            <TemplateCard key={tpl.id} template={tpl} />
          ))}
        </div>
      </div>
    </section>
  );
}
