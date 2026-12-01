import React, { useState } from 'react';
import {
  Plus,
  Trash2,
  ChevronDown,
  ChevronUp,
  ArrowUp,
  ArrowDown,
  Sparkles,
  Check,
  X,
  Edit2,
  Image as ImageIcon,
  Info,
  Loader2,
} from 'lucide-react';
import { STANDARD_HEADINGS, DEFAULT_SECTION_ORDER } from '../../data/resume-model';
import { parseBullets } from '../../components/resume-renderer';
import { apiUrl } from '../../utils/api';

const QUICK_VERBS = ['Built', 'Led', 'Improved', 'Reduced', 'Automated', 'Delivered', 'Engineered', 'Optimized'];

const ROLE_SKILL_SUGGESTIONS = {
  software: ['JavaScript', 'TypeScript', 'React', 'Node.js', 'Python', 'SQL', 'PostgreSQL', 'Docker', 'Git', 'REST APIs'],
  data: ['Python', 'SQL', 'Pandas', 'Power BI', 'Tableau', 'Excel', 'Machine Learning', 'Statistics', 'BigQuery'],
  marketing: ['SEO', 'Google Analytics', 'Content Marketing', 'SEM', 'HubSpot', 'Copywriting', 'Meta Ads', 'Email Marketing'],
  operations: ['Excel', 'Process Improvement', 'Supply Chain', 'Project Management', 'SQL', 'ERP', 'Vendor Management', 'KPIs'],
  default: ['Project Management', 'Communication', 'Excel', 'Data Analysis', 'SQL', 'Agile', 'Documentation'],
};

function getSuggestedSkills(targetRole = '', jdKeywords = []) {
  const fromJD = (jdKeywords || []).map((k) => k.term).slice(0, 8);
  const roleLower = targetRole.toLowerCase();
  let base = ROLE_SKILL_SUGGESTIONS.default;
  if (/software|developer|engineer|frontend|backend|full.?stack|it/i.test(roleLower)) {
    base = ROLE_SKILL_SUGGESTIONS.software;
  } else if (/data|analyst|ml|ai|scientist/i.test(roleLower)) {
    base = ROLE_SKILL_SUGGESTIONS.data;
  } else if (/market|seo|growth|sales|brand/i.test(roleLower)) {
    base = ROLE_SKILL_SUGGESTIONS.marketing;
  } else if (/operat|supply|hr|admin|manager/i.test(roleLower)) {
    base = ROLE_SKILL_SUGGESTIONS.operations;
  }
  return Array.from(new Set([...fromJD, ...base]));
}

