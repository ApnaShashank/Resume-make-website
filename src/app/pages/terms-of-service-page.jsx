import React from 'react';
import { Navbar } from '../components/navbar';
import { Footer } from '../components/footer';
import { SectionHeader } from '../components/ui/section-header';
import { Card } from '../components/ui/card';

export default function TermsOfServicePage() {
  return (
    <div className="min-h-screen bg-paper text-ink flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-[760px] w-full mx-auto px-4 sm:px-6 pt-28 sm:pt-32 pb-16 space-y-8">
        <SectionHeader
          sticker="LEGAL"
          title="Terms of Service"
          subtitle="Clear terms for using Resume Maker."
        />

        <Card shadow="sm" className="p-6 sm:p-8 space-y-6 text-sm text-ink-muted leading-relaxed">
          <section className="space-y-2">
            <h2 className="font-display text-base font-bold text-ink">1. Use of the service</h2>
            <p>
              Resume Maker provides resume formatting templates, client-side PDF/DOCX exports, and an automated ATS rule checker for personal job-search use.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-base font-bold text-ink">2. No guarantee of employment</h2>
            <p>
              Our ATS score checks formatting and keyword rules commonly used by applicant tracking systems. No automated checker can guarantee interview selection — employers and recruiters make hiring decisions.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-base font-bold text-ink">3. Your content</h2>
            <p>
              You retain full ownership of all resume text and career data you enter or export.
            </p>
          </section>
        </Card>
      </main>

      <Footer />
    </div>
  );
}
