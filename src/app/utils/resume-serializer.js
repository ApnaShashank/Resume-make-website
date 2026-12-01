import { STANDARD_HEADINGS, DEFAULT_SECTION_ORDER, parseBullets } from '../data/resume-model.js';
import { resolveTemplateConfig, groupSkillsForTech } from '../data/templates.js';

export function sanitizeDownloadFilename(fullName, ext) {
  const cleaned = String(fullName || '')
    .trim()
    .replace(/[^a-zA-Z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');

  const base = cleaned ? `${cleaned}-Resume` : 'Resume';
  return ext ? `${base}.${ext.replace(/^\./, '')}` : base;
}

export function serializeResumeToText(data, templateId = 'harvard-classic', styleOverrides = {}) {
  if (!data) return '';
  const config = resolveTemplateConfig(templateId, styleOverrides);
  const p = data.personal || {};
  const lines = [];

  if (p.fullName?.trim()) {
    lines.push(p.fullName.trim());
  }
  if (p.jobTitle?.trim() || data.targetRole?.trim()) {
    lines.push((p.jobTitle || data.targetRole).trim());
  }
  const contactParts = [p.email, p.phone, p.address, p.website].map((v) => v?.trim()).filter(Boolean);
  if (contactParts.length > 0) {
    lines.push(contactParts.join(' | '));
  }

  const userOrder =
    Array.isArray(data.sectionOrder) && data.sectionOrder.length > 0 ? data.sectionOrder : null;
  const order = (userOrder || config.sectionOrder || DEFAULT_SECTION_ORDER).filter((id) =>
    Boolean(STANDARD_HEADINGS[id])
  );

  for (const sectionId of order) {
    const heading = STANDARD_HEADINGS[sectionId].toUpperCase();
    const block = serializeSection(sectionId, data, config);
    if (block.length > 0) {
      lines.push('');
      lines.push(heading);
      lines.push('-'.repeat(heading.length));
      lines.push(...block);
    }
  }

  return lines.join('\n').trim();
}

function serializeSection(sectionId, data, config) {
  const out = [];
  switch (sectionId) {
    case 'summary': {
      const text = data.personal?.summary?.trim();
      if (text) {
        out.push(text);
        const skills = (data.skills || []).filter(Boolean).slice(0, 8);
        if (config.showCoreCompetencies && skills.length > 0) {
          out.push(`Core Competencies: ${skills.join(' • ')}`);
        }
      }
      break;
    }

    case 'experience': {
      for (const exp of data.experience || []) {
        if (!exp.position?.trim() && !exp.company?.trim() && !exp.description?.trim()) continue;
        const companyLine = [exp.company?.trim(), exp.location?.trim()].filter(Boolean).join(', ');
        const header = [exp.position?.trim(), companyLine].filter(Boolean).join(' — ');
        if (header) out.push(header);
        if (exp.duration?.trim()) out.push(exp.duration.trim());
        for (const b of parseBullets(exp.description)) {
          out.push(`• ${b}`);
        }
        out.push('');
      }
      if (out[out.length - 1] === '') out.pop();
      break;
    }

    case 'education': {
      for (const edu of data.education || []) {
        if (!edu.school?.trim() && !edu.degree?.trim()) continue;
        const title = [edu.degree?.trim(), edu.school?.trim()].filter(Boolean).join(' — ');
        const gpa = edu.gpa?.trim() ? ` (GPA: ${edu.gpa.trim()})` : '';
        const year = edu.year?.trim() ? ` | ${edu.year.trim()}` : '';
        out.push(`${title}${gpa}${year}`);
      }
      break;
    }

    case 'skills': {
      const skills = (data.skills || []).map((s) => s?.trim()).filter(Boolean);
      if (skills.length === 0) break;
      if (config.skillsMode === 'grouped') {
        for (const [label, list] of groupSkillsForTech(skills)) {
          out.push(`${label}: ${list.join(', ')}`);
        }
      } else {
        out.push(skills.join(' • '));
      }
      break;
    }

    case 'projects': {
      for (const proj of data.projects || []) {
        if (!proj.name?.trim() && !proj.description?.trim()) continue;
        const head = [proj.name?.trim(), proj.role?.trim()].filter(Boolean).join(' | ');
        const year = proj.year?.trim() ? ` (${proj.year.trim()})` : '';
        if (head) out.push(`${head}${year}`);
        const bullets = parseBullets(proj.description);
        if (bullets.length > 1) {
          for (const b of bullets) out.push(`• ${b}`);
        } else if (proj.description?.trim()) {
          out.push(bullets[0] || proj.description.trim());
        }
      }
      break;
    }

    case 'certifications': {
      for (const cert of data.certifications || []) {
        if (!cert.name?.trim()) continue;
        const issuer = cert.issuer?.trim() ? ` — ${cert.issuer.trim()}` : '';
        const year = cert.year?.trim() ? ` (${cert.year.trim()})` : '';
        out.push(`• ${cert.name.trim()}${issuer}${year}`);
      }
      break;
    }

    case 'languages': {
      const langs = (data.languages || [])
        .filter((l) => l.name?.trim())
        .map((l) => (l.proficiency?.trim() ? `${l.name.trim()} (${l.proficiency.trim()})` : l.name.trim()));
      if (langs.length > 0) out.push(langs.join(' • '));
      break;
    }

    case 'awards': {
      for (const award of data.awards || []) {
        if (!award.title?.trim()) continue;
        const issuer = award.issuer?.trim() ? ` — ${award.issuer.trim()}` : '';
        const year = award.year?.trim() ? ` (${award.year.trim()})` : '';
        out.push(`• ${award.title.trim()}${issuer}${year}`);
      }
      break;
    }

    default:
      break;
  }
  return out;
}
