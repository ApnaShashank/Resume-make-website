import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload, FileText, ArrowRight, Loader2 } from 'lucide-react';
import { Navbar } from '../components/navbar';
import { Footer } from '../components/footer';
import { SectionHeader } from '../components/ui/section-header';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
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

  const skillsMatch = text.match(
    /(?:skills|technologies|competencies)[:\s]*\n?([\s\S]{3,600}?)(?=\n\s*(?:experience|education|projects|certifications|awards|$))/i
  );
  const skills = skillsMatch
    ? skillsMatch[1]
        .split(/[,•|\n]+/)
        .map((s) => s.replace(/^[A-Za-z\s&]+:/, '').trim())
        .filter((s) => s.length > 1 && s.length < 35)
        .slice(0, 20)
    : [];

  const summaryMatch = text.match(
    /(?:professional\s*summary|summary|profile)[:\s]*\n?([\s\S]{20,500}?)(?=\n\s*(?:experience|work\s*experience|education|skills|projects|$))/i
  );
  const summary = summaryMatch ? summaryMatch[1].replace(/\n+/g, ' ').trim() : '';

  const expMatch = text.match(
    /(?:work\s*experience|experience|employment)[:\s]*\n?([\s\S]+?)(?=\n\s*(?:education|skills|projects|certifications|awards|$))/i
  );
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

  const eduMatch = text.match(
    /(?:education|academic)[:\s]*\n?([\s\S]+?)(?=\n\s*(?:experience|skills|projects|certifications|awards|$))/i
  );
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
  if (ext === 'txt') return await file.text();
  if (ext === 'docx') {
    const mammoth = await import('mammoth');
    const arrayBuffer = await file.arrayBuffer();
    const res = await mammoth.extractRawText({ arrayBuffer });
    return res.value || '';
  }
  if (ext === 'pdf') {
    const pdfjsLib = await import('pdfjs-dist');
    pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
      'pdfjs-dist/build/pdf.worker.min.mjs',
      import.meta.url
    ).toString();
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
  throw new Error('Unsupported file format.');
}

