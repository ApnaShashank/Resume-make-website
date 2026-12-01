import React, { useState } from 'react';
import { X, Copy, Check, FileText } from 'lucide-react';
import { serializeResumeToText } from '../utils/resume-serializer';
import { Button } from './ui/button';

export function ParsePreviewModal({ isOpen, onClose, data, templateId, styleOverrides }) {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const plainText = serializeResumeToText(data, templateId, styleOverrides);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(plainText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="parse-preview-title"
    >
      <div className="bg-white border-2 border-ink rounded-[16px] shadow-[6px_6px_0_#101828] max-w-2xl w-full max-h-[85vh] flex flex-col overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b-2 border-ink">
          <div className="flex items-center gap-2.5">
            <FileText className="w-5 h-5 text-navy" />
            <div>
              <h2 id="parse-preview-title" className="font-display text-base font-bold text-ink">
                What the ATS sees (Parse Preview)
              </h2>
              <p className="text-xs text-ink-muted">
                Exact single-column reading order used by our PDF and DOCX exporters.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button size="sm" variant="secondary" onClick={handleCopy}>
              {copied ? <Check className="w-3.5 h-3.5 text-good" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied' : 'Copy text'}
            </Button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close parse preview"
              className="min-h-[38px] min-w-[38px] rounded-[10px] border-2 border-ink bg-paper flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
        <div className="p-5 overflow-y-auto bg-paper">
          <pre className="whitespace-pre-wrap font-mono text-xs leading-relaxed text-ink bg-white p-4 rounded-[12px] border-2 border-ink">
            {plainText || 'No content yet. Fill out your resume to preview the parsed text.'}
          </pre>
        </div>
      </div>
    </div>
  );
}
