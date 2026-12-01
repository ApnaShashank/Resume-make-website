import React from 'react';
import { Navbar } from '../components/navbar';
import { Footer } from '../components/footer';
import { SectionHeader } from '../components/ui/section-header';
import { Card } from '../components/ui/card';

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-paper text-ink flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-[760px] w-full mx-auto px-4 sm:px-6 pt-28 sm:pt-32 pb-16 space-y-8">
        <SectionHeader
          sticker="LEGAL"
          title="Privacy Policy"
          subtitle="How your resume drafts and uploaded files are handled."
        />

        <Card shadow="sm" className="p-6 sm:p-8 space-y-6 text-sm text-ink-muted leading-relaxed">
          <section className="space-y-2">
            <h2 className="font-display text-base font-bold text-ink">1. Browser-local drafts</h2>
            <p>
              Your resume edits, template selections, and ATS score checks are stored locally in your browser via localStorage.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-base font-bold text-ink">2. Uploaded resume files</h2>
            <p>
              When you upload a PDF or DOCX for parsing, the file is processed to extract text and deleted immediately afterward (with a maximum 1-hour automated cleanup fallback). We do not log resume contents.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-base font-bold text-ink">3. Client-side exports</h2>
            <p>
              PDF and DOCX downloads are generated directly in your browser without sending your final document to an external export server.
            </p>
          </section>
        </Card>
      </main>

      <Footer />
    </div>
  );
}
