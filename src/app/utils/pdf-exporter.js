import { STANDARD_HEADINGS, DEFAULT_SECTION_ORDER, parseBullets } from '../data/resume-model.js';
import { resolveTemplateConfig, groupSkillsForTech } from '../data/templates.js';
import { sanitizeDownloadFilename } from './resume-serializer.js';

let pdfMakeInstance = null;

async function getPdfMake() {
  if (pdfMakeInstance) return pdfMakeInstance;
  const pdfMakeModule = await import('pdfmake/build/pdfmake');
  const pdfFontsModule = await import('pdfmake/build/vfs_fonts');
  const pdfMake = pdfMakeModule.default || pdfMakeModule;
  const vfs =
    pdfFontsModule?.pdfMake?.vfs ||
    pdfFontsModule?.default?.pdfMake?.vfs ||
    pdfFontsModule?.default?.vfs ||
    pdfFontsModule?.vfs ||
    pdfFontsModule?.default;
  if (vfs) {
    pdfMake.vfs = vfs;
  }
  pdfMakeInstance = pdfMake;
  return pdfMakeInstance;
}

function buildSectionHeading(title, config, contentWidthPt) {
  return [
    {
      text: title.toUpperCase(),
      fontSize: config.headingPt,
      bold: true,
      color: config.accentColor,
      margin: [0, 8, 0, 2],
    },
    {
      canvas: [
        {
          type: 'line',
          x1: 0,
          y1: 0,
          x2: contentWidthPt,
          y2: 0,
          lineWidth: 1,
          lineColor: config.accentColor,
        },
      ],
      margin: [0, 0, 0, 5],
    },
  ];
}

