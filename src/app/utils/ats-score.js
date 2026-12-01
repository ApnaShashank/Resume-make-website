import { resolveTemplateConfig } from '../data/templates.js';
import { estimatePageCount, parseBullets } from '../data/resume-model.js';

export const SCORE_DISCLAIMER =
  "This score checks formatting and content rules that ATS systems use. No checker can guarantee selection — the employer's system and the recruiter decide.";

export const ACTION_VERBS = [
  'accelerated', 'achieved', 'architected', 'automated', 'built', 'championed',
  'collaborated', 'consolidated', 'coordinated', 'created', 'cut', 'decreased',
  'delivered', 'deployed', 'designed', 'developed', 'devised', 'directed',
  'doubled', 'drove', 'eliminated', 'enabled', 'engineered', 'established',
  'evaluated', 'exceeded', 'executed', 'expanded', 'expedited', 'facilitated',
  'formulated', 'generated', 'grew', 'guided', 'headed', 'identified',
  'implemented', 'improved', 'increased', 'initiated', 'innovated', 'integrated',
  'launched', 'led', 'maintained', 'managed', 'mentored', 'migrated',
  'modernized', 'monitored', 'negotiated', 'optimized', 'orchestrated', 'organized',
  'overhauled', 'partnered', 'pioneered', 'planned', 'prepared', 'presented',
  'produced', 'programmed', 'projected', 'published', 'rebuilt', 'reduced',
  'refactored', 'refined', 'remediated', 'replaced', 'researched', 'resolved',
  'revamped', 'reviewed', 'scaled', 'scheduled', 'secured', 'shipped',
  'simplified', 'solved', 'spearheaded', 'standardized', 'streamlined', 'strengthened',
  'structured', 'supervised', 'supported', 'surpassed', 'tested', 'trained',
  'transformed', 'tripled', 'troubleshot', 'unified', 'upgraded', 'validated',
];

const ACTION_VERB_SET = new Set(ACTION_VERBS);

const SOFT_SKILL_FLUFF = new Set([
  'hardworking', 'team player', 'communication', 'leadership', 'problem solving',
  'time management', 'fast learner', 'self motivated', 'detail oriented', 'multitasking',
  'adaptability', 'work ethic', 'interpersonal skills', 'critical thinking',
]);

const SKILLS_DICTIONARY = [
  'javascript', 'typescript', 'python', 'java', 'c++', 'c#', 'go', 'rust', 'ruby', 'php', 'sql',
  'react', 'next.js', 'angular', 'vue', 'node.js', 'express', 'express.js', 'django', 'flask',
  'fastapi', 'spring boot', 'html', 'css', 'tailwind', 'tailwind css', 'redux', 'graphql',
  'rest', 'rest apis', 'postgresql', 'mysql', 'mongodb', 'redis', 'docker', 'kubernetes',
  'aws', 'azure', 'gcp', 'git', 'github', 'github actions', 'ci/cd', 'terraform', 'linux',
  'figma', 'jira', 'agile', 'scrum', 'seo', 'sem', 'google analytics', 'excel', 'power bi',
  'tableau', 'salesforce', 'hubspot', 'machine learning', 'deep learning', 'pandas', 'numpy',
  'tensorflow', 'pytorch', 'jest', 'cypress', 'playwright', 'unit testing', 'microservices',
];

const ACRONYM_PAIRS = [
  ['seo', 'search engine optimization'],
  ['sem', 'search engine marketing'],
  ['ci/cd', 'continuous integration'],
  ['ml', 'machine learning'],
  ['ai', 'artificial intelligence'],
  ['api', 'application programming interface'],
  ['aws', 'amazon web services'],
  ['gcp', 'google cloud platform'],
  ['sql', 'structured query language'],
  ['ui', 'user interface'],
  ['ux', 'user experience'],
  ['qa', 'quality assurance'],
  ['kpi', 'key performance indicator'],
  ['crm', 'customer relationship management'],
  ['erp', 'enterprise resource planning'],
  ['saas', 'software as a service'],
];

