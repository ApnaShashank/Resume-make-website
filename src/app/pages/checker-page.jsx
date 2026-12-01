import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload, FileText, ArrowRight, Loader2, Sparkles } from 'lucide-react';
import { Navbar } from '../components/navbar';
import { Footer } from '../components/footer';
import { AtsScorePanel } from '../components/ats-score-panel';
import { ParsePreviewModal } from '../components/parse-preview-modal';
import { computeATSScore } from '../utils/ats-score';
import { normalizeResumeData } from '../data/resume-model';
import { apiUrl } from '../utils/api';

function parsePlainTextClient(text) {
  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);
  const email = (text.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/) || [])[0] || '';
  const phone = (text.match(/(?:\+?\d{1,3}[\s-]?)?\(?\d{3,5}\)?[\s.-]?\d{3,5}[\s.-]?\d{4}/) || [])[0] || '';
  const fullName = lines.find((l) => l.length > 2 && l.length < 45 && !/@|http|resume/i.test(l)) || '';

  const skillsMatch = text.match(/(?:skills|technologies|competencies)[:\s]*\n?([\s\S]{3,600}?)(?=\n\s*(?:experience|education|projects|certifications|awards|$))/i);
  const skills = skillsMatch
    ? skillsMatch[1]
        .split(/[,•|\n]+/)
        .map((s) => s.replace(/^[A-Za-z\s&]+:/, '').trim())
        .filter((s) => s.length > 1 && s.length < 35)
        .slice(0, 20)
    : [];

  const summaryMatch = text.match(/(?:professional\s*summary|summary|profile)[:\s]*\n?([\s\S]{20,500}?)(?=\n\s*(?:experience|work\s*experience|education|skills|projects|$))/i);
  const summary = summaryMatch ? summaryMatch[1].replace(/\n+/g, ' ').trim() : '';

  const expMatch = text.match(/(?:work\s*experience|experience|employment)[:\s]*\n?([\s\S]+?)(?=\n\s*(?:education|skills|projects|certifications|awards|$))/i);
  const experience = [];
  if (expMatch) {
    const blocks = expMatch[1].split(/\n{2,}/).filter((b) => b.trim().length > 10);
    for (const block of blocks.slice(0, 5)) {
      const blines = block.split('\n').map((l) => l.trim()).filter(Boolean);
      const header = blines[0] || '';
      const [position, company] = header.split(/\s*[—–|-]\s*/);
      const duration = blines.find((l) => /\d{4}|present/i.test(l)) || '';
      const bullets = blines.filter((l) => l.startsWith('•') || l.startsWith('-')).join('\n');
      experience.push({
        position: position || header,
        company: company || '',
        location: '',
        duration,
        description: bullets || blines.slice(1).join('\n'),
      });
    }
  }

  const eduMatch = text.match(/(?:education|academic)[:\s]*\n?([\s\S]+?)(?=\n\s*(?:experience|skills|projects|certifications|awards|$))/i);
  const education = [];
  if (eduMatch) {
    const elines = eduMatch[1].split('\n').map((l) => l.trim()).filter(Boolean);
    if (elines[0]) {
      education.push({ degree: elines[0], school: elines[1] || '', year: '', gpa: '' });
    }
  }

  return normalizeResumeData({
    targetRole: lines[1] && !/@/.test(lines[1]) ? lines[1] : '',
    personal: { fullName, email, phone, jobTitle: lines[1] || '', summary, website: '', address: '' },
    experience,
    education,
    skills,
  });
}

async function extractTextClientFallback(file) {
  const ext = file.name.split('.').pop()?.toLowerCase();
  if (ext === 'txt') {
    return await file.text();
  }
  if (ext === 'docx') {
    const mammoth = await import('mammoth');
    const arrayBuffer = await file.arrayBuffer();
    const res = await mammoth.extractRawText({ arrayBuffer });
    return res.value || '';
  }
  if (ext === 'pdf') {
    const pdfjsLib = await import('pdfjs-dist');
    const workerUrl = new URL('pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url).toString();
    pdfjsLib.GlobalWorkerOptions.workerSrc = workerUrl;
    const data = new Uint8Array(await file.arrayBuffer());
    const pdf = await pdfjsLib.getDocument({ data }).promise;
    const pages = [];
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      pages.push(content.items.map((item) => item.str).join(' '));
    }
    return pages.join('\n');
  }
  throw new Error('Unsupported file format for browser extraction.');
}

