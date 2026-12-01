import React, { useState } from 'react';
import { Plus, Trash2, Sparkles, Check, X, Image as ImageIcon, Loader2 } from 'lucide-react';
import { STANDARD_HEADINGS } from '../../data/resume-model';
import { parseBullets } from '../../components/resume-renderer';
import { apiUrl } from '../../utils/api';
import { Button } from '../../components/ui/button';
import { Card } from '../../components/ui/card';

const QUICK_VERBS = ['Built', 'Led', 'Improved', 'Reduced', 'Automated', 'Delivered', 'Engineered', 'Optimized'];

const ROLE_SKILL_SUGGESTIONS = {
  software: ['JavaScript', 'TypeScript', 'React', 'Node.js', 'Python', 'SQL', 'PostgreSQL', 'Docker', 'Git', 'REST APIs'],
  data: ['Python', 'SQL', 'Pandas', 'Power BI', 'Tableau', 'Excel', 'Machine Learning', 'Statistics'],
  marketing: ['SEO', 'Google Analytics', 'Content Marketing', 'SEM', 'HubSpot', 'Copywriting', 'Meta Ads'],
  operations: ['Excel', 'Process Improvement', 'Supply Chain', 'Project Management', 'SQL', 'ERP', 'KPIs'],
  default: ['Project Management', 'Communication', 'Excel', 'Data Analysis', 'SQL', 'Agile'],
};

function getSuggestedSkills(targetRole = '', jdKeywords = []) {
  const fromJD = (jdKeywords || []).map((k) => k.term).slice(0, 8);
  const r = targetRole.toLowerCase();
  let base = ROLE_SKILL_SUGGESTIONS.default;
  if (/software|developer|engineer|frontend|backend|full.?stack|it/i.test(r)) base = ROLE_SKILL_SUGGESTIONS.software;
  else if (/data|analyst|ml|ai|scientist/i.test(r)) base = ROLE_SKILL_SUGGESTIONS.data;
  else if (/market|seo|growth|sales|brand/i.test(r)) base = ROLE_SKILL_SUGGESTIONS.marketing;
  else if (/operat|supply|hr|admin|manager/i.test(r)) base = ROLE_SKILL_SUGGESTIONS.operations;
  return Array.from(new Set([...fromJD, ...base]));
}

const INPUT_CLASS =
  'w-full min-h-[44px] px-3.5 py-2 rounded-[10px] border-[1.5px] border-ink bg-white text-sm text-ink placeholder:text-ink-muted/60 focus:outline-none focus:ring-2 focus:ring-navy';

const TEXTAREA_CLASS =
  'w-full p-3.5 rounded-[10px] border-[1.5px] border-ink bg-white text-sm text-ink placeholder:text-ink-muted/60 focus:outline-none focus:ring-2 focus:ring-navy';

