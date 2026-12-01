export const STANDARD_HEADINGS = {
  summary: 'Professional Summary',
  experience: 'Work Experience',
  education: 'Education',
  skills: 'Skills',
  projects: 'Projects',
  certifications: 'Certifications',
  languages: 'Languages',
  awards: 'Awards',
};

export const DEFAULT_SECTION_ORDER = [
  'summary',
  'experience',
  'skills',
  'projects',
  'education',
  'certifications',
  'languages',
  'awards',
];

export const FRESHER_SECTION_ORDER = [
  'summary',
  'education',
  'projects',
  'skills',
  'experience',
  'certifications',
  'languages',
  'awards',
];

export const EMPTY_RESUME = {
  targetRole: '',
  personal: {
    fullName: '',
    email: '',
    phone: '',
    jobTitle: '',
    summary: '',
    photo: null,
    website: '',
    address: '',
  },
  experience: [],
  education: [],
  skills: [],
  projects: [],
  certifications: [],
  languages: [],
  awards: [],
  sectionOrder: null,
  sectionTitles: { ...STANDARD_HEADINGS },
};

export const SAMPLE_RESUME = {
  targetRole: 'Software Engineer',
  personal: {
    fullName: 'Aarav Sharma',
    email: 'aarav.sharma@email.com',
    phone: '+91 98765 43210',
    jobTitle: 'Software Engineer',
    summary:
      'Computer Science graduate and Software Engineer experienced in building React, Node.js, and PostgreSQL web applications. Delivered 3 full-stack projects and reduced API response times by 35% during a 6-month product engineering internship.',
    photo: null,
    website: 'linkedin.com/in/aarav-sharma-dev',
    address: 'Bengaluru, Karnataka',
  },
  experience: [
    {
      company: 'FinStack Technologies',
      position: 'Software Engineer Intern',
      location: 'Bengaluru, Karnataka',
      duration: 'Jan 2024 – Jun 2024',
      description:
        '• Built 8 reusable React and TypeScript dashboard views for 12,000+ monthly active merchants\n' +
        '• Optimized PostgreSQL queries and added Redis caching, reducing API latency by 35%\n' +
        '• Automated CI/CD test checks with GitHub Actions, cutting release regressions by 40%\n' +
        '• Collaborated with 4 backend engineers to ship REST APIs for automated invoice reconciliation',
    },
    {
      company: 'Campus Tech Labs',
      position: 'Web Development Intern',
      location: 'Pune, Maharashtra',
      duration: 'May 2023 – Jul 2023',
      description:
        '• Developed a student placement portal in React and Node.js serving 1,500+ students\n' +
        '• Implemented JWT authentication and role-based access control for 3 user tiers\n' +
        '• Reduced page load time by 45% through route code-splitting and asset compression',
    },
  ],
  education: [
    {
      school: 'National Institute of Technology, Surathkal',
      degree: 'B.Tech in Computer Science and Engineering',
      year: 'Aug 2020 – May 2024',
      gpa: '8.7 / 10.0',
    },
  ],
  skills: [
    'JavaScript',
    'TypeScript',
    'React',
    'Node.js',
    'Express.js',
    'Python',
    'PostgreSQL',
    'Redis',
    'Tailwind CSS',
    'Git',
    'Docker',
    'REST APIs',
  ],
  projects: [
    {
      name: 'TrackFlow — Issue & Sprint Tracker',
      role: 'React, Node.js, PostgreSQL',
      description:
        'Built a Kanban sprint tracker with real-time WebSocket updates, handling 500+ concurrent board events in load tests.',
      year: 'Feb 2024 – Apr 2024',
    },
    {
      name: 'DocuParse — Resume Keyword Analyzer',
      role: 'Python, FastAPI, React',
      description:
        'Created a text-extraction and TF-IDF keyword matcher that benchmarks resumes against job descriptions in under 300ms.',
      year: 'Sep 2023 – Nov 2023',
    },
  ],
  certifications: [
    {
      name: 'AWS Certified Cloud Practitioner',
      issuer: 'Amazon Web Services',
      year: 'Mar 2024',
    },
  ],
  languages: [
    { name: 'English', proficiency: 'Fluent' },
    { name: 'Hindi', proficiency: 'Native' },
  ],
  awards: [
    {
      title: 'Finalist, Smart India Hackathon',
      issuer: 'Ministry of Education',
      year: 'Dec 2023',
    },
  ],
  sectionOrder: null,
  sectionTitles: { ...STANDARD_HEADINGS },
};

