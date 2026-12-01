import React, { useState } from 'react';
import { X, Copy, Check, FileText } from 'lucide-react';
import { serializeResumeToText } from '../utils/resume-serializer';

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
      // ignore clipboard failure
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="parse-preview-title"
    >
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl max-w-2xl w-full max-h-[85vh] flex flex-col overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <FileText className="w-5 h-5 text-[#1F3864] dark:text-blue-400" />
            <div>
              <h2 id="parse-preview-title" className="text-base font-bold text-slate-900 dark:text-white">
                What the ATS sees (Parse Preview)
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Exact single-column reading order used by our PDF and DOCX exporters.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 min-h-[36px]"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied' : 'Copy text'}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close parse preview"
              className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 min-h-[36px] min-w-[36px] flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
        <div className="p-5 overflow-y-auto bg-slate-50 dark:bg-slate-950">
          <pre className="whitespace-pre-wrap font-mono text-xs leading-relaxed text-slate-800 dark:text-slate-200 bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
            {plainText || 'No content yet. Start filling out your resume to preview the parsed text.'}
          </pre>
        </div>
      </div>
    </div>
  );
}
