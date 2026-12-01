import React, { useState } from 'react';
import { Mail, CheckCircle2 } from 'lucide-react';
import { Navbar } from '../components/navbar';
import { Footer } from '../components/footer';
import { SectionHeader } from '../components/ui/section-header';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';

const INPUT_CLASS =
  'w-full min-h-[44px] px-3.5 py-2 rounded-[10px] border-[1.5px] border-ink bg-white text-sm text-ink focus:outline-none focus:ring-2 focus:ring-navy';

export default function ContactUsPage() {
  const [sent, setSent] = useState(false);

  return (
    <div className="min-h-screen bg-paper text-ink flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-[760px] w-full mx-auto px-4 sm:px-6 pt-28 sm:pt-32 pb-16 space-y-8">
        <SectionHeader
          sticker="CONTACT"
          title="Get in touch"
          subtitle="Questions, bug reports, or template feedback — we read every note."
        />

        <div className="grid md:grid-cols-12 gap-6 items-start">
          <Card shadow="sm" className="md:col-span-7 p-6">
            {sent ? (
              <div className="py-8 text-center space-y-3">
                <CheckCircle2 className="w-10 h-10 text-good mx-auto" />
                <h2 className="font-display text-lg font-bold text-ink">Message received</h2>
                <p className="text-sm text-ink-muted">Thanks for reaching out. We will reply shortly.</p>
                <Button variant="secondary" size="sm" onClick={() => setSent(false)}>
                  Send another
                </Button>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setSent(true);
                }}
                className="space-y-4"
              >
                <div>
                  <label htmlFor="contact-name" className="block text-xs font-bold text-ink mb-1">
                    Name
                  </label>
                  <input id="contact-name" type="text" required placeholder="Your name" className={INPUT_CLASS} />
                </div>
                <div>
                  <label htmlFor="contact-email" className="block text-xs font-bold text-ink mb-1">
                    Email
                  </label>
                  <input id="contact-email" type="email" required placeholder="you@example.com" className={INPUT_CLASS} />
                </div>
                <div>
                  <label htmlFor="contact-msg" className="block text-xs font-bold text-ink mb-1">
                    Message
                  </label>
                  <textarea
                    id="contact-msg"
                    rows={4}
                    required
                    placeholder="How can we help?"
                    className="w-full p-3.5 rounded-[10px] border-[1.5px] border-ink bg-white text-sm text-ink focus:outline-none focus:ring-2 focus:ring-navy"
                  />
                </div>
                <Button type="submit" variant="primary" className="w-full">
                  Send message
                </Button>
              </form>
            )}
          </Card>

          <Card shadow="sm" className="md:col-span-5 p-6 space-y-3">
            <div className="w-10 h-10 rounded-[10px] border-2 border-ink bg-tag flex items-center justify-center">
              <Mail className="w-5 h-5 text-ink" />
            </div>
            <h2 className="font-display text-base font-bold text-ink">Direct Support</h2>
            <p className="text-xs text-ink-muted leading-relaxed">
              Reach us at support@resumemaker.app for account, privacy, or accessibility inquiries.
            </p>
          </Card>
        </div>
      </main>

      <Footer />
    </div>
  );
}