export function normalizeResumeData(raw) {
  if (!raw || typeof raw !== 'object') {
    return { ...EMPTY_RESUME };
  }

  const personal = {
    ...EMPTY_RESUME.personal,
    ...(raw.personal || {}),
  };

  const targetRole = raw.targetRole || personal.jobTitle || '';

  const experience = Array.isArray(raw.experience)
    ? raw.experience.map((item) => ({
        company: item?.company || '',
        position: item?.position || '',
        location: item?.location || '',
        duration: item?.duration || '',
        description: item?.description || '',
      }))
    : [];

  const education = Array.isArray(raw.education)
    ? raw.education.map((item) => ({
        school: item?.school || '',
        degree: item?.degree || '',
        year: item?.year || '',
        gpa: item?.gpa || '',
      }))
    : [];

  const skills = Array.isArray(raw.skills)
    ? raw.skills.map((s) => (typeof s === 'string' ? s.trim() : '')).filter(Boolean)
    : [];

  const projects = Array.isArray(raw.projects)
    ? raw.projects.map((item) => ({
        name: item?.name || '',
        role: item?.role || '',
        description: item?.description || '',
        year: item?.year || '',
      }))
    : [];

  const certifications = Array.isArray(raw.certifications)
    ? raw.certifications.map((item) => ({
        name: item?.name || '',
        issuer: item?.issuer || '',
        year: item?.year || '',
      }))
    : [];

  const languages = Array.isArray(raw.languages)
    ? raw.languages.map((item) =>
        typeof item === 'string'
          ? { name: item, proficiency: '' }
          : { name: item?.name || '', proficiency: item?.proficiency || '' }
      )
    : [];

  const awards = Array.isArray(raw.awards)
    ? raw.awards.map((item) => ({
        title: item?.title || '',
        issuer: item?.issuer || '',
        year: item?.year || '',
      }))
    : [];

  const rawOrder = Array.isArray(raw.sectionOrder) ? raw.sectionOrder : null;
  const mergedOrder = rawOrder
    ? [
        ...rawOrder.filter((id) => DEFAULT_SECTION_ORDER.includes(id)),
        ...DEFAULT_SECTION_ORDER.filter((id) => !rawOrder.includes(id)),
      ]
    : null;

  return {
    targetRole,
    personal,
    experience,
    education,
    skills,
    projects,
    certifications,
    languages,
    awards,
    sectionOrder: mergedOrder,
    sectionTitles: {
      ...STANDARD_HEADINGS,
      ...(raw.sectionTitles || {}),
    },
  };
}

export function parseBullets(description) {
  if (!description || typeof description !== 'string') return [];
  return description
    .split('\n')
    .map((line) => line.replace(/^[\s•\-\*▪▸►✓]+/, '').trim())
    .filter(Boolean);
}

export function estimatePageCount(data, config) {
  if (!data) return 1;
  const p = data.personal || {};
  let units = 0;

  if (p.fullName) units += 4;
  if (p.summary) units += Math.ceil(p.summary.length / 95) + 2;

  const exp = Array.isArray(data.experience) ? data.experience : [];
  for (const item of exp) {
    if (!item.position && !item.company) continue;
    units += 3;
    const bullets = parseBullets(item.description);
    for (const b of bullets) {
      units += Math.max(1, Math.ceil(b.length / 88));
    }
  }

  const edu = Array.isArray(data.education) ? data.education : [];
  for (const item of edu) {
    if (item.school || item.degree) units += 2.5;
  }

  const proj = Array.isArray(data.projects) ? data.projects : [];
  for (const item of proj) {
    if (!item.name && !item.description) continue;
    units += 2 + Math.ceil((item.description || '').length / 95);
  }

  const skills = Array.isArray(data.skills) ? data.skills.filter(Boolean) : [];
  if (skills.length > 0) {
    units += config?.skillsMode === 'grouped' ? 5 : 3;
  }

  const certs = Array.isArray(data.certifications) ? data.certifications.filter((c) => c.name) : [];
  if (certs.length > 0) units += 2 + certs.length;

  const langs = Array.isArray(data.languages) ? data.languages.filter((l) => l.name) : [];
  if (langs.length > 0) units += 2;

  const awards = Array.isArray(data.awards) ? data.awards.filter((a) => a.title) : [];
  if (awards.length > 0) units += 2 + awards.length;

  const capacityPerPage = config?.density === 'compact' ? 46 : 39;
  return Math.max(1, Math.ceil(units / capacityPerPage));
}
