import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  AlignmentType,
  BorderStyle,
  TabStopType,
} from 'docx';
import { STANDARD_HEADINGS, DEFAULT_SECTION_ORDER, parseBullets } from '../data/resume-model.js';
import { resolveTemplateConfig, groupSkillsForTech } from '../data/templates.js';
import { sanitizeDownloadFilename } from './resume-serializer.js';

function hexNoHash(color) {
  return String(color || '#1F3864').replace('#', '').toUpperCase();
}

function ptToHalfPt(pt) {
  return Math.round(pt * 2);
}

function mmToTwips(mm) {
  return Math.round(mm * 56.6929);
}

function makeHeadingParagraph(title, config) {
  const accent = hexNoHash(config.accentColor);
  return new Paragraph({
    spacing: { before: 180, after: 80 },
    border: {
      bottom: {
        color: accent,
        space: 2,
        style: BorderStyle.SINGLE,
        size: 8,
      },
    },
    children: [
      new TextRun({
        text: title.toUpperCase(),
        bold: true,
        size: ptToHalfPt(config.headingPt),
        color: accent,
        font: config.fontFamily,
      }),
    ],
  });
}

export function buildDocxDocument(data, templateId = 'harvard-classic', styleOverrides = {}) {
  const config = resolveTemplateConfig(templateId, styleOverrides);
  const p = data?.personal || {};
  const accent = hexNoHash(config.accentColor);
  const marginTwips = mmToTwips(config.marginMm);
  const rightTabTwips = mmToTwips(210 - config.marginMm * 2);
  const align = config.nameStyle === 'centered' ? AlignmentType.CENTER : AlignmentType.LEFT;
  const bodySize = ptToHalfPt(config.bodyPt);
  const smallSize = ptToHalfPt(Math.max(9.5, config.bodyPt - 0.5));
  const lineSpacing = Math.round(config.lineHeight * 240);

  const children = [];

  if (p.fullName?.trim()) {
    children.push(
      new Paragraph({
        alignment: align,
        spacing: { after: 40 },
        children: [
          new TextRun({
            text: p.fullName.trim(),
            bold: true,
            size: ptToHalfPt(config.namePt),
            color: accent,
            font: config.fontFamily,
          }),
        ],
      })
    );
  }

  const roleLine = p.jobTitle?.trim() || data?.targetRole?.trim();
  if (roleLine) {
    children.push(
      new Paragraph({
        alignment: align,
        spacing: { after: 40 },
        children: [
          new TextRun({
            text: roleLine,
            bold: true,
            size: ptToHalfPt(config.bodyPt + 1),
            color: '334155',
            font: config.fontFamily,
          }),
        ],
      })
    );
  }

  const contactParts = [p.email, p.phone, p.address, p.website].map((v) => v?.trim()).filter(Boolean);
  if (contactParts.length > 0) {
    children.push(
      new Paragraph({
        alignment: align,
        spacing: { after: 100 },
        children: [
          new TextRun({
            text: contactParts.join('  |  '),
            size: smallSize,
            color: '334155',
            font: config.fontFamily,
          }),
        ],
      })
    );
  }

  const userOrder =
    Array.isArray(data?.sectionOrder) && data.sectionOrder.length > 0 ? data.sectionOrder : null;
  const order = (userOrder || config.sectionOrder || DEFAULT_SECTION_ORDER).filter((id) =>
    Boolean(STANDARD_HEADINGS[id])
  );

  for (const sectionId of order) {
    const heading = STANDARD_HEADINGS[sectionId];

    if (sectionId === 'summary' && p.summary?.trim()) {
      children.push(makeHeadingParagraph(heading, config));
      children.push(
        new Paragraph({
          spacing: { after: 80, line: lineSpacing },
          children: [
            new TextRun({
              text: p.summary.trim(),
              size: bodySize,
              color: '0F172A',
              font: config.fontFamily,
            }),
          ],
        })
      );
      const skills = (data?.skills || []).filter(Boolean).slice(0, 8);
      if (config.showCoreCompetencies && skills.length > 0) {
        children.push(
          new Paragraph({
            spacing: { after: 80, line: lineSpacing },
            children: [
              new TextRun({ text: 'Core Competencies: ', bold: true, size: bodySize, font: config.fontFamily }),
              new TextRun({ text: skills.join(' • '), size: bodySize, font: config.fontFamily }),
            ],
          })
        );
      }
    }

    if (sectionId === 'experience') {
      const items = (data?.experience || []).filter(
        (e) => e.position?.trim() || e.company?.trim() || e.description?.trim()
      );
      if (items.length > 0) {
        children.push(makeHeadingParagraph(heading, config));
        items.forEach((exp, idx) => {
          const companyLine = [exp.company?.trim(), exp.location?.trim()].filter(Boolean).join(', ');
          const runs = [];
          if (exp.position?.trim()) {
            runs.push(new TextRun({ text: exp.position.trim(), bold: true, size: bodySize, font: config.fontFamily }));
          }
          if (companyLine) {
            runs.push(
              new TextRun({
                text: `${exp.position?.trim() ? ' — ' : ''}${companyLine}`,
                color: '334155',
                size: bodySize,
                font: config.fontFamily,
              })
            );
          }
          if (exp.duration?.trim()) {
            runs.push(new TextRun({ text: `\t${exp.duration.trim()}`, size: smallSize, color: '334155', font: config.fontFamily }));
          }
          children.push(
            new Paragraph({
              spacing: { before: idx === 0 ? 0 : 80, after: 40 },
              tabStops: [{ type: TabStopType.RIGHT, position: rightTabTwips }],
              children: runs,
            })
          );

          for (const b of parseBullets(exp.description)) {
            children.push(
              new Paragraph({
                spacing: { after: 30, line: lineSpacing },
                indent: { left: 320, hanging: 180 },
                children: [
                  new TextRun({
                    text: `•  ${b}`,
                    size: bodySize,
                    color: '0F172A',
                    font: config.fontFamily,
                  }),
                ],
              })
            );
          }
        });
      }
    }

    if (sectionId === 'education') {
      const items = (data?.education || []).filter((e) => e.school?.trim() || e.degree?.trim());
      if (items.length > 0) {
        children.push(makeHeadingParagraph(heading, config));
        items.forEach((edu) => {
          const runs = [];
          if (edu.degree?.trim()) {
            runs.push(new TextRun({ text: edu.degree.trim(), bold: true, size: bodySize, font: config.fontFamily }));
          }
          if (edu.school?.trim()) {
            runs.push(
              new TextRun({
                text: `${edu.degree?.trim() ? ' — ' : ''}${edu.school.trim()}`,
                color: '334155',
                size: bodySize,
                font: config.fontFamily,
              })
            );
          }
          if (edu.gpa?.trim()) {
            runs.push(new TextRun({ text: ` (GPA: ${edu.gpa.trim()})`, color: '334155', size: bodySize, font: config.fontFamily }));
          }
          if (edu.year?.trim()) {
            runs.push(new TextRun({ text: `\t${edu.year.trim()}`, size: smallSize, color: '334155', font: config.fontFamily }));
          }
          children.push(
            new Paragraph({
              spacing: { after: 60 },
              tabStops: [{ type: TabStopType.RIGHT, position: rightTabTwips }],
              children: runs,
            })
          );
        });
      }
    }

    if (sectionId === 'skills') {
      const skills = (data?.skills || []).map((s) => s?.trim()).filter(Boolean);
      if (skills.length > 0) {
        children.push(makeHeadingParagraph(heading, config));
        if (config.skillsMode === 'grouped') {
          for (const [label, list] of groupSkillsForTech(skills)) {
            children.push(
              new Paragraph({
                spacing: { after: 40, line: lineSpacing },
                children: [
                  new TextRun({ text: `${label}: `, bold: true, size: bodySize, font: config.fontFamily }),
                  new TextRun({ text: list.join(', '), size: bodySize, font: config.fontFamily }),
                ],
              })
            );
          }
        } else {
          children.push(
            new Paragraph({
              spacing: { after: 60, line: lineSpacing },
              children: [new TextRun({ text: skills.join(' • '), size: bodySize, font: config.fontFamily })],
            })
          );
        }
      }
    }

    if (sectionId === 'projects') {
      const items = (data?.projects || []).filter((pr) => pr.name?.trim() || pr.description?.trim());
      if (items.length > 0) {
        children.push(makeHeadingParagraph(heading, config));
        items.forEach((proj, idx) => {
          const runs = [];
          if (proj.name?.trim()) {
            runs.push(new TextRun({ text: proj.name.trim(), bold: true, size: bodySize, font: config.fontFamily }));
          }
          if (proj.role?.trim()) {
            runs.push(
              new TextRun({
                text: `${proj.name?.trim() ? ' | ' : ''}${proj.role.trim()}`,
                color: '334155',
                size: bodySize,
                font: config.fontFamily,
              })
            );
          }
          if (proj.year?.trim()) {
            runs.push(new TextRun({ text: `\t${proj.year.trim()}`, size: smallSize, color: '334155', font: config.fontFamily }));
          }
          children.push(
            new Paragraph({
              spacing: { before: idx === 0 ? 0 : 60, after: 30 },
              tabStops: [{ type: TabStopType.RIGHT, position: rightTabTwips }],
              children: runs,
            })
          );

          const bullets = parseBullets(proj.description);
          if (bullets.length > 1) {
            for (const b of bullets) {
              children.push(
                new Paragraph({
                  spacing: { after: 30, line: lineSpacing },
                  indent: { left: 320, hanging: 180 },
                  children: [new TextRun({ text: `•  ${b}`, size: bodySize, font: config.fontFamily })],
                })
              );
            }
          } else if (proj.description?.trim()) {
            children.push(
              new Paragraph({
                spacing: { after: 60, line: lineSpacing },
                children: [new TextRun({ text: bullets[0] || proj.description.trim(), size: bodySize, font: config.fontFamily })],
              })
            );
          }
        });
      }
    }

    if (sectionId === 'certifications') {
      const items = (data?.certifications || []).filter((c) => c.name?.trim());
      if (items.length > 0) {
        children.push(makeHeadingParagraph(heading, config));
        items.forEach((c) => {
          children.push(
            new Paragraph({
              spacing: { after: 40 },
              indent: { left: 320, hanging: 180 },
              children: [
                new TextRun({ text: '•  ', size: bodySize, font: config.fontFamily }),
                new TextRun({ text: c.name.trim(), bold: true, size: bodySize, font: config.fontFamily }),
                new TextRun({
                  text: `${c.issuer?.trim() ? ` — ${c.issuer.trim()}` : ''}${c.year?.trim() ? ` (${c.year.trim()})` : ''}`,
                  size: bodySize,
                  font: config.fontFamily,
                }),
              ],
            })
          );
        });
      }
    }

    if (sectionId === 'languages') {
      const items = (data?.languages || []).filter((l) => l.name?.trim());
      if (items.length > 0) {
        children.push(makeHeadingParagraph(heading, config));
        children.push(
          new Paragraph({
            spacing: { after: 60 },
            children: [
              new TextRun({
                text: items
                  .map((l) => (l.proficiency?.trim() ? `${l.name.trim()} (${l.proficiency.trim()})` : l.name.trim()))
                  .join(' • '),
                size: bodySize,
                font: config.fontFamily,
              }),
            ],
          })
        );
      }
    }

    if (sectionId === 'awards') {
      const items = (data?.awards || []).filter((a) => a.title?.trim());
      if (items.length > 0) {
        children.push(makeHeadingParagraph(heading, config));
        items.forEach((a) => {
          children.push(
            new Paragraph({
              spacing: { after: 40 },
              indent: { left: 320, hanging: 180 },
              children: [
                new TextRun({ text: '•  ', size: bodySize, font: config.fontFamily }),
                new TextRun({ text: a.title.trim(), bold: true, size: bodySize, font: config.fontFamily }),
                new TextRun({
                  text: `${a.issuer?.trim() ? ` — ${a.issuer.trim()}` : ''}${a.year?.trim() ? ` (${a.year.trim()})` : ''}`,
                  size: bodySize,
                  font: config.fontFamily,
                }),
              ],
            })
          );
        });
      }
    }
  }

  return new Document({
    sections: [
      {
        properties: {
          page: {
            margin: {
              top: marginTwips,
              right: marginTwips,
              bottom: marginTwips,
              left: marginTwips,
            },
          },
        },
        children,
      },
    ],
  });
}

export async function generateDocxBlob(data, templateId, styleOverrides) {
  const doc = buildDocxDocument(data, templateId, styleOverrides);
  return Packer.toBlob(doc);
}

export async function downloadDOCX(data, templateId, styleOverrides) {
  const blob = await generateDocxBlob(data, templateId, styleOverrides);
  const filename = sanitizeDownloadFilename(data?.personal?.fullName, 'docx');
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
