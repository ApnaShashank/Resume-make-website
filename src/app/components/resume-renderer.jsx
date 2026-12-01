import React from 'react';
import { STANDARD_HEADINGS, DEFAULT_SECTION_ORDER } from '../data/resume-model';
import { resolveTemplateConfig, groupSkillsForTech } from '../data/templates';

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

  // Contact + header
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

function getOrderedSections(data, config) {
  const userOrder = Array.isArray(data?.sectionOrder) && data.sectionOrder.length > 0
    ? data.sectionOrder
    : null;
  const baseOrder = userOrder || config.sectionOrder || DEFAULT_SECTION_ORDER;
  return baseOrder.filter((id) => Boolean(STANDARD_HEADINGS[id]));
}

function hasSectionContent(id, data) {
  if (!data) return false;
  switch (id) {
    case 'summary':
      return Boolean(data.personal?.summary?.trim());
    case 'experience':
      return Array.isArray(data.experience) && data.experience.some((e) => e.position?.trim() || e.company?.trim() || e.description?.trim());
    case 'education':
      return Array.isArray(data.education) && data.education.some((e) => e.school?.trim() || e.degree?.trim());
    case 'skills':
      return Array.isArray(data.skills) && data.skills.some((s) => s && s.trim());
    case 'projects':
      return Array.isArray(data.projects) && data.projects.some((p) => p.name?.trim() || p.description?.trim());
    case 'certifications':
      return Array.isArray(data.certifications) && data.certifications.some((c) => c.name?.trim());
    case 'languages':
      return Array.isArray(data.languages) && data.languages.some((l) => l.name?.trim());
    case 'awards':
      return Array.isArray(data.awards) && data.awards.some((a) => a.title?.trim());
    default:
      return false;
  }
}

export function ResumeRenderer({ data, templateId, styleOverrides = {}, className = '' }) {
  const config = resolveTemplateConfig(templateId, styleOverrides);
  const p = data?.personal || {};
  const orderedSections = getOrderedSections(data, config).filter((id) => hasSectionContent(id, data));

  if (config.id === 'modern-sidebar') {
    return <ModernSidebarLayout data={data} config={config} orderedSections={orderedSections} className={className} />;
  }

  if (config.id === 'creative-studio') {
    return <CreativeStudioLayout data={data} config={config} orderedSections={orderedSections} className={className} />;
  }

  const contactParts = [p.email, p.phone, p.address, p.website].map((v) => v?.trim()).filter(Boolean);
  const isCentered = config.nameStyle === 'centered';
  const headingStyle = {
    fontSize: `${config.headingPt}pt`,
    color: config.accentColor,
    borderBottom: `1.25pt solid ${config.accentColor}`,
    paddingBottom: '2pt',
    marginBottom: '6pt',
    fontWeight: 700,
    letterSpacing: config.headingStyle === 'small-caps-border' ? '0.08em' : '0.05em',
    textTransform: 'uppercase',
  };

  const sectionGap = config.density === 'compact' ? '9pt' : '12pt';

  return (
    <div
      className={`bg-white text-[#0F172A] shadow-sm mx-auto ${className}`}
      style={{
        width: '210mm',
        minHeight: '297mm',
        padding: `${config.marginMm}mm`,
        fontFamily: config.cssFont,
        fontSize: `${config.bodyPt}pt`,
        lineHeight: config.lineHeight,
        boxSizing: 'border-box',
        color: '#0F172A',
      }}
    >
      {/* Contact Header in Body */}
      <header style={{ textAlign: isCentered ? 'center' : 'left', marginBottom: sectionGap }}>
        {p.fullName?.trim() && (
          <h1
            style={{
              fontSize: `${config.namePt}pt`,
              fontWeight: 700,
              color: config.accentColor,
              lineHeight: 1.15,
              margin: 0,
            }}
          >
            {p.fullName.trim()}
          </h1>
        )}
        {(p.jobTitle?.trim() || data?.targetRole?.trim()) && (
          <div
            style={{
              fontSize: `${config.bodyPt + 1}pt`,
              fontWeight: 600,
              color: '#334155',
              marginTop: '2pt',
            }}
          >
            {p.jobTitle?.trim() || data?.targetRole?.trim()}
          </div>
        )}
        {contactParts.length > 0 && (
          <div
            style={{
              fontSize: `${Math.max(9.5, config.bodyPt - 0.5)}pt`,
              color: '#334155',
              marginTop: '4pt',
            }}
          >
            {contactParts.join('  |  ')}
          </div>
        )}
      </header>

      {/* Sections */}
      {orderedSections.map((sectionId) => {
        const heading = STANDARD_HEADINGS[sectionId];
        return (
          <section key={sectionId} style={{ marginBottom: sectionGap }}>
            <h2 style={headingStyle}>{heading}</h2>
            <SectionBody sectionId={sectionId} data={data} config={config} />
          </section>
        );
      })}
    </div>
  );
}