export default function CheckerPage() {
  const navigate = useNavigate();
  const [pastedText, setPastedText] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [parsedData, setParsedData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [showParsePreview, setShowParsePreview] = useState(false);

  const analysis = useMemo(() => {
    if (!parsedData) return null;
    return computeATSScore(parsedData, 'harvard-classic', jobDescription);
  }, [parsedData, jobDescription]);

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsLoading(true);
    setError('');
    try {
      let data = null;
      try {
        const formData = new FormData();
        formData.append('resume', file);
        const res = await fetch(apiUrl('/api/parse-resume'), { method: 'POST', body: formData });
        if (res.ok) {
          const json = await res.json();
          data = normalizeResumeData(json.data);
          if (json.rawText) setPastedText(json.rawText);
        }
      } catch {
        // Fallback to client-side extraction when backend is offline
      }

      if (!data) {
        const rawText = await extractTextClientFallback(file);
        if (!rawText.trim()) {
          throw new Error('Could not extract text from this file.');
        }
        setPastedText(rawText);
        data = parsePlainTextClient(rawText);
      }

      setParsedData(data);
    } catch (err) {
      setError(err.message || 'Failed to parse resume file.');
    } finally {
      setIsLoading(false);
      e.target.value = '';
    }
  };

  const handleCheckPastedText = () => {
    if (!pastedText.trim()) {
      setError('Paste your resume text or upload a PDF/DOCX file first.');
      return;
    }
    setError('');
    setParsedData(parsePlainTextClient(pastedText));
  };

  const handleFixInBuilder = () => {
    navigate('/builder', {
      state: {
        initialData: parsedData,
        templateId: 'harvard-classic',
      },
    });
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-slate-950 text-[#0F172A] dark:text-slate-100 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="max-w-3xl mb-8">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-200/70 dark:bg-slate-800 text-xs font-semibold text-[#1F3864] dark:text-blue-300 mb-3">
            <Sparkles className="w-3.5 h-3.5" /> Free ATS Resume Checker
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0F172A] dark:text-white">
            Check your resume against real ATS rules
          </h1>
          <p className="mt-3 text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            Upload a PDF/DOCX or paste your resume text. We compute your ATS score, surface formatting and content issues, and show you the exact text an ATS reads — no login required.
          </p>
        </div>

        <div className="grid lg:grid-cols-12 gap-6">
          {/* Input Column */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
              <label className="flex flex-col items-center justify-center border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-xl p-6 text-center cursor-pointer hover:border-[#1F3864] hover:bg-slate-50 dark:hover:bg-slate-950 transition-colors">
                {isLoading ? (
                  <Loader2 className="w-8 h-8 text-[#1F3864] animate-spin mb-2" />
                ) : (
                  <Upload className="w-8 h-8 text-[#1F3864] dark:text-blue-400 mb-2" />
                )}
                <span className="text-sm font-semibold text-slate-900 dark:text-white">
                  {isLoading ? 'Parsing resume...' : 'Upload PDF, DOCX, or TXT'}
                </span>
                <span className="text-xs text-slate-500 mt-1">Uploaded files are deleted immediately after parsing</span>
                <input
                  type="file"
                  accept=".pdf,.docx,.doc,.txt"
                  onChange={handleFileUpload}
                  className="sr-only"
                />
              </label>

              <div className="relative flex py-1 items-center">
                <div className="flex-grow border-t border-slate-200 dark:border-slate-800" />
                <span className="shrink mx-3 text-xs font-medium text-slate-400">OR PASTE TEXT</span>
                <div className="flex-grow border-t border-slate-200 dark:border-slate-800" />
              </div>

              <div>
                <label htmlFor="checker-paste" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Resume Text
                </label>
                <textarea
                  id="checker-paste"
                  rows={7}
                  value={pastedText}
                  onChange={(e) => setPastedText(e.target.value)}
                  placeholder="Paste your resume text here..."
                  className="w-full p-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#1F3864]"
                />
              </div>

              <div>
                <label htmlFor="checker-jd" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Optional: Target Job Description
                </label>
                <textarea
                  id="checker-jd"
                  rows={4}
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  placeholder="Paste the job description to get a targeted JD keyword match score..."
                  className="w-full p-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#1F3864]"
                />
              </div>

              {error && <p className="text-xs text-red-600 font-medium">{error}</p>}

              <button
                type="button"
                onClick={handleCheckPastedText}
                className="w-full min-h-[44px] rounded-xl bg-[#1F3864] hover:bg-[#16294a] text-white text-sm font-semibold"
              >
                Check ATS Score
              </button>
            </div>
          </div>

          {/* Results Column */}
          <div className="lg:col-span-7">
            {analysis ? (
              <div className="space-y-4">
                <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-sm font-bold text-slate-900 dark:text-white">Ready to fix these issues?</h2>
                    <p className="text-xs text-slate-500">
                      Open this resume in our builder with an ATS-Safe template applied.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleFixInBuilder}
                    className="min-h-[44px] px-4 rounded-xl bg-[#1F3864] hover:bg-[#16294a] text-white text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    Fix in Builder <ArrowRight className="w-4 h-4" />
                  </button>
                </div>

                <AtsScorePanel
                  analysis={analysis}
                  jobDescription={jobDescription}
                  onChangeJD={setJobDescription}
                  onOpenParsePreview={() => setShowParsePreview(true)}
                  existingSkills={parsedData.skills}
                />
              </div>
            ) : (
              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-10 text-center flex flex-col items-center justify-center min-h-[360px]">
                <FileText className="w-12 h-12 text-slate-300 dark:text-slate-700 mb-3" />
                <h2 className="text-base font-bold text-slate-900 dark:text-white">Your ATS report will appear here</h2>
                <p className="text-xs text-slate-500 max-w-sm mt-1 leading-relaxed">
                  Upload a PDF/DOCX or paste your resume text on the left to inspect your computed score, missing keywords, and Parse Preview.
                </p>
              </div>
            )}
          </div>
        </div>
      </main>

      <ParsePreviewModal
        isOpen={showParsePreview}
        onClose={() => setShowParsePreview(false)}
        data={parsedData}
        templateId="harvard-classic"
      />

      <Footer />
    </div>
  );
}