export function ResumeForm({
  data,
  updateData,
  sectionId,
  isVisualTemplate = false,
  jdMissingKeywords = [],
  onDeleteWithUndo,
}) {
  const [skillInput, setSkillInput] = useState('');
  const [aiLoading, setAiLoading] = useState(null);
  const [aiSuggestion, setAiSuggestion] = useState(null);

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

  const addSkill = (raw) => {
    const val = String(raw || '').trim();
    if (!val) return;
    if ((data.skills || []).some((s) => s.toLowerCase() === val.toLowerCase())) return;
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
        body: JSON.stringify({ history: [], message: prompt, currentResume: data }),
      });
      if (!res.ok) throw new Error('AI service unavailable');
      const json = await res.json();
      const text = json.reply || json.message || json.text || '';
      if (text) setAiSuggestion({ target, index, text: text.trim() });
    } catch {
      if (target === 'summary') {
        const role = data.targetRole || data.personal?.jobTitle || 'Software Engineer';
        const topSkills = (data.skills || []).slice(0, 4).join(', ') || 'modern web technologies';
        setAiSuggestion({
          target: 'summary',
          index: null,
          text: `${role} experienced in ${topSkills}. Proven track record of delivering measurable product outcomes and collaborating across engineering teams.`,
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

  const headingTitle =
    sectionId === 'personal'
      ? 'Personal Information & Target Role'
      : STANDARD_HEADINGS[sectionId] || 'Additional Details';

  return (
    <Card shadow="sm" className="p-5 sm:p-6 space-y-5">
      <div className="border-b-2 border-ink pb-3 flex items-center justify-between gap-2">
        <h2 className="font-display text-lg font-bold text-ink">{headingTitle}</h2>
        {sectionId !== 'personal' && (
          <span className="text-[11px] font-medium text-ink-muted">Standard ATS heading</span>
        )}
      </div>

      {sectionId === 'personal' && (
        <div id="section-personal" className="grid sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label htmlFor="field-targetRole" className="block text-xs font-bold text-ink mb-1">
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
              className={INPUT_CLASS}
            />
            <p className="text-[11px] text-ink-muted mt-1">Used for ATS role alignment and skill suggestions.</p>
          </div>

          <div>
            <label htmlFor="field-fullName" className="block text-xs font-bold text-ink mb-1">
              Full Name *
            </label>
            <input
              id="field-fullName"
              type="text"
              autoComplete="name"
              value={data.personal?.fullName || ''}
              onChange={(e) => updatePersonal('fullName', e.target.value)}
              placeholder="Aarav Sharma"
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <label htmlFor="field-email" className="block text-xs font-bold text-ink mb-1">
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
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <label htmlFor="field-phone" className="block text-xs font-bold text-ink mb-1">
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
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <label htmlFor="field-address" className="block text-xs font-bold text-ink mb-1">
              City & State
            </label>
            <input
              id="field-address"
              type="text"
              autoComplete="address-level2"
              value={data.personal?.address || ''}
              onChange={(e) => updatePersonal('address', e.target.value)}
              placeholder="Bengaluru, Karnataka"
              className={INPUT_CLASS}
            />
            <p className="text-[11px] text-ink-muted mt-1">City + state is enough — skip full street address.</p>
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="field-website" className="block text-xs font-bold text-ink mb-1">
              LinkedIn / Portfolio URL
            </label>
            <input
              id="field-website"
              type="url"
              inputMode="url"
              value={data.personal?.website || ''}
              onChange={(e) => updatePersonal('website', e.target.value)}
              placeholder="linkedin.com/in/your-profile"
              className={INPUT_CLASS}
            />
          </div>

          {isVisualTemplate && (
            <div className="sm:col-span-2 pt-3 border-t border-ink/15">
              <label className="block text-xs font-bold text-ink mb-1.5">
                Profile Photo (Visual templates only)
              </label>
              <div className="flex items-center gap-3">
                <label className="inline-flex items-center gap-2 px-3.5 py-2 min-h-[44px] rounded-[10px] border-[1.5px] border-ink bg-paper text-xs font-semibold cursor-pointer hover:bg-tag">
                  <ImageIcon className="w-4 h-4" />
                  {data.personal?.photo ? 'Change photo' : 'Upload photo'}
                  <input type="file" accept="image/*" onChange={handlePhotoUpload} className="sr-only" />
                </label>
                {data.personal?.photo && (
                  <button
                    type="button"
                    onClick={() => updatePersonal('photo', null)}
                    className="text-xs font-semibold text-danger hover:underline min-h-[44px] px-2"
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {sectionId === 'summary' && (
        <div id="section-summary" className="space-y-3">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <label htmlFor="field-summary" className="text-xs font-bold text-ink">
              Summary (150–400 characters recommended)
            </label>
            <Button
              size="sm"
              variant="primary"
              onClick={() => requestAiHelp('summary')}
              disabled={aiLoading === 'summary-main'}
            >
              {aiLoading === 'summary-main' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
              Improve with AI
            </Button>
          </div>
          <textarea
            id="field-summary"
            rows={5}
            value={data.personal?.summary || ''}
            onChange={(e) => updatePersonal('summary', e.target.value)}
            placeholder="Summarize your target role, key skills, and 1–2 measurable outcomes without 'I' or 'my'."
            className={TEXTAREA_CLASS}
          />
          {(() => {
            const len = (data.personal?.summary || '').trim().length;
            const ok = len >= 150 && len <= 400;
            return (
              <p className={`text-xs font-semibold ${ok ? 'text-good' : 'text-warn'}`}>
                {len} / 400 characters {len < 150 ? '— aim for at least 150' : len > 400 ? '— trim under 400' : '— ideal length'}
              </p>
            );
          })()}

          {aiSuggestion?.target === 'summary' && (
            <div className="rounded-[12px] border-2 border-ink bg-paper p-3.5 space-y-2">
              <p className="text-xs font-bold text-navy">AI Suggestion (edit before accepting)</p>
              <textarea
                rows={3}
                value={aiSuggestion.text}
                onChange={(e) => setAiSuggestion({ ...aiSuggestion, text: e.target.value })}
                className={TEXTAREA_CLASS}
              />
              <div className="flex gap-2">
                <Button size="sm" variant="primary" onClick={applyAiSuggestion}>
                  <Check className="w-3.5 h-3.5" /> Accept
                </Button>
                <Button size="sm" variant="secondary" onClick={() => setAiSuggestion(null)}>
                  <X className="w-3.5 h-3.5" /> Dismiss
                </Button>
              </div>
            </div>
          )}
        </div>
      )}

      {sectionId === 'experience' && (
        <div id="section-experience" className="space-y-4">
          {(data.experience || []).map((exp, idx) => {
            const bullets = parseBullets(exp.description);
            const unquantified = bullets.filter((b) => !/\d/.test(b)).length;
            return (
              <div key={idx} className="rounded-[14px] border-2 border-ink bg-paper p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-display text-xs font-bold uppercase tracking-wider text-ink">
                    Role #{idx + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeArrayItem('experience', idx)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-danger hover:underline min-h-[36px] px-2"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Remove
                  </button>
                </div>

                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-ink mb-1">Job Title</label>
                    <input
                      type="text"
                      value={exp.position || ''}
                      onChange={(e) => updateArrayItem('experience', idx, 'position', e.target.value)}
                      placeholder="Software Engineer Intern"
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-ink mb-1">Company</label>
                    <input
                      type="text"
                      value={exp.company || ''}
                      onChange={(e) => updateArrayItem('experience', idx, 'company', e.target.value)}
                      placeholder="FinStack Technologies"
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-ink mb-1">Location</label>
                    <input
                      type="text"
                      value={exp.location || ''}
                      onChange={(e) => updateArrayItem('experience', idx, 'location', e.target.value)}
                      placeholder="Bengaluru, Karnataka"
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-ink mb-1">Dates (Mon YYYY – Present)</label>
                    <input
                      type="text"
                      value={exp.duration || ''}
                      onChange={(e) => updateArrayItem('experience', idx, 'duration', e.target.value)}
                      placeholder="Jan 2024 – Jun 2024"
                      className={INPUT_CLASS}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between gap-2 mb-1 flex-wrap">
                    <label className="text-xs font-bold text-ink">Achievement Bullets (3–6 bullets)</label>
                    <Button
                      size="sm"
                      variant="primary"
                      onClick={() => requestAiHelp('experience', idx)}
                      disabled={aiLoading === `experience-${idx}`}
                    >
                      {aiLoading === `experience-${idx}` ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
                      Generate bullets
                    </Button>
                  </div>
                  <textarea
                    rows={4}
                    value={exp.description || ''}
                    onChange={(e) => updateArrayItem('experience', idx, 'description', e.target.value)}
                    placeholder="• Built 8 reusable React components, reducing page load time by 35%"
                    className={TEXTAREA_CLASS}
                  />
                  <div className="mt-2 space-y-1.5">
                    <p className="text-[11px] text-ink-muted">Start with an action verb (click to insert):</p>
                    <div className="flex flex-wrap gap-1.5">
                      {QUICK_VERBS.map((v) => (
                        <button
                          key={v}
                          type="button"
                          onClick={() => insertVerbIntoExperience(idx, v)}
                          className="px-2.5 py-1 rounded-[8px] border border-ink bg-white text-[11px] font-semibold text-ink hover:bg-tag cursor-pointer"
                        >
                          + {v}
                        </button>
                      ))}
                    </div>
                    {bullets.length > 0 && unquantified > 0 && (
                      <p className="text-[11px] font-semibold text-warn">
                        {unquantified} bullet{unquantified > 1 ? 's' : ''} missing a number — add a result (%, ₹, time saved, users).
                      </p>
                    )}
                  </div>
                </div>

                {aiSuggestion?.target === 'experience' && aiSuggestion.index === idx && (
                  <div className="rounded-[12px] border-2 border-ink bg-white p-3 space-y-2">
                    <p className="text-xs font-bold text-navy">AI Bullet Suggestions</p>
                    <textarea
                      rows={4}
                      value={aiSuggestion.text}
                      onChange={(e) => setAiSuggestion({ ...aiSuggestion, text: e.target.value })}
                      className={TEXTAREA_CLASS}
                    />
                    <div className="flex gap-2">
                      <Button size="sm" variant="primary" onClick={applyAiSuggestion}>
                        <Check className="w-3.5 h-3.5" /> Accept
                      </Button>
                      <Button size="sm" variant="secondary" onClick={() => setAiSuggestion(null)}>
                        <X className="w-3.5 h-3.5" /> Dismiss
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}

          <Button
            variant="secondary"
            className="w-full"
            onClick={() => addArrayItem('experience', { position: '', company: '', location: '', duration: '', description: '' })}
          >
            <Plus className="w-4 h-4" /> Add Work Experience
          </Button>
        </div>
      )}

      {sectionId === 'skills' && (
        <div id="section-skills" className="space-y-4">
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
              placeholder="Type a skill and press Enter (e.g., React, SQL)"
              aria-label="Add skill"
              className={INPUT_CLASS}
            />
            <Button
              variant="primary"
              onClick={() => {
                addSkill(skillInput);
                setSkillInput('');
              }}
            >
              Add
            </Button>
          </div>

          {(data.skills || []).length > 0 && (
            <div className="flex flex-wrap gap-2">
              {data.skills.map((skill, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border-[1.5px] border-ink bg-paper text-xs font-semibold text-ink"
                >
                  {skill}
                  <button
                    type="button"
                    onClick={() => removeSkill(idx)}
                    aria-label={`Remove ${skill}`}
                    className="text-ink-muted hover:text-danger"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              ))}
            </div>
          )}

          {(() => {
            const suggestions = getSuggestedSkills(
              data.targetRole || data.personal?.jobTitle,
              jdMissingKeywords
            ).filter((s) => !(data.skills || []).some((ex) => ex.toLowerCase() === s.toLowerCase()));
            if (suggestions.length === 0) return null;
            return (
              <div className="pt-2 border-t border-ink/15">
                <p className="text-xs font-bold text-ink-muted mb-2">Suggested skills (click to add):</p>
                <div className="flex flex-wrap gap-1.5">
                  {suggestions.slice(0, 10).map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => addSkill(s)}
                      className="px-2.5 py-1 rounded-[8px] border border-ink bg-white text-xs font-medium text-ink hover:bg-tag min-h-[32px] cursor-pointer"
                    >
                      + {s}
                    </button>
                  ))}
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {sectionId === 'education' && (
        <div id="section-education" className="space-y-4">
          {(data.education || []).map((edu, idx) => (
            <div key={idx} className="rounded-[14px] border-2 border-ink bg-paper p-4 space-y-3">
              <div className="flex justify-between items-center">
                <span className="font-display text-xs font-bold uppercase text-ink">Education #{idx + 1}</span>
                <button
                  type="button"
                  onClick={() => removeArrayItem('education', idx)}
                  className="text-xs font-semibold text-danger hover:underline min-h-[36px] px-2 flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Remove
                </button>
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-ink mb-1">Degree / Program</label>
                  <input
                    type="text"
                    value={edu.degree || ''}
                    onChange={(e) => updateArrayItem('education', idx, 'degree', e.target.value)}
                    placeholder="B.Tech in Computer Science"
                    className={INPUT_CLASS}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-ink mb-1">School / University</label>
                  <input
                    type="text"
                    value={edu.school || ''}
                    onChange={(e) => updateArrayItem('education', idx, 'school', e.target.value)}
                    placeholder="National Institute of Technology"
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-ink mb-1">Dates (Mon YYYY – Mon YYYY)</label>
                  <input
                    type="text"
                    value={edu.year || ''}
                    onChange={(e) => updateArrayItem('education', idx, 'year', e.target.value)}
                    placeholder="Aug 2020 – May 2024"
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-ink mb-1">GPA (optional)</label>
                  <input
                    type="text"
                    value={edu.gpa || ''}
                    onChange={(e) => updateArrayItem('education', idx, 'gpa', e.target.value)}
                    placeholder="8.7 / 10.0"
                    className={INPUT_CLASS}
                  />
                </div>
              </div>
            </div>
          ))}
          <Button
            variant="secondary"
            className="w-full"
            onClick={() => addArrayItem('education', { degree: '', school: '', year: '', gpa: '' })}
          >
            <Plus className="w-4 h-4" /> Add Education
          </Button>
        </div>
      )}

      {sectionId === 'projects' && (
        <div id="section-projects" className="space-y-4">
          {(data.projects || []).map((proj, idx) => (
            <div key={idx} className="rounded-[14px] border-2 border-ink bg-paper p-4 space-y-3">
              <div className="flex justify-between items-center">
                <span className="font-display text-xs font-bold uppercase text-ink">Project #{idx + 1}</span>
                <button
                  type="button"
                  onClick={() => removeArrayItem('projects', idx)}
                  className="text-xs font-semibold text-danger hover:underline min-h-[36px] px-2 flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Remove
                </button>
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-ink mb-1">Project Name</label>
                  <input
                    type="text"
                    value={proj.name || ''}
                    onChange={(e) => updateArrayItem('projects', idx, 'name', e.target.value)}
                    placeholder="TrackFlow — Issue Tracker"
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-ink mb-1">Tech Stack / Role</label>
                  <input
                    type="text"
                    value={proj.role || ''}
                    onChange={(e) => updateArrayItem('projects', idx, 'role', e.target.value)}
                    placeholder="React, Node.js, PostgreSQL"
                    className={INPUT_CLASS}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-ink mb-1">Dates (Mon YYYY)</label>
                  <input
                    type="text"
                    value={proj.year || ''}
                    onChange={(e) => updateArrayItem('projects', idx, 'year', e.target.value)}
                    placeholder="Feb 2024 – Apr 2024"
                    className={INPUT_CLASS}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-ink mb-1">Description / Impact</label>
                  <textarea
                    rows={3}
                    value={proj.description || ''}
                    onChange={(e) => updateArrayItem('projects', idx, 'description', e.target.value)}
                    placeholder="Built a Kanban tracker handling 500+ concurrent events."
                    className={TEXTAREA_CLASS}
                  />
                </div>
              </div>
            </div>
          ))}
          <Button
            variant="secondary"
            className="w-full"
            onClick={() => addArrayItem('projects', { name: '', role: '', year: '', description: '' })}
          >
            <Plus className="w-4 h-4" /> Add Project
          </Button>
        </div>
      )}

      {sectionId === 'certifications' && (
        <div id="section-certifications" className="space-y-3">
          {(data.certifications || []).map((cert, idx) => (
            <div key={idx} className="rounded-[12px] border-2 border-ink bg-paper p-3 grid sm:grid-cols-3 gap-2.5 items-end">
              <div>
                <label className="block text-xs font-bold text-ink mb-1">Certification</label>
                <input
                  type="text"
                  value={cert.name || ''}
                  onChange={(e) => updateArrayItem('certifications', idx, 'name', e.target.value)}
                  placeholder="AWS Cloud Practitioner"
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-ink mb-1">Issuer</label>
                <input
                  type="text"
                  value={cert.issuer || ''}
                  onChange={(e) => updateArrayItem('certifications', idx, 'issuer', e.target.value)}
                  placeholder="Amazon Web Services"
                  className={INPUT_CLASS}
                />
              </div>
              <div className="flex gap-2">
                <div className="flex-1">
                  <label className="block text-xs font-bold text-ink mb-1">Date</label>
                  <input
                    type="text"
                    value={cert.year || ''}
                    onChange={(e) => updateArrayItem('certifications', idx, 'year', e.target.value)}
                    placeholder="Mar 2024"
                    className={INPUT_CLASS}
                  />
                </div>
                <button
                  type="button"
                  onClick={() => removeArrayItem('certifications', idx)}
                  aria-label="Remove certification"
                  className="min-h-[44px] px-2.5 text-danger"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
          <Button
            variant="secondary"
            className="w-full"
            onClick={() => addArrayItem('certifications', { name: '', issuer: '', year: '' })}
          >
            <Plus className="w-4 h-4" /> Add Certification
          </Button>
        </div>
      )}

      {sectionId === 'languages' && (
        <div id="section-languages" className="space-y-3">
          {(data.languages || []).map((lang, idx) => (
            <div key={idx} className="flex gap-2 items-center">
              <input
                type="text"
                value={lang.name || ''}
                onChange={(e) => updateArrayItem('languages', idx, 'name', e.target.value)}
                placeholder="English"
                className={INPUT_CLASS}
              />
              <input
                type="text"
                value={lang.proficiency || ''}
                onChange={(e) => updateArrayItem('languages', idx, 'proficiency', e.target.value)}
                placeholder="Fluent / Native"
                className={INPUT_CLASS}
              />
              <button
                type="button"
                onClick={() => removeArrayItem('languages', idx)}
                aria-label="Remove language"
                className="min-h-[44px] px-2.5 text-danger"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
          <Button
            variant="secondary"
            className="w-full"
            onClick={() => addArrayItem('languages', { name: '', proficiency: '' })}
          >
            <Plus className="w-4 h-4" /> Add Language
          </Button>
        </div>
      )}

      {sectionId === 'awards' && (
        <div id="section-awards" className="space-y-3">
          {(data.awards || []).map((award, idx) => (
            <div key={idx} className="rounded-[12px] border-2 border-ink bg-paper p-3 grid sm:grid-cols-3 gap-2.5 items-end">
              <div>
                <label className="block text-xs font-bold text-ink mb-1">Award Title</label>
                <input
                  type="text"
                  value={award.title || ''}
                  onChange={(e) => updateArrayItem('awards', idx, 'title', e.target.value)}
                  placeholder="Smart India Hackathon Finalist"
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-ink mb-1">Issuer</label>
                <input
                  type="text"
                  value={award.issuer || ''}
                  onChange={(e) => updateArrayItem('awards', idx, 'issuer', e.target.value)}
                  placeholder="Ministry of Education"
                  className={INPUT_CLASS}
                />
              </div>
              <div className="flex gap-2">
                <div className="flex-1">
                  <label className="block text-xs font-bold text-ink mb-1">Date</label>
                  <input
                    type="text"
                    value={award.year || ''}
                    onChange={(e) => updateArrayItem('awards', idx, 'year', e.target.value)}
                    placeholder="Dec 2023"
                    className={INPUT_CLASS}
                  />
                </div>
                <button
                  type="button"
                  onClick={() => removeArrayItem('awards', idx)}
                  aria-label="Remove award"
                  className="min-h-[44px] px-2.5 text-danger"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
          <Button
            variant="secondary"
            className="w-full"
            onClick={() => addArrayItem('awards', { title: '', issuer: '', year: '' })}
          >
            <Plus className="w-4 h-4" /> Add Award
          </Button>
        </div>
      )}
    </Card>
  );
}