function SectionBody({ sectionId, data, config }) {
  const itemGap = config.density === 'compact' ? '6pt' : '8pt';

  switch (sectionId) {
    case 'summary': {
      const text = data.personal?.summary?.trim();
      if (!text) return null;
      const skills = (data.skills || []).filter(Boolean).slice(0, 8);
      return (
        <div>
          <p style={{ margin: 0, color: '#0F172A' }}>{text}</p>
          {config.showCoreCompetencies && skills.length > 0 && (
            <p style={{ margin: '6pt 0 0 0', color: '#0F172A' }}>
              <strong>Core Competencies:</strong> {skills.join(' • ')}
            </p>
          )}
        </div>
      );
    }

    case 'experience': {
      const items = (data.experience || []).filter((e) => e.position?.trim() || e.company?.trim() || e.description?.trim());
      return (
        <div>
          {items.map((exp, idx) => {
            const bullets = parseBullets(exp.description);
            const companyLine = [exp.company?.trim(), exp.location?.trim()].filter(Boolean).join(', ');
            return (
              <div key={idx} style={{ marginBottom: idx < items.length - 1 ? itemGap : 0 }}>
                {/* Reading order: Title -> Company -> Dates -> Bullets */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '8pt' }}>
                  <div>
                    {exp.position?.trim() && (
                      <span style={{ fontWeight: 700, color: '#0F172A' }}>{exp.position.trim()}</span>
                    )}
                    {companyLine && (
                      <span style={{ color: '#334155' }}>
                        {exp.position?.trim() ? ' — ' : ''}
                        {companyLine}
                      </span>
                    )}
                  </div>
                  {exp.duration?.trim() && (
                    <span style={{ fontSize: `${Math.max(9.5, config.bodyPt - 0.5)}pt`, color: '#334155', whiteSpace: 'nowrap' }}>
                      {exp.duration.trim()}
                    </span>
                  )}
                </div>
                {bullets.length > 0 && (
                  <ul style={{ margin: '3pt 0 0 0', paddingLeft: '14pt', listStyleType: 'disc' }}>
                    {bullets.map((b, bIdx) => (
                      <li key={bIdx} style={{ marginBottom: '2pt', color: '#0F172A' }}>
                        {b}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
        </div>
      );
    }

    case 'education': {
      const items = (data.education || []).filter((e) => e.school?.trim() || e.degree?.trim());
      return (
        <div>
          {items.map((edu, idx) => (
            <div key={idx} style={{ marginBottom: idx < items.length - 1 ? '5pt' : 0 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '8pt' }}>
                <div>
                  {edu.degree?.trim() && <span style={{ fontWeight: 700 }}>{edu.degree.trim()}</span>}
                  {edu.school?.trim() && (
                    <span style={{ color: '#334155' }}>
                      {edu.degree?.trim() ? ' — ' : ''}
                      {edu.school.trim()}
                    </span>
                  )}
                  {edu.gpa?.trim() && (
                    <span style={{ color: '#334155' }}> (GPA: {edu.gpa.trim()})</span>
                  )}
                </div>
                {edu.year?.trim() && (
                  <span style={{ fontSize: `${Math.max(9.5, config.bodyPt - 0.5)}pt`, color: '#334155', whiteSpace: 'nowrap' }}>
                    {edu.year.trim()}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      );
    }

    case 'skills': {
      const skills = (data.skills || []).map((s) => s?.trim()).filter(Boolean);
      if (skills.length === 0) return null;
      if (config.skillsMode === 'grouped') {
        const grouped = groupSkillsForTech(skills);
        return (
          <div>
            {grouped.map(([label, list]) => (
              <div key={label} style={{ marginBottom: '2pt' }}>
                <strong>{label}:</strong> {list.join(', ')}
              </div>
            ))}
          </div>
        );
      }
      return <p style={{ margin: 0 }}>{skills.join(' • ')}</p>;
    }

    case 'projects': {
      const items = (data.projects || []).filter((p) => p.name?.trim() || p.description?.trim());
      return (
        <div>
          {items.map((proj, idx) => {
            const bullets = parseBullets(proj.description);
            return (
              <div key={idx} style={{ marginBottom: idx < items.length - 1 ? itemGap : 0 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '8pt' }}>
                  <div>
                    {proj.name?.trim() && <span style={{ fontWeight: 700 }}>{proj.name.trim()}</span>}
                    {proj.role?.trim() && (
                      <span style={{ color: '#334155' }}>
                        {proj.name?.trim() ? ' | ' : ''}
                        {proj.role.trim()}
                      </span>
                    )}
                  </div>
                  {proj.year?.trim() && (
                    <span style={{ fontSize: `${Math.max(9.5, config.bodyPt - 0.5)}pt`, color: '#334155', whiteSpace: 'nowrap' }}>
                      {proj.year.trim()}
                    </span>
                  )}
                </div>
                {bullets.length > 1 ? (
                  <ul style={{ margin: '2pt 0 0 0', paddingLeft: '14pt', listStyleType: 'disc' }}>
                    {bullets.map((b, bIdx) => (
                      <li key={bIdx} style={{ marginBottom: '2pt' }}>
                        {b}
                      </li>
                    ))}
                  </ul>
                ) : (
                  proj.description?.trim() && (
                    <p style={{ margin: '2pt 0 0 0' }}>{bullets[0] || proj.description.trim()}</p>
                  )
                )}
              </div>
            );
          })}
        </div>
      );
    }

    case 'certifications': {
      const items = (data.certifications || []).filter((c) => c.name?.trim());
      return (
        <ul style={{ margin: 0, paddingLeft: '14pt', listStyleType: 'disc' }}>
          {items.map((cert, idx) => (
            <li key={idx} style={{ marginBottom: '2pt' }}>
              <strong>{cert.name.trim()}</strong>
              {cert.issuer?.trim() ? ` — ${cert.issuer.trim()}` : ''}
              {cert.year?.trim() ? ` (${cert.year.trim()})` : ''}
            </li>
          ))}
        </ul>
      );
    }

    case 'languages': {
      const items = (data.languages || []).filter((l) => l.name?.trim());
      return (
        <p style={{ margin: 0 }}>
          {items.map((l) => (l.proficiency?.trim() ? `${l.name.trim()} (${l.proficiency.trim()})` : l.name.trim())).join(' • ')}
        </p>
      );
    }

    case 'awards': {
      const items = (data.awards || []).filter((a) => a.title?.trim());
      return (
        <ul style={{ margin: 0, paddingLeft: '14pt', listStyleType: 'disc' }}>
          {items.map((award, idx) => (
            <li key={idx} style={{ marginBottom: '2pt' }}>
              <strong>{award.title.trim()}</strong>
              {award.issuer?.trim() ? ` — ${award.issuer.trim()}` : ''}
              {award.year?.trim() ? ` (${award.year.trim()})` : ''}
            </li>
          ))}
        </ul>
      );
    }

    default:
      return null;
  }
}

/* ---------------- Visual Templates (Non-ATS) ---------------- */

function ModernSidebarLayout({ data, config, orderedSections, className }) {
  const p = data?.personal || {};
  const sidebarIds = new Set(['skills', 'languages', 'certifications']);
  const mainSections = orderedSections.filter((id) => !sidebarIds.has(id));
  const sideSections = orderedSections.filter((id) => sidebarIds.has(id));
  const skills = (data?.skills || []).filter(Boolean);

  return (
    <div
      className={`bg-white text-[#0F172A] shadow-sm mx-auto flex ${className}`}
      style={{
        width: '210mm',
        minHeight: '297mm',
        fontFamily: config.cssFont,
        fontSize: `${config.bodyPt}pt`,
        lineHeight: config.lineHeight,
        boxSizing: 'border-box',
      }}
    >
      {/* Left Visual Sidebar */}
      <aside
        style={{
          width: '32%',
          backgroundColor: config.accentColor,
          color: '#FFFFFF',
          padding: `${config.marginMm}mm 10mm`,
          boxSizing: 'border-box',
        }}
      >
        {p.photo && (
          <img
            src={p.photo}
            alt={p.fullName || 'Profile'}
            style={{
              width: '76px',
              height: '76px',
              borderRadius: '9999px',
              objectFit: 'cover',
              marginBottom: '12pt',
              border: '2px solid rgba(255,255,255,0.4)',
            }}
          />
        )}
        <h1 style={{ fontSize: `${config.namePt - 2}pt`, fontWeight: 700, margin: 0, lineHeight: 1.15 }}>
          {p.fullName?.trim() || ''}
        </h1>
        {(p.jobTitle?.trim() || data?.targetRole?.trim()) && (
          <p style={{ margin: '4pt 0 12pt 0', fontSize: `${config.bodyPt}pt`, opacity: 0.9 }}>
            {p.jobTitle?.trim() || data?.targetRole?.trim()}
          </p>
        )}

        <div style={{ fontSize: '9pt', opacity: 0.92, marginBottom: '14pt', wordBreak: 'break-word' }}>
          {p.email?.trim() && <div style={{ marginBottom: '3pt' }}>{p.email.trim()}</div>}
          {p.phone?.trim() && <div style={{ marginBottom: '3pt' }}>{p.phone.trim()}</div>}
          {p.address?.trim() && <div style={{ marginBottom: '3pt' }}>{p.address.trim()}</div>}
          {p.website?.trim() && <div>{p.website.trim()}</div>}
        </div>

        {sideSections.map((id) => (
          <div key={id} style={{ marginBottom: '14pt' }}>
            <h2
              style={{
                fontSize: '10pt',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.06em',
                borderBottom: '1px solid rgba(255,255,255,0.3)',
                paddingBottom: '3pt',
                marginBottom: '6pt',
              }}
            >
              {STANDARD_HEADINGS[id]}
            </h2>
            {id === 'skills' ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '5pt' }}>
                {skills.map((skill, idx) => (
                  <div key={idx}>
                    <div style={{ fontSize: '9pt', marginBottom: '2pt' }}>{skill}</div>
                    <div style={{ height: '4pt', backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: '2pt' }}>
                      <div
                        style={{
                          height: '4pt',
                          width: `${Math.max(65, 95 - idx * 4)}%`,
                          backgroundColor: '#FFFFFF',
                          borderRadius: '2pt',
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div style={{ fontSize: '9pt', color: '#FFFFFF' }}>
                {id === 'languages' &&
                  (data.languages || [])
                    .filter((l) => l.name?.trim())
                    .map((l, i) => (
                      <div key={i}>{l.proficiency ? `${l.name} — ${l.proficiency}` : l.name}</div>
                    ))}
                {id === 'certifications' &&
                  (data.certifications || [])
                    .filter((c) => c.name?.trim())
                    .map((c, i) => (
                      <div key={i} style={{ marginBottom: '4pt' }}>
                        {c.name}
                        {c.year ? ` (${c.year})` : ''}
                      </div>
                    ))}
              </div>
            )}
          </div>
        ))}
      </aside>

      {/* Main Content */}
      <main style={{ width: '68%', padding: `${config.marginMm}mm`, boxSizing: 'border-box' }}>
        {mainSections.map((id) => (
          <section key={id} style={{ marginBottom: '12pt' }}>
            <h2
              style={{
                fontSize: `${config.headingPt}pt`,
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                color: config.accentColor,
                borderBottom: `1.5pt solid ${config.accentColor}`,
                paddingBottom: '2pt',
                marginBottom: '6pt',
              }}
            >
              {STANDARD_HEADINGS[id]}
            </h2>
            <SectionBody sectionId={id} data={data} config={config} />
          </section>
        ))}
      </main>
    </div>
  );
}

function CreativeStudioLayout({ data, config, orderedSections, className }) {
  const p = data?.personal || {};
  const contactParts = [p.email, p.phone, p.address, p.website].map((v) => v?.trim()).filter(Boolean);

  return (
    <div
      className={`bg-white text-[#0F172A] shadow-sm mx-auto ${className}`}
      style={{
        width: '210mm',
        minHeight: '297mm',
        fontFamily: config.cssFont,
        fontSize: `${config.bodyPt}pt`,
        lineHeight: config.lineHeight,
        boxSizing: 'border-box',
      }}
    >
      {/* Bold Header Band */}
      <header
        style={{
          backgroundColor: config.accentColor,
          color: '#FFFFFF',
          padding: `${config.marginMm}mm`,
        }}
      >
        {p.fullName?.trim() && (
          <h1 style={{ fontSize: `${config.namePt}pt`, fontWeight: 800, margin: 0, lineHeight: 1.15 }}>
            {p.fullName.trim()}
          </h1>
        )}
        {(p.jobTitle?.trim() || data?.targetRole?.trim()) && (
          <div style={{ fontSize: `${config.bodyPt + 1.5}pt`, opacity: 0.92, marginTop: '3pt', fontWeight: 500 }}>
            {p.jobTitle?.trim() || data?.targetRole?.trim()}
          </div>
        )}
        {contactParts.length > 0 && (
          <div style={{ fontSize: '9.5pt', opacity: 0.88, marginTop: '6pt' }}>
            {contactParts.join('  •  ')}
          </div>
        )}
      </header>

      <div style={{ padding: `${config.marginMm}mm` }}>
        {orderedSections.map((id) => (
          <section key={id} style={{ marginBottom: '12pt' }}>
            <h2
              style={{
                fontSize: `${config.headingPt}pt`,
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.06em',
                color: config.accentColor,
                borderLeft: `3pt solid ${config.accentColor}`,
                paddingLeft: '6pt',
                marginBottom: '6pt',
              }}
            >
              {STANDARD_HEADINGS[id]}
            </h2>
            {id === 'skills' ? (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4pt' }}>
                {(data.skills || [])
                  .filter(Boolean)
                  .map((s, idx) => (
                    <span
                      key={idx}
                      style={{
                        backgroundColor: '#F1F5F9',
                        color: '#0F172A',
                        padding: '2pt 7pt',
                        borderRadius: '3pt',
                        fontSize: '9.5pt',
                        fontWeight: 500,
                      }}
                    >
                      {s}
                    </span>
                  ))}
              </div>
            ) : (
              <SectionBody sectionId={id} data={data} config={config} />
            )}
          </section>
        ))}
      </div>
    </div>
  );
}
