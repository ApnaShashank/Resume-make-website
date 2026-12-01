import React from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Eye,
  Plus,
  Search,
  Sparkles,
} from 'lucide-react';
import { AtsScoreRing } from './ats-score-ring';
import { Card, StickerBadge } from './ui/card';

export function AtsScorePanel({
  analysis,
  jobDescription,
  onChangeJD,
  onAddSkill,
  onJumpToField,
  onOpenParsePreview,
  existingSkills = [],
}) {
  if (!analysis) return null;

  const { score, band, hasJD, modeLabel, categories, issues, jdAnalysis, disclaimer } = analysis;
  const skillSet = new Set(existingSkills.map((s) => s.toLowerCase()));

  const categoryList = [
    categories.format,
    categories.content,
    categories.skills,
    ...(hasJD ? [categories.jd] : []),
  ];

  const stickerTone = score >= 75 ? 'good' : score >= 50 ? 'tag' : 'white';

  return (
    <div className="space-y-4">
      <Card shadow="sm" className="p-4 space-y-4">
        <div className="flex items-center gap-4">
          <AtsScoreRing score={score} band={band} />
          <div className="flex-1 min-w-0 space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <StickerBadge tone={stickerTone} rotate="rotate-0">
                {band.label}
              </StickerBadge>
              <span className="text-xs font-semibold text-ink-muted">
                Est. {analysis.estimatedPages} {analysis.estimatedPages === 1 ? 'page' : 'pages'}
              </span>
            </div>
            <p className="text-xs text-ink-muted leading-relaxed">{modeLabel}</p>
            {onOpenParsePreview && (
              <button
                type="button"
                onClick={onOpenParsePreview}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-navy hover:underline pt-1 cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5" />
                What the ATS sees (Parse Preview)
              </button>
            )}
          </div>
        </div>

        <div className="pt-3 border-t-2 border-ink/15 space-y-2.5">
          {categoryList.map((cat) => {
            const pct = Math.round((cat.earned / cat.max) * 100);
            return (
              <div key={cat.label}>
                <div className="flex justify-between text-xs mb-1">
                  <span className="font-semibold text-ink">{cat.label}</span>
                  <span className="font-bold text-ink">
                    {cat.earned} / {cat.max}
                  </span>
                </div>
                <div className="h-2 w-full bg-paper border border-ink rounded-full overflow-hidden">
                  <div
                    className="h-full transition-all duration-300"
                    style={{
                      width: `${pct}%`,
                      backgroundColor: pct >= 80 ? '#0E9F6E' : pct >= 55 ? '#D97706' : '#DC2626',
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        <p className="text-[11px] text-ink-muted leading-relaxed">{disclaimer}</p>
      </Card>

      {onChangeJD && (
        <Card id="jd-match-panel" shadow="sm" className="p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-sm font-bold text-ink flex items-center gap-1.5">
              <Search className="w-4 h-4 text-navy" />
              Job Description Keyword Match
            </h3>
            {hasJD && (
              <span className="text-xs font-bold text-navy">{jdAnalysis.matchPercent}% matched</span>
            )}
          </div>
          <textarea
            value={jobDescription}
            onChange={(e) => onChangeJD(e.target.value)}
            rows={4}
            placeholder="Paste a job description here to unlock targeted keyword matching (20 pts)..."
            aria-label="Job description for keyword matching"
            className="w-full rounded-[10px] border-[1.5px] border-ink bg-paper p-3 text-xs text-ink focus:outline-none focus:ring-2 focus:ring-navy"
          />

          {hasJD && (
            <div className="space-y-2">
              {jdAnalysis.missingKeywords.length > 0 ? (
                <>
                  <p className="text-xs font-bold text-ink">
                    Missing JD Keywords ({jdAnalysis.missingKeywords.length})
                  </p>
                  <div className="flex flex-wrap gap-1.5 max-h-40 overflow-y-auto">
                    {jdAnalysis.missingKeywords.slice(0, 18).map((kw) => {
                      const alreadyAdded = skillSet.has(kw.term.toLowerCase());
                      return (
                        <div
                          key={kw.term}
                          className={`inline-flex items-center gap-1 rounded-[8px] border-[1.5px] border-ink px-2 py-1 text-xs font-medium ${
                            kw.isCritical ? 'bg-tag text-ink' : 'bg-paper text-ink'
                          }`}
                        >
                          <span>{kw.term}</span>
                          {onAddSkill && !alreadyAdded && (
                            <button
                              type="button"
                              onClick={() => onAddSkill(kw.term)}
                              title={`Add "${kw.term}" to Skills`}
                              className="ml-0.5 p-0.5 rounded hover:bg-white text-navy cursor-pointer"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </>
              ) : (
                <div className="flex items-center gap-2 text-xs font-semibold text-good">
                  <CheckCircle2 className="w-4 h-4" />
                  All extracted JD keywords are present in your resume.
                </div>
              )}
            </div>
          )}
        </Card>
      )}

      <Card shadow="sm" className="p-4 space-y-3">
        <h3 className="font-display text-sm font-bold text-ink flex items-center gap-1.5">
          <Sparkles className="w-4 h-4 text-navy" />
          Issues &amp; Improvements ({issues.length})
        </h3>
        {issues.length === 0 ? (
          <div className="flex items-center gap-2 text-xs font-semibold text-good py-1">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>No ATS formatting or content issues detected.</span>
          </div>
        ) : (
          <ul className="space-y-2.5">
            {issues.map((issue) => (
              <li
                key={issue.id}
                className="rounded-[12px] border-[1.5px] border-ink p-3 bg-paper"
              >
                <div className="flex items-start gap-2.5">
                  {issue.severity === 'critical' ? (
                    <AlertCircle className="w-4 h-4 text-danger shrink-0 mt-0.5" aria-hidden="true" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 text-warn shrink-0 mt-0.5" aria-hidden="true" />
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-ink">{issue.title}</span>
                      <span
                        className={`text-[11px] font-bold shrink-0 ${
                          issue.severity === 'critical' ? 'text-danger' : 'text-warn'
                        }`}
                      >
                        -{issue.pointsLost} pts
                      </span>
                    </div>
                    <p className="text-xs text-ink-muted mt-1 leading-relaxed">{issue.explanation}</p>
                    {onJumpToField && (
                      <button
                        type="button"
                        onClick={() => onJumpToField(issue.section, issue.fieldId)}
                        className="mt-1.5 inline-flex items-center gap-1 text-xs font-bold text-navy hover:underline cursor-pointer"
                      >
                        Fix this <ArrowRight className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
