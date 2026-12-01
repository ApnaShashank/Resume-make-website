import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Download, Eye, Check } from 'lucide-react';
import { BrandLogo } from './navbar';
import { Button } from './ui/button';
import { StickerBadge } from './ui/card';

export function BuilderNavbar({
  resumeName,
  onRename,
  templateConfig,
  analysis,
  onOpenPreview,
  onOpenFinish,
  onOpenScore,
}) {
  const [editing, setEditing] = useState(false);
  const [tempName, setTempName] = useState(resumeName);

  const commitName = () => {
    setEditing(false);
    const cleaned = tempName.trim();
    if (cleaned && onRename) {
      onRename(cleaned);
    }
  };

  const score = analysis?.score ?? 0;
  const scoreBg =
    score >= 75 ? 'bg-good text-white' : score >= 50 ? 'bg-tag text-ink' : 'bg-danger text-white';

  return (
    <header className="sticky top-0 z-40 bg-white border-b-2 border-ink">
      <div className="max-w-[1440px] mx-auto px-3 sm:px-5 h-16 flex items-center justify-between gap-3">
        {/* Left: Back + Editable Resume Name + Autosave */}
        <div className="flex items-center gap-2.5 min-w-0">
          <Link
            to="/dashboard"
            aria-label="Back to dashboard"
            className="min-h-[40px] min-w-[40px] rounded-[10px] border-2 border-ink bg-paper flex items-center justify-center hover:bg-tag transition-colors shrink-0"
          >
            <ArrowLeft className="w-4 h-4 text-ink" />
          </Link>

          <Link to="/" className="hidden sm:flex items-center shrink-0">
            <BrandLogo />
          </Link>

          <div className="min-w-0">
            {editing ? (
              <div className="flex items-center gap-1">
                <input
                  type="text"
                  value={tempName}
                  onChange={(e) => setTempName(e.target.value)}
                  onBlur={commitName}
                  onKeyDown={(e) => e.key === 'Enter' && commitName()}
                  autoFocus
                  className="px-2 py-1 text-sm font-bold border-2 border-ink rounded-[8px] bg-white w-40 sm:w-52"
                />
                <button
                  type="button"
                  onClick={commitName}
                  aria-label="Save resume name"
                  className="p-1 text-good"
                >
                  <Check className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setTempName(resumeName);
                  setEditing(true);
                }}
                title="Click to rename resume"
                className="font-display font-bold text-sm sm:text-base text-ink truncate max-w-[150px] sm:max-w-[240px] text-left hover:underline"
              >
                {resumeName || 'Untitled Resume'}
              </button>
            )}
            <p className="text-[11px] text-ink-muted leading-none mt-0.5 hidden sm:block">
              Saved • just now
            </p>
          </div>
        </div>

        {/* Centre: Template Name + ATS-Safe/Visual Sticker */}
        <div className="hidden lg:flex items-center gap-2.5">
          <span className="text-sm font-semibold text-ink">{templateConfig?.name}</span>
          <StickerBadge tone={templateConfig?.isATS ? 'good' : 'tag'} rotate="-rotate-2">
            {templateConfig?.isATS ? 'ATS-SAFE' : 'VISUAL'}
          </StickerBadge>
        </div>

        {/* Right: Score Pill + Mobile Preview + Download */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenScore}
            className={`min-h-[38px] px-3 rounded-full border-2 border-ink shadow-[2px_2px_0_#101828] text-xs font-bold flex items-center gap-1.5 cursor-pointer ${scoreBg}`}
          >
            <span>ATS</span>
            <span>{score}</span>
          </button>

          {onOpenPreview && (
            <button
              type="button"
              onClick={onOpenPreview}
              aria-label="Preview resume"
              className="lg:hidden min-h-[40px] px-3 rounded-[10px] border-2 border-ink bg-white text-xs font-semibold flex items-center gap-1.5"
            >
              <Eye className="w-4 h-4" />
              <span className="hidden sm:inline">Preview</span>
            </button>
          )}

          <Button onClick={onOpenFinish} variant="primary" size="sm">
            <Download className="w-4 h-4" />
            <span className="hidden sm:inline">Download</span>
          </Button>
        </div>
      </div>
    </header>
  );
}