export default function CheckerPage() {
  const navigate = useNavigate();
  const [inputMode, setInputMode] = useState('upload'); // 'upload' | 'paste'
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

  const processFile = async (file) => {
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
        // Fallback to browser extraction
      }

      if (!data) {
        const rawText = await extractTextClientFallback(file);
        if (!rawText.trim()) throw new Error('Could not extract text from this file.');
        setPastedText(rawText);
        data = parsePlainTextClient(rawText);
      }
      setParsedData(data);
    } catch (err) {
      setError(err.message || 'Failed to parse resume file.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCheckPastedText = () => {
    if (!pastedText.trim()) {
      setError('Paste your resume text first.');
      return;
    }
    setError('');
    setParsedData(parsePlainTextClient(pastedText));
  };

  return (
    <div className="min-h-screen bg-paper text-ink flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-[1200px] w-full mx-auto px-4 sm:px-6 lg:px-8 pt-28 sm:pt-32 pb-16 space-y-10">
        <SectionHeader
          sticker="FREE CHECKER"
          title="Check your resume the way the ATS sees it"
          subtitle="Upload a PDF/DOCX or paste resume text for a computed ATS score, issue list, and Parse Preview — no login required."
        />

        <div className="grid lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 space-y-4">
            <Card shadow="sm" className="p-5 space-y-4">
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setInputMode('upload')}
                  className={`min-h-[40px] rounded-[10px] border-2 border-ink text-xs font-bold cursor-pointer ${
                    inputMode === 'upload' ? 'bg-navy text-white' : 'bg-paper text-ink'
                  }`}
                >
                  Upload File
                </button>
                <button
                  type="button"
                  onClick={() => setInputMode('paste')}
                  className={`min-h-[40px] rounded-[10px] border-2 border-ink text-xs font-bold cursor-pointer ${
                    inputMode === 'paste' ? 'bg-navy text-white' : 'bg-paper text-ink'
                  }`}
                >
                  or Paste Text
                </button>
              </div>

              {inputMode === 'upload' ? (
                <label
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    const f = e.dataTransfer.files?.[0];
                    if (f) processFile(f);
                  }}
                  className="flex flex-col items-center justify-center border-2 border-dashed border-ink rounded-[14px] bg-paper p-8 text-center cursor-pointer hover:bg-tag/20 transition-colors"
                >
                  {isLoading ? (
                    <Loader2 className="w-8 h-8 text-navy animate-spin mb-2" />
                  ) : (
                    <Upload className="w-8 h-8 text-navy mb-2" />
                  )}
                  <span className="font-display text-sm font-bold text-ink">
                    {isLoading ? 'Parsing resume...' : 'Drag & drop PDF, DOCX, or TXT'}
                  </span>
                  <span className="text-xs text-ink-muted mt-1">
                    Or click to browse • Deleted immediately after parsing
                  </span>
                  <input
                    type="file"
                    accept=".pdf,.docx,.doc,.txt"
                    onChange={(e) => {
                      processFile(e.target.files?.[0]);
                      e.target.value = '';
                    }}
                    className="sr-only"
                  />
                </label>
              ) : (
                <div className="space-y-3">
                  <textarea
                    rows={8}
                    value={pastedText}
                    onChange={(e) => setPastedText(e.target.value)}
                    placeholder="Paste your resume text here..."
                    className="w-full p-3 rounded-[10px] border-[1.5px] border-ink bg-paper text-xs text-ink focus:outline-none focus:ring-2 focus:ring-navy"
                  />
                  <Button variant="primary" className="w-full" onClick={handleCheckPastedText}>
                    Check ATS Score
                  </Button>
                </div>
              )}

              <div>
                <label htmlFor="checker-jd" className="block text-xs font-bold text-ink mb-1">
                  Optional: Paste Job Description
                </label>
                <textarea
                  id="checker-jd"
                  rows={4}
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  placeholder="Paste the job description to match keywords..."
                  className="w-full p-3 rounded-[10px] border-[1.5px] border-ink bg-paper text-xs text-ink focus:outline-none focus:ring-2 focus:ring-navy"
                />
              </div>

              {error && <p className="text-xs font-bold text-danger">{error}</p>}
            </Card>
          </div>

          <div className="lg:col-span-7">
            {analysis ? (
              <div className="space-y-4">
                <Card shadow="sm" className="p-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-display text-base font-bold text-ink">
                      Fix everything in the Builder
                    </h2>
                    <p className="text-xs text-ink-muted">
                      Loads your parsed resume into Harvard Classic (ATS-Safe) ready to edit.
                    </p>
                  </div>
                  <Button
                    variant="primary"
                    onClick={() =>
                      navigate('/builder', {
                        state: { initialData: parsedData, templateId: 'harvard-classic' },
                      })
                    }
                  >
                    Fix everything in the Builder <ArrowRight className="w-4 h-4" />
                  </Button>
                </Card>

                <AtsScorePanel
                  analysis={analysis}
                  jobDescription={jobDescription}
                  onChangeJD={setJobDescription}
                  onOpenParsePreview={() => setShowParsePreview(true)}
                  existingSkills={parsedData.skills}
                />
              </div>
            ) : (
              <Card shadow="sm" className="p-10 text-center flex flex-col items-center justify-center min-h-[360px]">
                <FileText className="w-12 h-12 text-ink/30 mb-3" />
                <h2 className="font-display text-lg font-bold text-ink">Your ATS report will appear here</h2>
                <p className="text-sm text-ink-muted max-w-sm mt-1 leading-relaxed">
                  Upload a PDF/DOCX or paste resume text on the left to inspect your computed score, issues, and Parse Preview.
                </p>
              </Card>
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
