import { DEFAULT_SECTION_ORDER, FRESHER_SECTION_ORDER } from './resume-model.js';

export const ATS_SAFE_COLORS = [
  { id: 'navy', label: 'Deep Navy', value: '#1F3864' },
  { id: 'slate', label: 'Dark Slate', value: '#1E293B' },
  { id: 'burgundy', label: 'Burgundy', value: '#7F1D1D' },
  { id: 'forest', label: 'Forest Green', value: '#14532D' },
  { id: 'charcoal', label: 'Charcoal', value: '#27272A' },
];

export const VISUAL_COLORS = [
  ...ATS_SAFE_COLORS,
  { id: 'ocean', label: 'Ocean Blue', value: '#0369A1' },
  { id: 'indigo', label: 'Indigo', value: '#4338CA' },
  { id: 'teal', label: 'Teal', value: '#0F766E' },
];

export const TEMPLATES = [
  {
    id: 'harvard-classic',
    name: 'Harvard Classic',
    isATS: true,
    badge: 'ATS-Safe',
    bestFor: 'Academia, law, banking, government, and PSU applications.',
    professions: ['Executive', 'Operations'],
    fontFamily: 'Georgia',
    cssFont: 'Georgia, "Times New Roman", serif',
    accentColor: '#1F3864',
    headingStyle: 'ruled-uppercase',
    nameStyle: 'centered',
    density: 'comfortable',
    bodyPt: 10.5,
    namePt: 22,
    headingPt: 11.5,
    marginMm: 15,
    lineHeight: 1.35,
    skillsMode: 'inline',
    showCoreCompetencies: false,
    sectionOrder: DEFAULT_SECTION_ORDER,
  },
  {
    id: 'corporate-sans',
    name: 'Corporate Sans',
    isATS: true,
    badge: 'ATS-Safe',
    bestFor: 'General corporate, operations, HR, and administration.',
    professions: ['Operations', 'Sales & Marketing'],
    fontFamily: 'Arial',
    cssFont: 'Arial, Helvetica, sans-serif',
    accentColor: '#1F3864',
    headingStyle: 'small-caps-border',
    nameStyle: 'left',
    density: 'comfortable',
    bodyPt: 10.5,
    namePt: 22,
    headingPt: 11.5,
    marginMm: 15,
    lineHeight: 1.35,
    skillsMode: 'inline',
    showCoreCompetencies: false,
    sectionOrder: DEFAULT_SECTION_ORDER,
  },
  {
    id: 'tech-minimal',
    name: 'Tech Minimal',
    isATS: true,
    badge: 'ATS-Safe',
    bestFor: 'Software engineering, IT, and data roles with grouped skills.',
    professions: ['IT/Software', 'Fresher'],
    fontFamily: 'Calibri',
    cssFont: 'Calibri, Arial, sans-serif',
    accentColor: '#1F3864',
    headingStyle: 'ruled-uppercase',
    nameStyle: 'left',
    density: 'compact',
    bodyPt: 10,
    namePt: 21,
    headingPt: 11,
    marginMm: 13,
    lineHeight: 1.25,
    skillsMode: 'grouped',
    showCoreCompetencies: false,
    sectionOrder: DEFAULT_SECTION_ORDER,
  },
  {
    id: 'fresher-first',
    name: 'Fresher First',
    isATS: true,
    badge: 'ATS-Safe',
    bestFor: 'Students, freshers, and interns — promotes Education & Projects.',
    professions: ['Fresher', 'IT/Software'],
    fontFamily: 'Calibri',
    cssFont: 'Calibri, Arial, sans-serif',
    accentColor: '#1F3864',
    headingStyle: 'ruled-uppercase',
    nameStyle: 'left',
    density: 'comfortable',
    bodyPt: 10.5,
    namePt: 21,
    headingPt: 11.5,
    marginMm: 14,
    lineHeight: 1.3,
    skillsMode: 'inline',
    showCoreCompetencies: false,
    sectionOrder: FRESHER_SECTION_ORDER,
  },
  {
    id: 'executive-ats',
    name: 'Executive ATS',
    isATS: true,
    badge: 'ATS-Safe',
    bestFor: '8+ years experience, managers, and senior leadership.',
    professions: ['Executive', 'Operations'],
    fontFamily: 'Cambria',
    cssFont: 'Cambria, Georgia, serif',
    accentColor: '#1F3864',
    headingStyle: 'ruled-uppercase',
    nameStyle: 'centered',
    density: 'comfortable',
    bodyPt: 10.5,
    namePt: 24,
    headingPt: 12,
    marginMm: 16,
    lineHeight: 1.35,
    skillsMode: 'inline',
    showCoreCompetencies: true,
    sectionOrder: DEFAULT_SECTION_ORDER,
  },
  {
    id: 'compact-one-page',
    name: 'Compact One-Page',
    isATS: true,
    badge: 'ATS-Safe',
    bestFor: 'Dense careers that must fit cleanly onto one single page.',
    professions: ['IT/Software', 'Sales & Marketing', 'Operations'],
    fontFamily: 'Arial',
    cssFont: 'Arial, Helvetica, sans-serif',
    accentColor: '#1F3864',
    headingStyle: 'ruled-uppercase',
    nameStyle: 'left',
    density: 'compact',
    bodyPt: 10,
    namePt: 20,
    headingPt: 11,
    marginMm: 12,
    lineHeight: 1.18,
    skillsMode: 'inline',
    showCoreCompetencies: false,
    sectionOrder: DEFAULT_SECTION_ORDER,
  },
  {
    id: 'modern-sidebar',
    name: 'Modern Sidebar',
    isATS: false,
    badge: 'Visual',
    bestFor: 'Direct email, portfolio, or walk-in interviews (not for ATS portals).',
    professions: ['Sales & Marketing', 'IT/Software'],
    fontFamily: 'Arial',
    cssFont: 'Inter, Arial, sans-serif',
    accentColor: '#1F3864',
    headingStyle: 'visual-sidebar',
    nameStyle: 'left',
    density: 'comfortable',
    bodyPt: 10,
    namePt: 22,
    headingPt: 11,
    marginMm: 12,
    lineHeight: 1.3,
    skillsMode: 'bars',
    showCoreCompetencies: false,
    sectionOrder: DEFAULT_SECTION_ORDER,
  },
  {
    id: 'creative-studio',
    name: 'Creative Studio',
    isATS: false,
    badge: 'Visual',
    bestFor: 'Design and media roles shared directly with a human.',
    professions: ['Sales & Marketing', 'Fresher'],
    fontFamily: 'Arial',
    cssFont: 'Inter, Arial, sans-serif',
    accentColor: '#1F3864',
    headingStyle: 'visual-banner',
    nameStyle: 'left',
    density: 'comfortable',
    bodyPt: 10.5,
    namePt: 24,
    headingPt: 11.5,
    marginMm: 14,
    lineHeight: 1.35,
    skillsMode: 'tags',
    showCoreCompetencies: false,
    sectionOrder: DEFAULT_SECTION_ORDER,
  },
];