export function ResumeForm({
  data,
  updateData,
  isVisualTemplate = false,
  jdMissingKeywords = [],
  activeSection,
  onSelectSection,
  wizardStepId = null,
  onDeleteWithUndo,
}) {
  const [skillInput, setSkillInput] = useState('');
  const [editingTitleId, setEditingTitleId] = useState(null);
  const [tempTitle, setTempTitle] = useState('');
  const [aiLoading, setAiLoading] = useState(null);
  const [aiSuggestion, setAiSuggestion] = useState(null); // { target, index, text }

  const sectionOrder =
    Array.isArray(data.sectionOrder) && data.sectionOrder.length > 0
      ? data.sectionOrder
      : DEFAULT_SECTION_ORDER;

  const updatePersonal = (field, value) => {
    updateData((prev) => ({
      ...prev,
      personal: { ...prev.personal, [field]: value },
    }));
  };

  const updateArrayItem = (section, index, field, value) => {
    updateData((prev) => {
      const next = [...(prev[section] || [])];
      next[index] = { ...next[index], [field]: value };
      return { ...prev, [section]: next };
    });
  };

  const addArrayItem = (section, item) => {
    updateData((prev) => ({
      ...prev,
      [section]: [...(prev[section] || []), item],
    }));
  };

  const removeArrayItem = (section, index) => {
    const removed = (data[section] || [])[index];
    updateData((prev) => ({
      ...prev,
      [section]: (prev[section] || []).filter((_, i) => i !== index),
    }));
    if (onDeleteWithUndo && removed) {
      onDeleteWithUndo(section, index, removed);
    }
  };

  const moveSection = (sectionId, dir) => {
    const idx = sectionOrder.indexOf(sectionId);
    const swapIdx = idx + dir;
    if (idx < 0 || swapIdx < 0 || swapIdx >= sectionOrder.length) return;
    const next = [...sectionOrder];
    [next[idx], next[swapIdx]] = [next[swapIdx], next[idx]];
    updateData((prev) => ({ ...prev, sectionOrder: next }));
  };

  const saveCustomTitle = (sectionId) => {
    const cleaned = tempTitle.trim() || STANDARD_HEADINGS[sectionId];
    updateData((prev) => ({
      ...prev,
      sectionTitles: { ...(prev.sectionTitles || STANDARD_HEADINGS), [sectionId]: cleaned },
    }));
    setEditingTitleId(null);
  };

  const addSkill = (raw) => {
    const val = String(raw || '').trim();
    if (!val) return;
    const exists = (data.skills || []).some((s) => s.toLowerCase() === val.toLowerCase());
    if (exists) return;
    updateData((prev) => ({ ...prev, skills: [...(prev.skills || []), val] }));
  };

  const removeSkill = (idx) => {
    updateData((prev) => ({
      ...prev,
      skills: (prev.skills || []).filter((_, i) => i !== idx),
    }));
  };

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => updatePersonal('photo', reader.result);
    reader.readAsDataURL(file);
  };

  const requestAiHelp = async (target, index = null) => {
    setAiLoading(`${target}-${index ?? 'main'}`);
    try {
      const prompt =
        target === 'summary'
          ? `Write a concise, ATS-friendly 2-3 sentence Professional Summary (180-320 characters, no first-person pronouns like I or my) for a ${data.targetRole || data.personal?.jobTitle || 'professional'} with skills: ${(data.skills || []).slice(0, 8).join(', ')}. Current draft: "${data.personal?.summary || ''}"`
          : `Rewrite these experience notes into 3-4 strong ATS resume bullet points starting with action verbs and measurable impact for role "${data.experience?.[index]?.position || data.targetRole}". Notes: "${data.experience?.[index]?.description || ''}"`;

      const res = await fetch(apiUrl('/api/ai-chat'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          history: [],
          message: prompt,
          currentResume: data,
        }),
      });
      if (!res.ok) throw new Error('AI service unavailable');
      const json = await res.json();
      const text = json.reply || json.message || json.text || '';
      if (text) {
        setAiSuggestion({ target, index, text: text.trim() });
      }
    } catch {
      // Fallback local helpful template if backend is offline
      if (target === 'summary') {
        const role = data.targetRole || data.personal?.jobTitle || 'Software Engineer';
        const topSkills = (data.skills || []).slice(0, 4).join(', ') || 'modern web technologies';
        setAiSuggestion({
          target: 'summary',
          index: null,
          text: `${role} experienced in ${topSkills}. Proven track record of delivering reliable, measurable results and collaborating across engineering and product teams.`,
        });
      } else {
        setAiSuggestion({
          target: 'experience',
          index,
          text: `• Built and shipped key features for ${data.experience?.[index]?.position || 'the team'}, improving delivery speed by 25%\n• Automated recurring workflows and resolved production issues, reducing manual effort by 30%\n• Collaborated with cross-functional stakeholders to deliver milestones on schedule`,
        });
      }
    } finally {
      setAiLoading(null);
    }
  };

  const applyAiSuggestion = () => {
    if (!aiSuggestion) return;
    if (aiSuggestion.target === 'summary') {
      updatePersonal('summary', aiSuggestion.text);
    } else if (aiSuggestion.target === 'experience' && aiSuggestion.index !== null) {
      updateArrayItem('experience', aiSuggestion.index, 'description', aiSuggestion.text);
    }
    setAiSuggestion(null);
  };

  const insertVerbIntoExperience = (idx, verb) => {
    const current = data.experience?.[idx]?.description || '';
    const prefix = current && !current.endsWith('\n') ? '\n' : '';
    updateArrayItem('experience', idx, 'description', `${current}${prefix}• ${verb} `);
  };

  const renderPersonalSection = () => (
    <div id="section-personal" className="space-y-4">
      <div className="grid sm:grid-cols-2 gap-3.5">
        <div className="sm:col-span-2">
          <label htmlFor="field-targetRole" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Target Role / Job Title *
          </label>
          <input
            id="field-targetRole"
            type="text"
            value={data.targetRole || ''}
            onChange={(e) => {
              const val = e.target.value;
              updateData((prev) => ({
                ...prev,
                targetRole: val,
                personal: { ...prev.personal, jobTitle: val },
              }));
            }}
            placeholder="e.g., Software Engineer"
            className="w-full min-h-[44px] px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1F3864]"
          />
        </div>

        <div>
          <label htmlFor="field-fullName" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Full Name *
          </label>
          <input
            id="field-fullName"
            type="text"
            autoComplete="name"
            value={data.personal?.fullName || ''}
            onChange={(e) => updatePersonal('fullName', e.target.value)}
            placeholder="e.g., Aarav Sharma"
            className="w-full min-h-[44px] px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1F3864]"
          />
        </div>

        <div>
          <label htmlFor="field-email" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Email *
          </label>
          <input
            id="field-email"
            type="email"
            inputMode="email"
            autoComplete="email"
            value={data.personal?.email || ''}
            onChange={(e) => updatePersonal('email', e.target.value)}
            placeholder="aarav@email.com"
            className="w-full min-h-[44px] px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1F3864]"
          />
        </div>

        <div>
          <label htmlFor="field-phone" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Phone *
          </label>
          <input
            id="field-phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            value={data.personal?.phone || ''}
            onChange={(e) => updatePersonal('phone', e.target.value)}
            placeholder="+91 98765 43210"
            className="w-full min-h-[44px] px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1F3864]"
          />
        </div>

        <div>
          <label htmlFor="field-address" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            City & State / Country
          </label>
          <input
            id="field-address"
            type="text"
            autoComplete="address-level2"
            value={data.personal?.address || ''}
            onChange={(e) => updatePersonal('address', e.target.value)}
            placeholder="Bengaluru, Karnataka"
            className="w-full min-h-[44px] px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1F3864]"
          />
          <p className="text-[11px] text-slate-500 mt-1">City + state is enough — avoid full street addresses or DOB.</p>
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="field-website" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            LinkedIn / Portfolio URL
          </label>
          <input
            id="field-website"
            type="url"
            inputMode="url"
            value={data.personal?.website || ''}
            onChange={(e) => updatePersonal('website', e.target.value)}
            placeholder="linkedin.com/in/your-profile"
            className="w-full min-h-[44px] px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1F3864]"
          />
        </div>

        {isVisualTemplate && (
          <div className="sm:col-span-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Profile Photo (Visual templates only)
            </label>
            <div className="flex items-center gap-3">
              <label className="inline-flex items-center gap-2 px-3 py-2 min-h-[44px] rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800">
                <ImageIcon className="w-4 h-4" />
                {data.personal?.photo ? 'Change photo' : 'Upload photo'}
                <input type="file" accept="image/*" onChange={handlePhotoUpload} className="sr-only" />
              </label>
              {data.personal?.photo && (
                <button
                  type="button"
                  onClick={() => updatePersonal('photo', null)}
                  className="text-xs text-red-600 hover:underline min-h-[44px] px-2"
                >
                  Remove
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );

  const renderSectionContent = (sectionId) => {
    switch (sectionId) {
      case 'summary': {
        const len = (data.personal?.summary || '').trim().length;
        return (
          <div id="section-summary" className="space-y-3">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <label htmlFor="field-summary" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Professional Summary (150–400 chars recommended)
              </label>
              <button
                type="button"
                onClick={() => requestAiHelp('summary')}
                disabled={aiLoading === 'summary-main'}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1F3864] text-white text-xs font-semibold hover:bg-[#16294a] disabled:opacity-60 min-h-[36px]"
              >
                {aiLoading === 'summary-main' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                Improve with AI
              </button>
            </div>
            <textarea
              id="field-summary"
              rows={4}
              value={data.personal?.summary || ''}
              onChange={(e) => updatePersonal('summary', e.target.value)}
              placeholder="Summarize your role, core skills, and 1–2 measurable achievements without using 'I' or 'my'."
              className="w-full p-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1F3864]"
            />
            <div className="flex items-center justify-between text-xs">
              <span className={len >= 150 && len <= 400 ? 'text-emerald-600 font-medium' : 'text-amber-600'}>
                {len} / 400 characters {len < 150 ? '(aim for at least 150)' : len > 400 ? '(trim under 400)' : '(ideal length)'}
              </span>
            </div>
            {aiSuggestion?.target === 'summary' && (
              <div className="rounded-xl border border-blue-200 dark:border-blue-800 bg-blue-50/70 dark:bg-blue-950/30 p-3 space-y-2">
                <p className="text-xs font-semibold text-[#1F3864] dark:text-blue-300">AI Suggestion (edit before accepting)</p>
                <textarea
                  rows={3}
                  value={aiSuggestion.text}
                  onChange={(e) => setAiSuggestion({ ...aiSuggestion, text: e.target.value })}
                  className="w-full p-2 rounded-lg border border-blue-200 dark:border-blue-800 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white"
                />
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={applyAiSuggestion}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#1F3864] text-white text-xs font-semibold min-h-[36px]"
                  >
                    <Check className="w-3.5 h-3.5" /> Accept
                  </button>
                  <button
                    type="button"
                    onClick={() => setAiSuggestion(null)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-medium min-h-[36px]"
                  >
                    <X className="w-3.5 h-3.5" /> Dismiss
                  </button>
                </div>
              </div>
            )}
          </div>
        );
      }

      case 'experience': {
        const items = data.experience || [];
        return (
          <div id="section-experience" className="space-y-4">
            {items.map((exp, idx) => {
              const bullets = parseBullets(exp.description);
              const unquantifiedCount = bullets.filter((b) => !/\d/.test(b)).length;
              return (
                <div key={idx} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/50 p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wide text-slate-500">
                      Experience #{idx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeArrayItem('experience', idx)}
                      aria-label={`Remove experience ${idx + 1}`}
                      className="inline-flex items-center gap-1 text-xs text-red-600 hover:underline min-h-[36px] px-2"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Remove
                    </button>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Job Title</label>
                      <input
                        type="text"
                        value={exp.position || ''}
                        onChange={(e) => updateArrayItem('experience', idx, 'position', e.target.value)}
                        placeholder="Software Engineer Intern"
                        className="w-full min-h-[44px] px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Company</label>
                      <input
                        type="text"
                        value={exp.company || ''}
                        onChange={(e) => updateArrayItem('experience', idx, 'company', e.target.value)}
                        placeholder="FinStack Technologies"
                        className="w-full min-h-[44px] px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Location</label>
                      <input
                        type="text"
                        value={exp.location || ''}
                        onChange={(e) => updateArrayItem('experience', idx, 'location', e.target.value)}
                        placeholder="Bengaluru, Karnataka"
                        className="w-full min-h-[44px] px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Dates (Mon YYYY – Mon YYYY)
                      </label>
                      <input
                        type="text"
                        value={exp.duration || ''}
                        onChange={(e) => updateArrayItem('experience', idx, 'duration', e.target.value)}
                        placeholder="Jan 2024 – Present"
                        className="w-full min-h-[44px] px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1 flex-wrap">
                      <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                        Achievement Bullets (3–6 bullets, 40–200 chars each)
                      </label>
                      <button
                        type="button"
                        onClick={() => requestAiHelp('experience', idx)}
                        disabled={aiLoading === `experience-${idx}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#1F3864] text-white text-xs font-semibold min-h-[32px]"
                      >
                        {aiLoading === `experience-${idx}` ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
                        Generate bullets
                      </button>
                    </div>
                    <textarea
                      rows={4}
                      value={exp.description || ''}
                      onChange={(e) => updateArrayItem('experience', idx, 'description', e.target.value)}
                      placeholder="• Built 8 reusable React components, reducing page load time by 35%"
                      className="w-full p-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
                    />
                    <div className="mt-2 space-y-1.5">
                      <p className="text-[11px] text-slate-500">
                        Tip: Start with a strong action verb. Click to insert:
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {QUICK_VERBS.map((v) => (
                          <button
                            key={v}
                            type="button"
                            onClick={() => insertVerbIntoExperience(idx, v)}
                            className="px-2 py-1 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-[11px] font-medium text-slate-700 dark:text-slate-200 hover:border-[#1F3864]"
                          >
                            + {v}
                          </button>
                        ))}
                      </div>
                      {bullets.length > 0 && unquantifiedCount > 0 && (
                        <p className="text-[11px] text-amber-600">
                          {unquantifiedCount} bullet{unquantifiedCount > 1 ? 's' : ''} have no number — add a result: %, ₹, time saved, or users.
                        </p>
                      )}
                    </div>
                  </div>

                  {aiSuggestion?.target === 'experience' && aiSuggestion.index === idx && (
                    <div className="rounded-xl border border-blue-200 dark:border-blue-800 bg-blue-50/70 dark:bg-blue-950/30 p-3 space-y-2">
                      <p className="text-xs font-semibold text-[#1F3864] dark:text-blue-300">AI Bullet Suggestions</p>
                      <textarea
                        rows={4}
                        value={aiSuggestion.text}
                        onChange={(e) => setAiSuggestion({ ...aiSuggestion, text: e.target.value })}
                        className="w-full p-2 rounded-lg border border-blue-200 bg-white dark:bg-slate-900 text-xs"
                      />
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={applyAiSuggestion}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#1F3864] text-white text-xs font-semibold min-h-[36px]"
                        >
                          <Check className="w-3.5 h-3.5" /> Accept
                        </button>
                        <button
                          type="button"
                          onClick={() => setAiSuggestion(null)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-medium min-h-[36px]"
                        >
                          <X className="w-3.5 h-3.5" /> Dismiss
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}

            <button
              type="button"
              onClick={() => addArrayItem('experience', { position: '', company: '', location: '', duration: '', description: '' })}
              className="w-full min-h-[44px] py-2.5 rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-700 text-sm font-semibold text-[#1F3864] dark:text-blue-400 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center justify-center gap-2"
            >
              <Plus className="w-4 h-4" /> Add Work Experience
            </button>
          </div>
        );
      }

      case 'skills': {
        const skills = data.skills || [];
        const suggestions = getSuggestedSkills(data.targetRole || data.personal?.jobTitle, jdMissingKeywords).filter(
          (s) => !skills.some((ex) => ex.toLowerCase() === s.toLowerCase())
        );

        return (
          <div id="section-skills" className="space-y-3">
            <div className="flex gap-2">
              <input
                type="text"
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ',') {
                    e.preventDefault();
                    addSkill(skillInput);
                    setSkillInput('');
                  }
                }}
                placeholder="Type a skill and press Enter (e.g. React, SQL)"
                aria-label="Add skill"
                className="flex-1 min-h-[44px] px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
              />
              <button
                type="button"
                onClick={() => {
                  addSkill(skillInput);
                  setSkillInput('');
                }}
                className="px-4 min-h-[44px] rounded-lg bg-[#1F3864] text-white text-sm font-semibold hover:bg-[#16294a]"
              >
                Add
              </button>
            </div>

            {skills.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {skills.map((skill, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-medium text-slate-900 dark:text-slate-100"
                  >
                    {skill}
                    <button
                      type="button"
                      onClick={() => removeSkill(idx)}
                      aria-label={`Remove ${skill}`}
                      className="text-slate-500 hover:text-red-600"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </span>
                ))}
              </div>
            )}

            {suggestions.length > 0 && (
              <div className="pt-2">
                <p className="text-xs font-medium text-slate-500 mb-1.5">Suggested for your role & JD (click to add):</p>
                <div className="flex flex-wrap gap-1.5">
                  {suggestions.slice(0, 10).map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => addSkill(s)}
                      className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-300 hover:border-[#1F3864] hover:text-[#1F3864] min-h-[32px]"
                    >
                      + {s}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        );
      }

      case 'education': {
        const items = data.education || [];
        return (
          <div id="section-education" className="space-y-4">
            {items.map((edu, idx) => (
              <div key={idx} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/50 p-4 space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold uppercase text-slate-500">Education #{idx + 1}</span>
                  <button
                    type="button"
                    onClick={() => removeArrayItem('education', idx)}
                    className="text-xs text-red-600 hover:underline min-h-[36px] px-2 flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Remove
                  </button>
                </div>
                <div className="grid sm:grid-cols-2 gap-3">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Degree / Program</label>
                    <input
                      type="text"
                      value={edu.degree || ''}
                      onChange={(e) => updateArrayItem('education', idx, 'degree', e.target.value)}
                      placeholder="B.Tech in Computer Science"
                      className="w-full min-h-[44px] px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">School / University</label>
                    <input
                      type="text"
                      value={edu.school || ''}
                      onChange={(e) => updateArrayItem('education', idx, 'school', e.target.value)}
                      placeholder="National Institute of Technology"
                      className="w-full min-h-[44px] px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Dates (Mon YYYY – Mon YYYY)</label>
                    <input
                      type="text"
                      value={edu.year || ''}
                      onChange={(e) => updateArrayItem('education', idx, 'year', e.target.value)}
                      placeholder="Aug 2020 – May 2024"
                      className="w-full min-h-[44px] px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">GPA / Percentage (optional)</label>
                    <input
                      type="text"
                      value={edu.gpa || ''}
                      onChange={(e) => updateArrayItem('education', idx, 'gpa', e.target.value)}
                      placeholder="8.7 / 10.0"
                      className="w-full min-h-[44px] px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
                    />
                  </div>
                </div>
              </div>
            ))}
            <button
              type="button"
              onClick={() => addArrayItem('education', { degree: '', school: '', year: '', gpa: '' })}
              className="w-full min-h-[44px] py-2.5 rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-700 text-sm font-semibold text-[#1F3864] dark:text-blue-400 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center justify-center gap-2"
            >
              <Plus className="w-4 h-4" /> Add Education
            </button>
          </div>
        );
      }

      case 'projects': {
        const items = data.projects || [];
        return (
          <div id="section-projects" className="space-y-4">
            {items.map((proj, idx) => (
              <div key={idx} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/50 p-4 space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold uppercase text-slate-500">Project #{idx + 1}</span>
                  <button
                    type="button"
                    onClick={() => removeArrayItem('projects', idx)}
                    className="text-xs text-red-600 hover:underline min-h-[36px] px-2 flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Remove
                  </button>
                </div>
                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Project Name</label>
                    <input
                      type="text"
                      value={proj.name || ''}
                      onChange={(e) => updateArrayItem('projects', idx, 'name', e.target.value)}
                      placeholder="TrackFlow — Issue Tracker"
                      className="w-full min-h-[44px] px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Tech Stack / Role</label>
                    <input
                      type="text"
                      value={proj.role || ''}
                      onChange={(e) => updateArrayItem('projects', idx, 'role', e.target.value)}
                      placeholder="React, Node.js, PostgreSQL"
                      className="w-full min-h-[44px] px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Dates (Mon YYYY)</label>
                    <input
                      type="text"
                      value={proj.year || ''}
                      onChange={(e) => updateArrayItem('projects', idx, 'year', e.target.value)}
                      placeholder="Feb 2024 – Apr 2024"
                      className="w-full min-h-[44px] px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Description / Impact</label>
                    <textarea
                      rows={3}
                      value={proj.description || ''}
                      onChange={(e) => updateArrayItem('projects', idx, 'description', e.target.value)}
                      placeholder="Built a Kanban tracker handling 500+ concurrent events."
                      className="w-full p-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
                    />
                  </div>
                </div>
              </div>
            ))}
            <button
              type="button"
              onClick={() => addArrayItem('projects', { name: '', role: '', year: '', description: '' })}
              className="w-full min-h-[44px] py-2.5 rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-700 text-sm font-semibold text-[#1F3864] dark:text-blue-400 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center justify-center gap-2"
            >
              <Plus className="w-4 h-4" /> Add Project
            </button>
          </div>
        );
      }

      case 'certifications': {
        const items = data.certifications || [];
        return (
          <div id="section-certifications" className="space-y-3">
            {items.map((cert, idx) => (
              <div key={idx} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/50 p-3 grid sm:grid-cols-3 gap-2.5 items-end">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Certification</label>
                  <input
                    type="text"
                    value={cert.name || ''}
                    onChange={(e) => updateArrayItem('certifications', idx, 'name', e.target.value)}
                    placeholder="AWS Cloud Practitioner"
                    className="w-full min-h-[44px] px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Issuer</label>
                  <input
                    type="text"
                    value={cert.issuer || ''}
                    onChange={(e) => updateArrayItem('certifications', idx, 'issuer', e.target.value)}
                    placeholder="Amazon Web Services"
                    className="w-full min-h-[44px] px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
                  />
                </div>
                <div className="flex gap-2">
                  <div className="flex-1">
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Date</label>
                    <input
                      type="text"
                      value={cert.year || ''}
                      onChange={(e) => updateArrayItem('certifications', idx, 'year', e.target.value)}
                      placeholder="Mar 2024"
                      className="w-full min-h-[44px] px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => removeArrayItem('certifications', idx)}
                    aria-label="Remove certification"
                    className="min-h-[44px] px-2.5 text-red-600 hover:bg-red-50 rounded-lg"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
            <button
              type="button"
              onClick={() => addArrayItem('certifications', { name: '', issuer: '', year: '' })}
              className="w-full min-h-[44px] py-2 rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-700 text-sm font-semibold text-[#1F3864] dark:text-blue-400 flex items-center justify-center gap-2"
            >
              <Plus className="w-4 h-4" /> Add Certification
            </button>
          </div>
        );
      }

      case 'languages': {
        const items = data.languages || [];
        return (
          <div id="section-languages" className="space-y-3">
            {items.map((lang, idx) => (
              <div key={idx} className="flex gap-2 items-center">
                <input
                  type="text"
                  value={lang.name || ''}
                  onChange={(e) => updateArrayItem('languages', idx, 'name', e.target.value)}
                  placeholder="English"
                  className="flex-1 min-h-[44px] px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
                />
                <input
                  type="text"
                  value={lang.proficiency || ''}
                  onChange={(e) => updateArrayItem('languages', idx, 'proficiency', e.target.value)}
                  placeholder="Fluent / Native"
                  className="flex-1 min-h-[44px] px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
                />
                <button
                  type="button"
                  onClick={() => removeArrayItem('languages', idx)}
                  aria-label="Remove language"
                  className="min-h-[44px] px-2.5 text-red-600 hover:bg-red-50 rounded-lg"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={() => addArrayItem('languages', { name: '', proficiency: '' })}
              className="w-full min-h-[44px] py-2 rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-700 text-sm font-semibold text-[#1F3864] dark:text-blue-400 flex items-center justify-center gap-2"
            >
              <Plus className="w-4 h-4" /> Add Language
            </button>
          </div>
        );
      }

      case 'awards': {
        const items = data.awards || [];
        return (
          <div id="section-awards" className="space-y-3">
            {items.map((award, idx) => (
              <div key={idx} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/50 p-3 grid sm:grid-cols-3 gap-2.5 items-end">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Award Title</label>
                  <input
                    type="text"
                    value={award.title || ''}
                    onChange={(e) => updateArrayItem('awards', idx, 'title', e.target.value)}
                    placeholder="Smart India Hackathon Finalist"
                    className="w-full min-h-[44px] px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Issuer</label>
                  <input
                    type="text"
                    value={award.issuer || ''}
                    onChange={(e) => updateArrayItem('awards', idx, 'issuer', e.target.value)}
                    placeholder="Ministry of Education"
                    className="w-full min-h-[44px] px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
                  />
                </div>
                <div className="flex gap-2">
                  <div className="flex-1">
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Date</label>
                    <input
                      type="text"
                      value={award.year || ''}
                      onChange={(e) => updateArrayItem('awards', idx, 'year', e.target.value)}
                      placeholder="Dec 2023"
                      className="w-full min-h-[44px] px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => removeArrayItem('awards', idx)}
                    aria-label="Remove award"
                    className="min-h-[44px] px-2.5 text-red-600 hover:bg-red-50 rounded-lg"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
            <button
              type="button"
              onClick={() => addArrayItem('awards', { title: '', issuer: '', year: '' })}
              className="w-full min-h-[44px] py-2 rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-700 text-sm font-semibold text-[#1F3864] dark:text-blue-400 flex items-center justify-center gap-2"
            >
              <Plus className="w-4 h-4" /> Add Award
            </button>
          </div>
        );
      }

      default:
        return null;
    }
  };

  // Mobile wizard single-step mode
  if (wizardStepId) {
    if (wizardStepId === 'personal') {
      return renderPersonalSection();
    }
    if (wizardStepId === 'more') {
      return (
        <div className="space-y-6">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-2">Certifications</h3>
            {renderSectionContent('certifications')}
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-2">Languages</h3>
            {renderSectionContent('languages')}
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-2">Awards</h3>
            {renderSectionContent('awards')}
          </div>
        </div>
      );
    }
    return renderSectionContent(wizardStepId);
  }

  return (
    <div className="space-y-3">
      {/* Fixed Personal Information Card */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        <button
          type="button"
          onClick={() => onSelectSection(activeSection === 'personal' ? null : 'personal')}
          className="w-full flex items-center justify-between px-4 py-3.5 text-left min-h-[48px]"
        >
          <span className="font-bold text-sm text-slate-900 dark:text-white">Personal Information & Target Role</span>
          {activeSection === 'personal' ? <ChevronUp className="w-4 h-4 text-slate-500" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
        </button>
        {activeSection === 'personal' && (
          <div className="px-4 pb-4 pt-1 border-t border-slate-100 dark:border-slate-800">
            {renderPersonalSection()}
          </div>
        )}
      </div>

      {/* Note about standard headings */}
      <div className="flex items-start gap-2 px-3 py-2 rounded-lg bg-slate-100 dark:bg-slate-800/70 text-[11px] text-slate-600 dark:text-slate-300">
        <Info className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#1F3864] dark:text-blue-400" />
        <span>
          Custom section labels here are for your reference — exports always use standard ATS headings (e.g. Work Experience) to protect your ATS score.
        </span>
      </div>

      {/* Reorderable Sections */}
      {sectionOrder.map((sectionId, idx) => {
        const isOpen = activeSection === sectionId;
        const customTitle = data.sectionTitles?.[sectionId] || STANDARD_HEADINGS[sectionId];

        return (
          <div
            key={sectionId}
            className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden"
          >
            <div className="flex items-center justify-between px-4 py-2.5 gap-2">
              <div className="flex items-center gap-2 flex-1 min-w-0">
                {editingTitleId === sectionId ? (
                  <div className="flex items-center gap-1.5 flex-1">
                    <input
                      type="text"
                      value={tempTitle}
                      onChange={(e) => setTempTitle(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && saveCustomTitle(sectionId)}
                      className="px-2 py-1 text-sm border rounded-md w-full bg-white dark:bg-slate-950"
                      autoFocus
                    />
                    <button
                      type="button"
                      onClick={() => saveCustomTitle(sectionId)}
                      className="p-1.5 text-emerald-600"
                      aria-label="Save title"
                    >
                      <Check className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => onSelectSection(isOpen ? null : sectionId)}
                    className="flex items-center gap-2 text-left flex-1 min-h-[40px]"
                  >
                    <span className="font-bold text-sm text-slate-900 dark:text-white truncate">{customTitle}</span>
                    {customTitle !== STANDARD_HEADINGS[sectionId] && (
                      <span className="text-[10px] text-slate-400">(Exports as {STANDARD_HEADINGS[sectionId]})</span>
                    )}
                  </button>
                )}
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setEditingTitleId(sectionId);
                    setTempTitle(customTitle);
                  }}
                  aria-label={`Rename ${customTitle}`}
                  className="p-1.5 text-slate-400 hover:text-slate-700 rounded"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => moveSection(sectionId, -1)}
                  disabled={idx === 0}
                  aria-label={`Move ${customTitle} up`}
                  className="p-1.5 text-slate-400 hover:text-slate-700 disabled:opacity-30 rounded"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => moveSection(sectionId, 1)}
                  disabled={idx === sectionOrder.length - 1}
                  aria-label={`Move ${customTitle} down`}
                  className="p-1.5 text-slate-400 hover:text-slate-700 disabled:opacity-30 rounded"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onSelectSection(isOpen ? null : sectionId)}
                  aria-label={`Toggle ${customTitle}`}
                  className="p-1.5 text-slate-500"
                >
                  {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {isOpen && (
              <div className="px-4 pb-4 pt-2 border-t border-slate-100 dark:border-slate-800">
                {renderSectionContent(sectionId)}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