export function buildPdfDocDefinition(data, templateId = 'harvard-classic', styleOverrides = {}) {
  const config = resolveTemplateConfig(templateId, styleOverrides);
  const p = data?.personal || {};
  const marginPt = Math.round(config.marginMm * 2.83465);
  const contentWidthPt = 595.28 - marginPt * 2;
  const isCentered = config.nameStyle === 'centered';

  const content = [];

  if (p.fullName?.trim()) {
    content.push({
      text: p.fullName.trim(),
      fontSize: config.namePt,
      bold: true,
      color: config.accentColor,
      alignment: isCentered ? 'center' : 'left',
      margin: [0, 0, 0, 2],
    });
  }

  const roleLine = p.jobTitle?.trim() || data?.targetRole?.trim();
  if (roleLine) {
    content.push({
      text: roleLine,
      fontSize: config.bodyPt + 1,
      bold: true,
      color: '#334155',
      alignment: isCentered ? 'center' : 'left',
      margin: [0, 0, 0, 3],
    });
  }

  const contactParts = [p.email, p.phone, p.address, p.website].map((v) => v?.trim()).filter(Boolean);
  if (contactParts.length > 0) {
    content.push({
      text: contactParts.join('  |  '),
      fontSize: Math.max(9.5, config.bodyPt - 0.5),
      color: '#334155',
      alignment: isCentered ? 'center' : 'left',
      margin: [0, 0, 0, 6],
    });
  }

  const userOrder =
    Array.isArray(data?.sectionOrder) && data.sectionOrder.length > 0 ? data.sectionOrder : null;
  const order = (userOrder || config.sectionOrder || DEFAULT_SECTION_ORDER).filter((id) =>
    Boolean(STANDARD_HEADINGS[id])
  );

  for (const sectionId of order) {
    const heading = STANDARD_HEADINGS[sectionId];

    if (sectionId === 'summary' && p.summary?.trim()) {
      content.push(...buildSectionHeading(heading, config, contentWidthPt));
      content.push({ text: p.summary.trim(), margin: [0, 0, 0, 4] });
      const skills = (data?.skills || []).filter(Boolean).slice(0, 8);
      if (config.showCoreCompetencies && skills.length > 0) {
        content.push({
          text: [
            { text: 'Core Competencies: ', bold: true },
            { text: skills.join(' • ') },
          ],
          margin: [0, 2, 0, 4],
        });
      }
    }

    if (sectionId === 'experience') {
      const items = (data?.experience || []).filter(
        (e) => e.position?.trim() || e.company?.trim() || e.description?.trim()
      );
      if (items.length > 0) {
        content.push(...buildSectionHeading(heading, config, contentWidthPt));
        items.forEach((exp, idx) => {
          const companyLine = [exp.company?.trim(), exp.location?.trim()].filter(Boolean).join(', ');
          content.push({
            columns: [
              {
                width: '*',
                text: [
                  exp.position?.trim() ? { text: exp.position.trim(), bold: true } : '',
                  companyLine ? { text: `${exp.position?.trim() ? ' — ' : ''}${companyLine}`, color: '#334155' } : '',
                ],
              },
              {
                width: 'auto',
                text: exp.duration?.trim() || '',
                fontSize: Math.max(9.5, config.bodyPt - 0.5),
                color: '#334155',
                alignment: 'right',
              },
            ],
            margin: [0, idx === 0 ? 0 : 4, 0, 2],
          });

          const bullets = parseBullets(exp.description);
          if (bullets.length > 0) {
            content.push({
              ul: bullets,
              margin: [8, 0, 0, 4],
            });
          }
        });
      }
    }

    if (sectionId === 'education') {
      const items = (data?.education || []).filter((e) => e.school?.trim() || e.degree?.trim());
      if (items.length > 0) {
        content.push(...buildSectionHeading(heading, config, contentWidthPt));
        items.forEach((edu, idx) => {
          content.push({
            columns: [
              {
                width: '*',
                text: [
                  edu.degree?.trim() ? { text: edu.degree.trim(), bold: true } : '',
                  edu.school?.trim() ? { text: `${edu.degree?.trim() ? ' — ' : ''}${edu.school.trim()}`, color: '#334155' } : '',
                  edu.gpa?.trim() ? { text: ` (GPA: ${edu.gpa.trim()})`, color: '#334155' } : '',
                ],
              },
              {
                width: 'auto',
                text: edu.year?.trim() || '',
                fontSize: Math.max(9.5, config.bodyPt - 0.5),
                color: '#334155',
                alignment: 'right',
              },
            ],
            margin: [0, idx === 0 ? 0 : 3, 0, 3],
          });
        });
      }
    }

    if (sectionId === 'skills') {
      const skills = (data?.skills || []).map((s) => s?.trim()).filter(Boolean);
      if (skills.length > 0) {
        content.push(...buildSectionHeading(heading, config, contentWidthPt));
        if (config.skillsMode === 'grouped') {
          for (const [label, list] of groupSkillsForTech(skills)) {
            content.push({
              text: [
                { text: `${label}: `, bold: true },
                { text: list.join(', ') },
              ],
              margin: [0, 0, 0, 2],
            });
          }
        } else {
          content.push({ text: skills.join(' • '), margin: [0, 0, 0, 4] });
        }
      }
    }

    if (sectionId === 'projects') {
      const items = (data?.projects || []).filter((pr) => pr.name?.trim() || pr.description?.trim());
      if (items.length > 0) {
        content.push(...buildSectionHeading(heading, config, contentWidthPt));
        items.forEach((proj, idx) => {
          content.push({
            columns: [
              {
                width: '*',
                text: [
                  proj.name?.trim() ? { text: proj.name.trim(), bold: true } : '',
                  proj.role?.trim() ? { text: `${proj.name?.trim() ? ' | ' : ''}${proj.role.trim()}`, color: '#334155' } : '',
                ],
              },
              {
                width: 'auto',
                text: proj.year?.trim() || '',
                fontSize: Math.max(9.5, config.bodyPt - 0.5),
                color: '#334155',
                alignment: 'right',
              },
            ],
            margin: [0, idx === 0 ? 0 : 4, 0, 2],
          });

          const bullets = parseBullets(proj.description);
          if (bullets.length > 1) {
            content.push({ ul: bullets, margin: [8, 0, 0, 4] });
          } else if (proj.description?.trim()) {
            content.push({ text: bullets[0] || proj.description.trim(), margin: [0, 0, 0, 4] });
          }
        });
      }
    }

    if (sectionId === 'certifications') {
      const items = (data?.certifications || []).filter((c) => c.name?.trim());
      if (items.length > 0) {
        content.push(...buildSectionHeading(heading, config, contentWidthPt));
        content.push({
          ul: items.map((c) => ({
            text: [
              { text: c.name.trim(), bold: true },
              c.issuer?.trim() ? ` — ${c.issuer.trim()}` : '',
              c.year?.trim() ? ` (${c.year.trim()})` : '',
            ],
          })),
          margin: [8, 0, 0, 4],
        });
      }
    }

    if (sectionId === 'languages') {
      const items = (data?.languages || []).filter((l) => l.name?.trim());
      if (items.length > 0) {
        content.push(...buildSectionHeading(heading, config, contentWidthPt));
        content.push({
          text: items
            .map((l) => (l.proficiency?.trim() ? `${l.name.trim()} (${l.proficiency.trim()})` : l.name.trim()))
            .join(' • '),
          margin: [0, 0, 0, 4],
        });
      }
    }

    if (sectionId === 'awards') {
      const items = (data?.awards || []).filter((a) => a.title?.trim());
      if (items.length > 0) {
        content.push(...buildSectionHeading(heading, config, contentWidthPt));
        content.push({
          ul: items.map((a) => ({
            text: [
              { text: a.title.trim(), bold: true },
              a.issuer?.trim() ? ` — ${a.issuer.trim()}` : '',
              a.year?.trim() ? ` (${a.year.trim()})` : '',
            ],
          })),
          margin: [8, 0, 0, 4],
        });
      }
    }
  }

  return {
    pageSize: 'A4',
    pageMargins: [marginPt, marginPt, marginPt, marginPt],
    defaultStyle: {
      font: 'Roboto',
      fontSize: config.bodyPt,
      lineHeight: config.lineHeight,
      color: '#0F172A',
    },
    content,
  };
}

export async function generatePdfBlob(data, templateId, styleOverrides) {
  const pdfMake = await getPdfMake();
  const docDef = buildPdfDocDefinition(data, templateId, styleOverrides);
  const pdfDocGenerator = pdfMake.createPdf(docDef);
  // pdfmake 0.3+ returns a Promise from getBlob(); older versions take a callback
  if (pdfDocGenerator.getBlob.length === 0) {
    return await pdfDocGenerator.getBlob();
  }
  return new Promise((resolve, reject) => {
    try {
      const maybePromise = pdfDocGenerator.getBlob((blob) => resolve(blob));
      if (maybePromise && typeof maybePromise.then === 'function') {
        maybePromise.then(resolve, reject);
      }
    } catch (err) {
      reject(err);
    }
  });
}

export async function downloadPDF(data, templateId, styleOverrides) {
  const blob = await generatePdfBlob(data, templateId, styleOverrides);
  const filename = sanitizeDownloadFilename(data?.personal?.fullName, 'pdf');
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  window.URL.revokeObjectURL(url);
  document.body.removeChild(a);
  return filename;
}
