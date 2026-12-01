import React from 'react';
import { motion } from 'framer-motion';
import { FileEdit, Gauge, Download } from 'lucide-react';
import { Card } from './ui/card';
import { SectionHeader } from './ui/section-header';

const STEPS = [
  {
    num: '01',
    icon: FileEdit,
    title: 'Fill your details',
    desc: 'Start with sample data, a blank form, or upload an existing PDF/DOCX to prefill your sections.',
  },
  {
    num: '02',
    icon: Gauge,
    title: 'Fix your score',
    desc: 'Check your computed ATS score out of 100, paste a job description to spot missing keywords, and verify Parse Preview.',
  },
  {
    num: '03',
    icon: Download,
    title: 'Download & apply',
    desc: 'Export a selectable-text PDF or styled DOCX in single-column reading order ready for job portals.',
  },
];

export function HowItWorksSection() {
  return (
    <section className="py-20 bg-paper">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <SectionHeader
          sticker="3 SIMPLE STEPS"
          title="From draft to ATS-ready in minutes"
          subtitle="No convoluted menus or hidden formatting traps."
        />

        <div className="grid md:grid-cols-3 gap-6">
          {STEPS.map((step, idx) => (
            <motion.div
              key={step.num}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.25, delay: idx * 0.06 }}
            >
              <Card shadow="sm" hoverLift className="p-6 h-full flex flex-col justify-between gap-5">
                <div className="flex items-center justify-between">
                  <div className="w-11 h-11 rounded-[12px] bg-navy text-white border-2 border-ink flex items-center justify-center">
                    <step.icon className="w-5 h-5" />
                  </div>
                  <span className="font-display text-2xl font-extrabold text-ink/25">{step.num}</span>
                </div>
                <div className="space-y-2">
                  <h3 className="font-display text-xl font-bold text-ink">{step.title}</h3>
                  <p className="text-sm text-ink-muted leading-relaxed">{step.desc}</p>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