const STOPWORDS = new Set([
  'the', 'and', 'for', 'with', 'that', 'this', 'from', 'are', 'was', 'were', 'will', 'have',
  'has', 'had', 'not', 'but', 'you', 'your', 'our', 'we', 'they', 'their', 'about', 'into',
  'over', 'such', 'than', 'then', 'them', 'these', 'those', 'what', 'when', 'where', 'which',
  'who', 'whom', 'why', 'how', 'all', 'any', 'both', 'each', 'few', 'more', 'most', 'other',
  'some', 'can', 'could', 'should', 'would', 'may', 'might', 'must', 'able', 'work', 'working',
  'role', 'team', 'company', 'experience', 'years', 'year', 'including', 'strong', 'skills',
  'ability', 'knowledge', 'looking', 'join', 'build', 'using', 'based', 'across', 'within',
  'per', 'via', 'etc', 'job', 'description', 'responsibilities', 'requirements', 'qualifications',
  'preferred', 'required', 'plus', 'good', 'great', 'high', 'new', 'well', 'help', 'make',
]);

const MON_YYYY_SINGLE = /^(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+\d{4}$/;
const MON_YYYY_RANGE = /^(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+\d{4}\s*[-–]\s*((Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+\d{4}|Present)$/;

export function isConsistentMonYYYY(dateStr) {
  if (!dateStr || typeof dateStr !== 'string') return false;
  const trimmed = dateStr.trim();
  return MON_YYYY_SINGLE.test(trimmed) || MON_YYYY_RANGE.test(trimmed);
}

function estimateYearsExperience(experience = []) {
  let months = 0;
  const monthIdx = { jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5, jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11 };
  const now = new Date();
  for (const exp of experience) {
    const d = (exp.duration || '').trim();
    const parts = d.split(/[-–]/).map((s) => s.trim());
    if (parts.length === 2) {
      const m1 = parts[0].match(/^(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+(\d{4})$/i);
      const m2 = parts[1].match(/^(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+(\d{4})$/i);
      if (m1) {
        const start = new Date(Number(m1[2]), monthIdx[m1[1].toLowerCase()], 1);
        const end = m2
          ? new Date(Number(m2[2]), monthIdx[m2[1].toLowerCase()], 1)
          : /present/i.test(parts[1])
            ? now
            : start;
        const diff = (end.getFullYear() - start.getFullYear()) * 12 + (end.getMonth() - start.getMonth()) + 1;
        if (diff > 0) months += diff;
      }
    }
  }
  return months / 12;
}

export function extractJDKeywords(jdText) {
  if (!jdText || !jdText.trim()) return [];
  const lower = jdText.toLowerCase();

  // Identify requirements section for critical weighting
  const reqMatch = lower.match(/(?:requirements|qualifications|what you'll bring|must have|skills required)[\s\S]{0,1800}/i);
  const reqText = reqMatch ? reqMatch[0] : '';

  const counts = new Map();

  // 1. Dictionary phrase matches first (supports multi-word terms like "tailwind css", "rest apis")
  for (const term of SKILLS_DICTIONARY) {
    const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(?<![a-z0-9])${escaped}(?![a-z0-9])`, 'gi');
    const matches = lower.match(regex);
    if (matches && matches.length > 0) {
      counts.set(term, (counts.get(term) || 0) + matches.length * 2);
    }
  }

  // 2. Tokenize remaining words
  const tokens = lower
    .replace(/[^a-z0-9+#./\s-]/g, ' ')
    .split(/\s+/)
    .map((t) => t.replace(/^[-./]+|[-./]+$/g, ''))
    .filter((t) => t.length >= 2 && !STOPWORDS.has(t) && !/^\d+$/.test(t));

  for (const tok of tokens) {
    counts.set(tok, (counts.get(tok) || 0) + 1);
  }

  const ranked = Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 30)
    .map(([term, freq]) => {
      const inReq = reqText.includes(term);
      const isCritical = inReq || freq >= 3;
      return { term, freq, isCritical };
    });

  return ranked;
}

function resumeContainsTerm(resumeTextLower, term) {
  const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const directRegex = new RegExp(`(?<![a-z0-9])${escaped}(?![a-z0-9])`, 'i');
  if (directRegex.test(resumeTextLower)) return true;

  for (const [shortForm, longForm] of ACRONYM_PAIRS) {
    if (term === shortForm && resumeTextLower.includes(longForm)) return true;
    if (term === longForm && directRegex.test(resumeTextLower.replace(longForm, shortForm))) return true;
    if (term === longForm) {
      const shortRegex = new RegExp(`(?<![a-z0-9])${shortForm}(?![a-z0-9])`, 'i');
      if (shortRegex.test(resumeTextLower)) return true;
    }
  }
  return false;
}

export function computeATSScore(data, templateId = 'harvard-classic', jobDescription = '', styleOverrides = {}) {
  const config = resolveTemplateConfig(templateId, styleOverrides);
  const p = data?.personal || {};
  const issues = [];

  const addIssue = (id, severity, title, explanation, pointsLost, fieldId, section) => {
    if (pointsLost <= 0) return;
    issues.push({
      id,
      severity,
      title,
      explanation,
      pointsLost: Math.round(pointsLost * 10) / 10,
      fieldId,
      section,
    });
  };

  /* ---------------- 1. Format & Parseability (30 pts) ---------------- */
  let formatPts = 0;

  // 1a. ATS-Safe template (8 pts)
  if (config.isATS) {
    formatPts += 8;
  } else {
    addIssue(
      'visual-template',
      'critical',
      'Visual template selected',
      `${config.name} uses multi-column or banner styling that ATS parsers can scramble. Switch to an ATS-Safe template for job portals.`,
      8,
      'template-selector',
      'template'
    );
  }

  // 1b. Contact block complete (8 pts)
  let contactPts = 0;
  if (p.fullName?.trim()) contactPts += 2;
  else addIssue('missing-name', 'critical', 'Missing full name', 'Add your full name at the top of the resume.', 2, 'field-fullName', 'personal');

  const hasValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test((p.email || '').trim());
  if (hasValidEmail) contactPts += 2;
  else addIssue('missing-email', 'critical', 'Missing or invalid email', 'Add a professional email address.', 2, 'field-email', 'personal');

  if (p.phone?.trim() && p.phone.replace(/\D/g, '').length >= 7) contactPts += 1.5;
  else addIssue('missing-phone', 'improvement', 'Missing phone number', 'Include a reachable phone number.', 1.5, 'field-phone', 'personal');

  if (p.address?.trim()) contactPts += 1.5;
  else addIssue('missing-city', 'improvement', 'Missing city/location', 'Add your city and state (no full street address needed).', 1.5, 'field-address', 'personal');

  if (p.website?.trim()) contactPts += 1;
  else addIssue('missing-link', 'improvement', 'No LinkedIn or portfolio link', 'Add a LinkedIn profile or portfolio URL.', 1, 'field-website', 'personal');

  formatPts += contactPts;

  // 1c. Standard headings present (6 pts)
  const hasAnySection =
    Boolean(p.summary?.trim()) ||
    (data?.experience?.length || 0) > 0 ||
    (data?.education?.length || 0) > 0 ||
    (data?.skills?.length || 0) > 0;
  if (hasAnySection) {
    formatPts += 6;
  } else {
    addIssue('empty-resume', 'critical', 'Resume has no content sections', 'Fill in your summary, experience, education, and skills.', 6, 'field-summary', 'summary');
  }

  // 1d. Consistent Mon YYYY dates (4 pts)
  const datedStrings = [
    ...(data?.experience || []).map((e) => e.duration).filter((v) => v?.trim()),
    ...(data?.education || []).map((e) => e.year).filter((v) => v?.trim()),
    ...(data?.projects || []).map((pr) => pr.year).filter((v) => v?.trim()),
    ...(data?.certifications || []).map((c) => c.year).filter((v) => v?.trim()),
  ];
  if (datedStrings.length > 0) {
    const validCount = datedStrings.filter(isConsistentMonYYYY).length;
    const ratio = validCount / datedStrings.length;
    const datePts = Math.round(ratio * 4 * 10) / 10;
    formatPts += datePts;
    if (ratio < 1) {
      addIssue(
        'date-format',
        'improvement',
        'Use consistent "Mon YYYY" dates',
        `Format all dates as "Jan 2024 – Present" or "May 2024" (${validCount}/${datedStrings.length} entries match).`,
        4 - datePts,
        'section-experience',
        'experience'
      );
    }
  } else {
    addIssue('no-dates', 'improvement', 'No dates on entries', 'Add dates in "Mon YYYY" format to experience and education.', 4, 'section-experience', 'experience');
  }

  // 1e. Page length fits experience (4 pts)
  const pages = estimatePageCount(data, config);
  const yearsExp = estimateYearsExperience(data?.experience || []);
  const maxAllowedPages = yearsExp >= 8 ? 2 : 1;
  if (pages <= maxAllowedPages) {
    formatPts += 4;
  } else {
    addIssue(
      'page-length',
      'improvement',
      `Resume is ${pages} pages (target ≤${maxAllowedPages})`,
      yearsExp < 8
        ? 'Keep your resume to 1 page when under 8 years of experience. Trim older bullets or use Compact density.'
        : 'Keep executive resumes to at most 2 pages.',
      4,
      'template-density',
      'template'
    );
  }

  /* ---------------- 2. Content Quality (30 pts) ---------------- */
  let contentPts = 0;

  // 2a. Summary 150-400 chars (6 pts)
  const summary = (p.summary || '').trim();
  if (summary.length >= 150 && summary.length <= 400) {
    contentPts += 6;
  } else if (summary.length > 0) {
    contentPts += 3;
    addIssue(
      'summary-length',
      'improvement',
      summary.length < 150 ? 'Summary is too short' : 'Summary is too long',
      `Aim for 150–400 characters in Professional Summary (currently ${summary.length}).`,
      3,
      'field-summary',
      'summary'
    );
  } else {
    addIssue('missing-summary', 'critical', 'Missing Professional Summary', 'Write a concise 2–3 sentence summary (150–400 chars) tailored to your target role.', 6, 'field-summary', 'summary');
  }

  // Gather all experience bullets
  const expEntries = (data?.experience || []).filter((e) => e.position?.trim() || e.company?.trim() || e.description?.trim());
  const allExpBullets = expEntries.flatMap((e) => parseBullets(e.description));
  const projBullets = (data?.projects || []).flatMap((pr) => parseBullets(pr.description));
  const allBullets = [...allExpBullets, ...projBullets];

  // 2b. Every experience entry has 3-6 bullets (8 pts)
  if (expEntries.length > 0) {
    const wellBulleted = expEntries.filter((e) => {
      const c = parseBullets(e.description).length;
      return c >= 3 && c <= 6;
    }).length;
    const bulletCoverage = wellBulleted / expEntries.length;
    const pts = Math.round(bulletCoverage * 8 * 10) / 10;
    contentPts += pts;
    if (bulletCoverage < 1) {
      addIssue(
        'bullet-count',
        'improvement',
        'Aim for 3–6 bullets per role',
        `${wellBulleted} of ${expEntries.length} experience entries have 3–6 bullets.`,
        8 - pts,
        'section-experience',
        'experience'
      );
    }
  } else if ((data?.projects || []).length > 0) {
    // Fresher with projects but no formal experience gets partial credit if projects have descriptions
    const projWithDesc = (data.projects || []).filter((pr) => (pr.description || '').trim().length > 30).length;
    const pts = projWithDesc >= 2 ? 5 : 2;
    contentPts += pts;
    addIssue(
      'no-experience',
      'improvement',
      'No work experience or internships listed',
      'Add internships, freelance work, or part-time roles with 3–6 bullets each if available.',
      8 - pts,
      'section-experience',
      'experience'
    );
  } else {
    addIssue('no-exp-bullets', 'critical', 'No experience bullets', 'Add Work Experience or Projects with clear bullet points.', 8, 'section-experience', 'experience');
  }

  // 2c. >=60% bullets start with strong action verb (6 pts)
  if (allBullets.length > 0) {
    const verbHits = allBullets.filter((b) => {
      const firstWord = b.split(/\s+/)[0]?.toLowerCase().replace(/[^a-z]/g, '');
      return ACTION_VERB_SET.has(firstWord);
    }).length;
    const verbRatio = verbHits / allBullets.length;
    const verbPts = verbRatio >= 0.6 ? 6 : Math.round((verbRatio / 0.6) * 6 * 10) / 10;
    contentPts += verbPts;
    if (verbRatio < 0.6) {
      addIssue(
        'action-verbs',
        'improvement',
        'Start more bullets with strong action verbs',
        `${Math.round(verbRatio * 100)}% of bullets start with an action verb (target ≥60%). Use verbs like Built, Led, Reduced, Automated.`,
        6 - verbPts,
        'section-experience',
        'experience'
      );
    }

    // 2d. >=40% bullets contain quantified result (6 pts)
    const quantHits = allBullets.filter((b) => /(\d+%|\d+\+|₹\s*\d+|\$\s*\d+|\b\d+(?:\.\d+)?\s*(?:x|ms|s|sec|hrs|hours|days|weeks|months|users|clients|merchants|students|requests|k|m)\b|\d+)/i.test(b)).length;
    const quantRatio = quantHits / allBullets.length;
    const quantPts = quantRatio >= 0.4 ? 6 : Math.round((quantRatio / 0.4) * 6 * 10) / 10;
    contentPts += quantPts;
    if (quantRatio < 0.4) {
      addIssue(
        'quantified-bullets',
        'improvement',
        'Quantify more achievements with numbers',
        `${Math.round(quantRatio * 100)}% of bullets include metrics (target ≥40%). Add %, ₹/$, time saved, or scale.`,
        6 - quantPts,
        'section-experience',
        'experience'
      );
    }
  } else {
    addIssue('missing-bullets-metrics', 'critical', 'Add achievement bullets', 'Write bullets starting with action verbs and measurable results.', 12, 'section-experience', 'experience');
  }

  // 2e. No first-person pronouns (2 pts)
  const narrativeText = `${summary}\n${allBullets.join('\n')}`;
  const hasPronouns = /\b(I|me|my|mine|we|our|ours)\b/i.test(narrativeText);
  if (!hasPronouns && narrativeText.trim().length > 0) {
    contentPts += 2;
  } else if (hasPronouns) {
    addIssue(
      'first-person-pronouns',
      'improvement',
      'Remove first-person pronouns (I, me, my, we)',
      'Resumes should use implied first person without "I", "my", or "we".',
      2,
      'field-summary',
      'summary'
    );
  }

  // 2f. No ALL-CAPS sentences or repeated "responsible for" filler (2 pts)
  const hasAllCapsSentence = narrativeText
    .split(/[.!?\n]/)
    .some((s) => {
      const letters = s.replace(/[^a-zA-Z]/g, '');
      return letters.length >= 20 && letters === letters.toUpperCase();
    });
  const responsibleMatches = (narrativeText.match(/responsible for/gi) || []).length;
  if (!hasAllCapsSentence && responsibleMatches <= 2 && narrativeText.trim().length > 0) {
    contentPts += 2;
  } else if (hasAllCapsSentence || responsibleMatches > 2) {
    addIssue(
      'style-red-flags',
      'improvement',
      'Avoid ALL-CAPS sentences or repetitive filler',
      hasAllCapsSentence
        ? 'Replace ALL-CAPS sentences with normal sentence case.'
        : 'Replace repeated "responsible for" phrases with direct action verbs.',
      2,
      'section-experience',
      'experience'
    );
  }

  /* ---------------- 3. Skills & Keywords (20 pts) ---------------- */
  let skillsPts = 0;
  const rawSkills = (data?.skills || []).map((s) => s.trim()).filter(Boolean);
  const specificSkills = rawSkills.filter((s) => !SOFT_SKILL_FLUFF.has(s.toLowerCase()));

  // 3a. 8-20 specific skills (8 pts)
  if (specificSkills.length >= 8 && specificSkills.length <= 20) {
    skillsPts += 8;
  } else if (specificSkills.length > 0) {
    const pts = specificSkills.length > 20 ? 6 : Math.round((specificSkills.length / 8) * 8 * 10) / 10;
    skillsPts += pts;
    addIssue(
      'skills-count',
      specificSkills.length < 4 ? 'critical' : 'improvement',
      specificSkills.length > 20 ? 'Trim skills list to 8–20 focused items' : 'Add 8–20 specific technical/role skills',
      `You currently have ${specificSkills.length} specific skills. Target 8–20 hard skills relevant to your role.`,
      8 - pts,
      'section-skills',
      'skills'
    );
  } else {
    addIssue('missing-skills', 'critical', 'Skills section is empty', 'Add 8–20 specific tools, languages, or domain skills.', 8, 'section-skills', 'skills');
  }

  // 3b. Skills appear inside experience/project bullets (6 pts)
  const bulletCorpus = allBullets.join(' ').toLowerCase();
  if (specificSkills.length > 0 && bulletCorpus.length > 0) {
    const overlapped = specificSkills.filter((sk) => bulletCorpus.includes(sk.toLowerCase())).length;
    const overlapRatio = overlapped / Math.min(specificSkills.length, 6);
    const pts = Math.min(6, Math.round(overlapRatio * 6 * 10) / 10);
    skillsPts += pts;
    if (pts < 6) {
      addIssue(
        'skills-in-bullets',
        'improvement',
        'Mention listed skills inside your bullets',
        `Only ${overlapped} of your listed skills appear in experience/project bullets. Back up skills with proof in bullets.`,
        6 - pts,
        'section-experience',
        'experience'
      );
    }
  } else {
    addIssue('skills-no-proof', 'improvement', 'Demonstrate skills in experience bullets', 'Reference your key skills naturally inside your bullet points.', 6, 'section-experience', 'experience');
  }

  // 3c. Target role set & summary mentions it (6 pts)
  const targetRole = (data?.targetRole || p.jobTitle || '').trim();
  if (targetRole) {
    skillsPts += 3;
    const roleWords = targetRole.toLowerCase().split(/\s+/).filter((w) => w.length > 2);
    const summaryLower = summary.toLowerCase();
    const mentionsRole =
      summaryLower.includes(targetRole.toLowerCase()) ||
      (roleWords.length > 0 && roleWords.every((w) => summaryLower.includes(w)));
    if (mentionsRole) {
      skillsPts += 3;
    } else {
      addIssue(
        'summary-missing-role',
        'improvement',
        'Mention your target role in your summary',
        `Include "${targetRole}" in your Professional Summary so ATS keyword matching sees it immediately.`,
        3,
        'field-summary',
        'summary'
      );
    }
  } else {
    addIssue('missing-target-role', 'critical', 'Set a Target Role', 'Enter the job title you are targeting (e.g., Software Engineer).', 6, 'field-targetRole', 'personal');
  }

  /* ---------------- 4. JD Keyword Match (20 pts or redistributed) ---------------- */
  const hasJD = Boolean(jobDescription && jobDescription.trim().length >= 20);
  let jdPts = 0;
  let jdAnalysis = { totalKeywords: 0, matchedKeywords: [], missingKeywords: [], matchPercent: 0 };

  if (hasJD) {
    const jdKeywords = extractJDKeywords(jobDescription);
    const fullResumeLower = [
      targetRole,
      p.fullName,
      p.jobTitle,
      summary,
      rawSkills.join(' '),
      ...(data?.experience || []).map((e) => `${e.position} ${e.company} ${e.description}`),
      ...(data?.projects || []).map((pr) => `${pr.name} ${pr.role} ${pr.description}`),
      ...(data?.education || []).map((ed) => `${ed.degree} ${ed.school}`),
      ...(data?.certifications || []).map((c) => `${c.name} ${c.issuer}`),
    ]
      .join(' ')
      .toLowerCase();

    const matchedKeywords = [];
    const missingKeywords = [];
    for (const kw of jdKeywords) {
      if (resumeContainsTerm(fullResumeLower, kw.term)) {
        matchedKeywords.push(kw);
      } else {
        missingKeywords.push(kw);
      }
    }

    const total = jdKeywords.length;
    const matchPercent = total > 0 ? Math.round((matchedKeywords.length / total) * 100) : 0;
    const generalMatchPts = total > 0 ? Math.round((matchedKeywords.length / total) * 14 * 10) / 10 : 0;

    const criticalAll = jdKeywords.filter((k) => k.isCritical);
    const criticalMatched = matchedKeywords.filter((k) => k.isCritical);
    const criticalPts =
      criticalAll.length > 0
        ? Math.round((criticalMatched.length / criticalAll.length) * 6 * 10) / 10
        : total > 0
          ? Math.round((matchedKeywords.length / total) * 6 * 10) / 10
          : 0;

    jdPts = Math.min(20, generalMatchPts + criticalPts);
    jdAnalysis = { totalKeywords: total, matchedKeywords, missingKeywords, matchPercent };

    if (missingKeywords.length > 0) {
      addIssue(
        'jd-missing-keywords',
        matchPercent < 50 ? 'critical' : 'improvement',
        `Missing ${missingKeywords.length} job description keywords`,
        `Top missing terms: ${missingKeywords.slice(0, 5).map((k) => k.term).join(', ')}. Add relevant ones to Skills or bullets.`,
        20 - jdPts,
        'jd-match-panel',
        'jd'
      );
    }
  }

  // Final score computation
  let totalScore;
  if (hasJD) {
    totalScore = Math.round(formatPts + contentPts + skillsPts + jdPts);
  } else {
    // Redistribute the 20 JD points proportionally across the 80 general points
    const raw80 = formatPts + contentPts + skillsPts;
    totalScore = Math.round((raw80 / 80) * 100);
  }
  totalScore = Math.max(0, Math.min(100, totalScore));

  const band =
    totalScore >= 90
      ? { label: 'Excellent', color: '#15803D', bg: '#DCFCE7', tone: 'green' }
      : totalScore >= 75
        ? { label: 'Good', color: '#16A34A', bg: '#ECFDF5', tone: 'light-green' }
        : totalScore >= 50
          ? { label: 'Fair', color: '#D97706', bg: '#FEF3C7', tone: 'amber' }
          : { label: 'Needs work', color: '#DC2626', bg: '#FEE2E2', tone: 'red' };

  issues.sort((a, b) => b.pointsLost - a.pointsLost);

  return {
    score: totalScore,
    band,
    hasJD,
    modeLabel: hasJD
      ? 'Targeted JD score'
      : 'General score — paste a job description for a targeted score',
    estimatedPages: pages,
    maxAllowedPages,
    categories: {
      format: { earned: Math.round(formatPts * 10) / 10, max: 30, label: 'Format & Parseability' },
      content: { earned: Math.round(contentPts * 10) / 10, max: 30, label: 'Content Quality' },
      skills: { earned: Math.round(skillsPts * 10) / 10, max: 20, label: 'Skills & Keywords' },
      jd: { earned: Math.round(jdPts * 10) / 10, max: 20, label: 'JD Keyword Match' },
    },
    issues,
    jdAnalysis,
    disclaimer: SCORE_DISCLAIMER,
  };
}
