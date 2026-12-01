import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  FileCheck2,
  FileText,
  LayoutList,
  Search,
  Sparkles,
  Upload,
  Download,
  ChevronDown,
  ShieldCheck,
} from 'lucide-react';
import { Navbar } from '../components/navbar';
import { Footer } from '../components/footer';
import { AtsScoreRing } from '../components/ats-score-ring';
import { ResumeRenderer } from '../components/resume-renderer';
import { SAMPLE_RESUME } from '../data/resume-model';
import { TEMPLATES } from '../data/templates';
import { computeATSScore } from '../utils/ats-score';

const TYPING_BULLETS = [
  '• Built 8 reusable React and TypeScript dashboard views for 12,000+ monthly active merchants',
  '• Optimized PostgreSQL queries and added Redis caching, reducing API latency by 35%',
  '• Automated CI/CD test checks with GitHub Actions, cutting release regressions by 40%',
];

const REJECTION_RULES = [
  {
    title: '1. Multi-column layouts & sidebars',
    body: 'Many ATS parsers read left-to-right across the full page and scramble two-column text into unreadable lines. All our ATS-Safe templates use a strict single-column layout.',
  },
  {
    title: '2. Icons, skill bars & graphics',
    body: 'Star ratings, progress bars, and icons are invisible to text parsers or parse as garbled symbols. Use plain text and standard round bullets (•).',
  },
  {
    title: '3. Non-standard section headings',
    body: 'Creative labels like "My Journey" or "About Me" confuse automated section classifiers. Stick to standard headings: Professional Summary, Work Experience, Education, Skills.',
  },
  {
    title: '4. Contact info in headers or footers',
    body: 'Some ATS parsers skip page header/footer regions entirely. Always place your name, email, phone, and city inside the main body at the top of page 1.',
  },
  {
    title: '5. Image-based PDFs (screenshots)',
    body: 'A rasterized PDF or PNG has zero selectable text. Always export a real text-based PDF or DOCX with clean reading order.',
  },
];

const FAQS = [
  {
    q: 'Is PDF or DOCX better for ATS?',
    a: 'Both work well when generated as real text documents in a single column. Most modern ATS platforms parse text-based PDFs cleanly, while some older enterprise portals prefer DOCX. Resume Maker exports both formats from the same ATS-safe structure.',
  },
  {
    q: 'What is a good ATS score?',
    a: 'Aim for 75+ (Good) or 90+ (Excellent) on our computed checklist, and paste the target job description to check keyword coverage. Remember that an ATS score measures formatting and keyword alignment — the recruiter and hiring manager make the final decision.',
  },
  {
    q: 'Why do ATS templates use a single column?',
    a: 'Automated parsers extract text top-to-bottom, left-to-right. Two-column layouts and sidebars can cause skills or dates to interleave with unrelated job descriptions. Single-column layouts preserve exact reading order.',
  },
  {
    q: 'Are my uploaded resumes stored?',
    a: 'No. Your builder drafts live in your browser’s local storage, and files uploaded to the parser are deleted immediately after text extraction.',
  },
];