export const ATS_TEMPLATES = TEMPLATES.filter((t) => t.isATS);
export const VISUAL_TEMPLATES = TEMPLATES.filter((t) => !t.isATS);

export function getTemplateById(id) {
  return TEMPLATES.find((t) => t.id === id) || TEMPLATES[0];
}

export function resolveTemplateConfig(templateId, styleOverrides = {}) {
  const base = getTemplateById(templateId);
  const density = styleOverrides.density || base.density;
  const isCompact = density === 'compact';

  const bodyPt = Math.max(10, isCompact ? Math.min(base.bodyPt, 10) : Math.max(base.bodyPt, 10.5));
  const lineHeight = isCompact ? Math.min(base.lineHeight, 1.22) : Math.max(base.lineHeight, 1.35);
  const marginMm = isCompact ? Math.max(12, base.marginMm - 2) : Math.max(14, base.marginMm);

  const allowedColors = (base.isATS ? ATS_SAFE_COLORS : VISUAL_COLORS).map((c) => c.value);
  const accentColor =
    styleOverrides.accentColor && allowedColors.includes(styleOverrides.accentColor)
      ? styleOverrides.accentColor
      : styleOverrides.accentColor && !base.isATS
        ? styleOverrides.accentColor
        : base.accentColor;

  return {
    ...base,
    density,
    bodyPt,
    lineHeight,
    marginMm,
    accentColor,
  };
}

export function groupSkillsForTech(skills = []) {
  const langSet = new Set([
    'javascript', 'typescript', 'python', 'java', 'c', 'c++', 'c#', 'go', 'rust', 'ruby',
    'php', 'swift', 'kotlin', 'sql', 'html', 'css', 'scala', 'r', 'bash', 'shell',
  ]);
  const frameworkSet = new Set([
    'react', 'next.js', 'nextjs', 'vue', 'angular', 'node.js', 'nodejs', 'express', 'express.js',
    'django', 'flask', 'fastapi', 'spring', 'spring boot', 'tailwind', 'tailwind css', 'redux',
    'graphql', 'rest apis', 'jest', 'vitest', 'cypress', 'playwright',
  ]);
  const toolsSet = new Set([
    'git', 'github', 'docker', 'kubernetes', 'aws', 'azure', 'gcp', 'postgresql', 'postgres',
    'mysql', 'mongodb', 'redis', 'linux', 'ci/cd', 'github actions', 'terraform', 'figma', 'jira',
  ]);

  const groups = {
    Languages: [],
    'Frameworks & Libraries': [],
    'Tools & Platforms': [],
    Other: [],
  };

  for (const raw of skills) {
    const skill = String(raw || '').trim();
    if (!skill) continue;
    const lower = skill.toLowerCase();
    if (langSet.has(lower)) {
      groups.Languages.push(skill);
    } else if (frameworkSet.has(lower)) {
      groups['Frameworks & Libraries'].push(skill);
    } else if (toolsSet.has(lower)) {
      groups['Tools & Platforms'].push(skill);
    } else {
      groups.Other.push(skill);
    }
  }

  return Object.entries(groups).filter(([, list]) => list.length > 0);
}
