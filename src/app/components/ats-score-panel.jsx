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

  return (
    <div className="space-y-5">
      {/* Score Overview Card */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4">
        <div className="flex items-center gap-4">
          <AtsScoreRing score={score} band={band} />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span
                className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold"
                style={{ backgroundColor: band.bg, color: band.color }}
              >
                {band.label}
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Est. {analysis.estimatedPages} {analysis.estimatedPages === 1 ? 'page' : 'pages'}
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">{modeLabel}</p>
            {onOpenParsePreview && (
              <button
                type="button"
                onClick={onOpenParsePreview}
                className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-[#1F3864] dark:text-blue-400 hover:underline min-h-[32px]"
              >
                <Eye className="w-3.5 h-3.5" />
                What the ATS sees (Parse Preview)
              </button>
            )}
          </div>
        </div>

        {/* Category Bars */}
        <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
          {categoryList.map((cat) => {
            const pct = Math.round((cat.earned / cat.max) * 100);
            return (
              <div key={cat.label}>
                <div className="flex justify-between text-xs mb-1">
                  <span className="font-medium text-slate-700 dark:text-slate-200">{cat.label}</span>
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {cat.earned} / {cat.max}
                  </span>
                </div>
                <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${pct}%`,
                      backgroundColor: pct >= 80 ? '#16A34A' : pct >= 55 ? '#D97706' : '#DC2626',
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        <p className="mt-3 text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">{disclaimer}</p>
      </div>

      {/* Job Description Keyword Matcher */}
      {onChangeJD && (
        <div
          id="jd-match-panel"
          className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-3"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
              <Search className="w-4 h-4 text-[#1F3864] dark:text-blue-400" />
              Job Description Keyword Match
            </h3>
            {hasJD && (
              <span className="text-xs font-semibold text-[#1F3864] dark:text-blue-400">
                {jdAnalysis.matchPercent}% matched
              </span>
            )}
          </div>
          <textarea
            value={jobDescription}
            onChange={(e) => onChangeJD(e.target.value)}
            rows={4}
            placeholder="Paste a job description here to unlock targeted keyword matching (20 pts)..."
            aria-label="Job description for keyword matching"
            className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-2.5 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#1F3864]"
          />

          {hasJD && (
            <div className="space-y-2">
              {jdAnalysis.missingKeywords.length > 0 ? (
                <>
                  <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Missing JD Keywords ({jdAnalysis.missingKeywords.length})
                  </p>
                  <div className="flex flex-wrap gap-1.5 max-h-40 overflow-y-auto">
                    {jdAnalysis.missingKeywords.slice(0, 18).map((kw) => {
                      const alreadyAdded = skillSet.has(kw.term.toLowerCase());
                      return (
                        <div
                          key={kw.term}
                          className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-xs ${
                            kw.isCritical
                              ? 'border-amber-300 bg-amber-50 text-amber-900 dark:bg-amber-950/40 dark:border-amber-800 dark:text-amber-200'
                              : 'border-slate-200 bg-slate-50 text-slate-700 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-200'
                          }`}
                        >
                          <span>{kw.term}</span>
                          {kw.isCritical && <span className="text-[10px] font-bold uppercase">• Key</span>}
                          {onAddSkill && !alreadyAdded && (
                            <button
                              type="button"
                              onClick={() => onAddSkill(kw.term)}
                              title={`Add "${kw.term}" to Skills`}
                              className="ml-0.5 p-0.5 rounded hover:bg-slate-200 dark:hover:bg-slate-700 text-[#1F3864] dark:text-blue-400"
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
                <div className="flex items-center gap-2 text-xs text-emerald-700 dark:text-emerald-400">
                  <CheckCircle2 className="w-4 h-4" />
                  All extracted JD keywords are present in your resume.
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Sorted Issues List */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-3">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
          <Sparkles className="w-4 h-4 text-[#1F3864] dark:text-blue-400" />
          Issues & Improvements ({issues.length})
        </h3>
        {issues.length === 0 ? (
          <div className="flex items-center gap-2 text-xs text-emerald-700 dark:text-emerald-400 py-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>No ATS formatting or content issues detected.</span>
          </div>
        ) : (
          <ul className="space-y-2.5">
            {issues.map((issue) => (
              <li
                key={issue.id}
                className="rounded-lg border border-slate-200 dark:border-slate-800 p-3 bg-slate-50/70 dark:bg-slate-950/60"
              >
                <div className="flex items-start gap-2.5">
                  {issue.severity === 'critical' ? (
                    <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" aria-hidden="true" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-slate-900 dark:text-white">{issue.title}</span>
                      <span
                        className={`text-[11px] font-bold shrink-0 ${
                          issue.severity === 'critical' ? 'text-red-600' : 'text-amber-600'
                        }`}
                      >
                        -{issue.pointsLost} pts
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                      {issue.explanation}
                    </p>
                    {onJumpToField && (
                      <button
                        type="button"
                        onClick={() => onJumpToField(issue.section, issue.fieldId)}
                        className="mt-1.5 inline-flex items-center gap-1 text-xs font-semibold text-[#1F3864] dark:text-blue-400 hover:underline min-h-[28px]"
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
      </div>
    </div>
  );
}