export default function LandingPage() {
  const [typedChars, setTypedChars] = useState(40);
  const [openFaq, setOpenFaq] = useState(0);

  const fullSecondBullet = TYPING_BULLETS[1];

  useEffect(() => {
    const interval = setInterval(() => {
      setTypedChars((prev) => {
        if (prev >= fullSecondBullet.length) {
          return 18;
        }
        return prev + 3;
      });
    }, 120);
    return () => clearInterval(interval);
  }, [fullSecondBullet.length]);

  const liveSample = useMemo(() => {
    const animatedBullet = fullSecondBullet.slice(0, typedChars);
    return {
      ...SAMPLE_RESUME,
      experience: [
        {
          ...SAMPLE_RESUME.experience[0],
          description: `${TYPING_BULLETS[0]}\n${animatedBullet}\n${TYPING_BULLETS[2]}`,
        },
        SAMPLE_RESUME.experience[1],
      ],
    };
  }, [typedChars, fullSecondBullet]);

  const liveAnalysis = useMemo(
    () => computeATSScore(liveSample, 'harvard-classic', ''),
    [liveSample]
  );

  const faqSchema = useMemo(
    () => ({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: FAQS.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
    }),
    []
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-slate-950 text-[#0F172A] dark:text-slate-100 flex flex-col">
      <Navbar />

      <main className="flex-1">
        {/* HERO */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-16 lg:pt-20 lg:pb-24">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-semibold text-[#1F3864] dark:text-blue-300">
                <ShieldCheck className="w-4 h-4" />
                ATS-First Resume Builder & Checker
              </div>

              <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-[#0F172A] dark:text-white leading-[1.1]">
                Resumes that get past the robot, then impress the human.
              </h1>

              <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
                Most large companies use an Applicant Tracking System to screen applications before a recruiter ever reads them. Build with single-column ATS-safe templates, real computed scoring, and text-based PDF &amp; DOCX exports.
              </p>

              <div className="flex flex-wrap gap-3 pt-1">
                <Link
                  to="/builder"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[48px] rounded-xl bg-[#1F3864] hover:bg-[#16294a] text-white text-sm font-semibold transition-colors"
                >
                  Build my resume <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/checker"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[48px] rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:border-[#1F3864] text-[#0F172A] dark:text-white text-sm font-semibold transition-colors"
                >
                  Check my resume
                </Link>
              </div>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-xs text-slate-500 dark:text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Real text PDF &amp; DOCX
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Live JD keyword match
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Free &amp; no login wall
                </span>
              </div>
            </div>

            {/* Live Hero Preview + Computed ATS Score Ring */}
            <div className="lg:col-span-6">
              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-lg p-5 space-y-4">
                <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-3">
                    <AtsScoreRing score={liveAnalysis.score} band={liveAnalysis.band} size={68} strokeWidth={6} />
                    <div>
                      <div className="text-xs font-bold uppercase tracking-wide text-slate-500">
                        Live Computed ATS Score
                      </div>
                      <div className="text-sm font-bold text-[#0F172A] dark:text-white">
                        {liveAnalysis.band.label} ({liveAnalysis.score}/100)
                      </div>
                      <div className="text-[11px] text-slate-500">Updates on every keystroke</div>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-semibold">
                    Harvard Classic
                  </span>
                </div>

                {/* Live Mini Resume Document */}
                <div className="bg-white text-[#0F172A] rounded-xl border border-slate-200 p-4 text-xs leading-relaxed space-y-2.5 font-serif">
                  <div className="text-center border-b border-slate-200 pb-2">
                    <div className="text-base font-bold text-[#1F3864]">{liveSample.personal.fullName}</div>
                    <div className="text-[11px] text-slate-600">
                      {liveSample.personal.email} | {liveSample.personal.phone} | {liveSample.personal.address}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#1F3864] border-b border-[#1F3864] pb-0.5 mb-1">
                      Work Experience
                    </div>
                    <div className="flex justify-between font-bold text-[11px]">
                      <span>{liveSample.experience[0].position} — {liveSample.experience[0].company}</span>
                      <span className="font-normal text-slate-600">{liveSample.experience[0].duration}</span>
                    </div>
                    <div className="mt-1 space-y-0.5 text-[11px] text-slate-800">
                      <div>{TYPING_BULLETS[0]}</div>
                      <div className="bg-blue-50/70 px-1 rounded">
                        {fullSecondBullet.slice(0, typedChars)}
                        <span className="inline-block w-0.5 h-3 bg-[#1F3864] align-middle ml-0.5 animate-pulse" />
                      </div>
                      <div>{TYPING_BULLETS[2]}</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section className="bg-white dark:bg-slate-900 border-y border-slate-200 dark:border-slate-800 py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl mb-10">
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">How it works</h2>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                Three straightforward steps from blank page or old PDF to an ATS-ready application.
              </p>
            </div>
            <div className="grid md:grid-cols-3 gap-6">
              {[
                {
                  step: '01',
                  icon: FileText,
                  title: 'Fill in or import',
                  desc: 'Start with sample data, a blank form, or upload an existing PDF/DOCX to prefill your details.',
                },
                {
                  step: '02',
                  icon: FileCheck2,
                  title: 'Check your ATS score',
                  desc: 'See your computed score out of 100, paste a job description to spot missing keywords, and inspect the Parse Preview.',
                },
                {
                  step: '03',
                  icon: Download,
                  title: 'Download PDF or DOCX',
                  desc: 'Export a clean, selectable-text PDF or styled Word document in exact single-column reading order.',
                },
              ].map((item) => (
                <div
                  key={item.step}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-950 p-6 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <div className="w-10 h-10 rounded-xl bg-[#1F3864] text-white flex items-center justify-center">
                      <item.icon className="w-5 h-5" />
                    </div>
                    <span className="text-xs font-bold text-slate-400">{item.step}</span>
                  </div>
                  <h3 className="text-base font-bold">{item.title}</h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* TEMPLATE GALLERY PREVIEW */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Templates built for parsers &amp; recruiters</h2>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                6 single-column ATS-Safe templates plus 2 clearly marked Visual templates for direct email sharing.
              </p>
            </div>
            <Link
              to="/templates"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1F3864] dark:text-blue-400 hover:underline"
            >
              View all 8 templates <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {TEMPLATES.slice(0, 4).map((tpl) => (
              <Link
                key={tpl.id}
                to={`/builder?template=${tpl.id}`}
                className="group bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden hover:border-[#1F3864] transition-all"
              >
                <div className="bg-slate-100 dark:bg-slate-950 p-3 border-b border-slate-200 dark:border-slate-800 flex justify-center overflow-hidden h-[220px]">
                  <div
                    className="pointer-events-none select-none shadow-sm origin-top"
                    style={{ transform: 'scale(0.24)', width: '210mm', height: '297mm' }}
                  >
                    <ResumeRenderer data={SAMPLE_RESUME} templateId={tpl.id} />
                  </div>
                </div>
                <div className="p-4">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-bold text-sm">{tpl.name}</h3>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                      {tpl.badge}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">{tpl.bestFor}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* WHY RESUMES GET REJECTED */}
        <section className="bg-white dark:bg-slate-900 border-y border-slate-200 dark:border-slate-800 py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl mb-10">
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Why resumes get rejected by ATS</h2>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                Applicant tracking systems like Workday, Taleo, iCIMS, Greenhouse, and Lever rely on predictable document structure.
              </p>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
              {REJECTION_RULES.map((rule) => (
                <div
                  key={rule.title}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-950 p-5 space-y-2"
                >
                  <h3 className="text-sm font-bold text-[#1F3864] dark:text-blue-400">{rule.title}</h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{rule.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FEATURES */}
        <section id="features" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="max-w-2xl mb-10">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Built for clarity, not clutter</h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { icon: LayoutList, title: 'Computed ATS Score', desc: '100-point transparent rubric across Format, Content Quality, Skills, and JD Match.' },
              { icon: Search, title: 'JD Keyword Match', desc: 'Paste any job description to extract key terms, acronym pairs, and missing skills.' },
              { icon: Sparkles, title: 'AI Writing Help', desc: 'Per-section AI suggestions for summaries and bullet points that you review before accepting.' },
              { icon: Upload, title: 'Resume Upload & Improve', desc: 'Import your current PDF or DOCX to check its ATS score and fix issues in the builder.' },
              { icon: Download, title: 'PDF + DOCX Export', desc: 'Client-side text-based PDF and styled Word documents that match your chosen template.' },
              { icon: FileCheck2, title: 'Parse Preview', desc: 'Inspect the exact plain-text reading order an ATS extracts before you submit.' },
            ].map((feat) => (
              <div key={feat.title} className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-2.5">
                <feat.icon className="w-5 h-5 text-[#1F3864] dark:text-blue-400" />
                <h3 className="text-base font-bold">{feat.title}</h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{feat.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* FAQ */}
        <section className="bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 py-16">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight mb-8">Frequently asked questions</h2>
            <div className="space-y-3">
              {FAQS.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div
                    key={item.q}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-950 overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                      aria-expanded={isOpen}
                      className="w-full flex items-center justify-between px-5 py-4 text-left text-sm font-bold min-h-[52px]"
                    >
                      <span>{item.q}</span>
                      <ChevronDown className={`w-4 h-4 shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                    </button>
                    {isOpen && (
                      <div className="px-5 pb-4 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                        {item.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
        </section>
      </main>

      <Footer />
    </div>
  );
}
