import React, { forwardRef } from 'react';
import { ResumeRenderer } from '../../components/resume-renderer';

export const ResumePreview = forwardRef(({ data, templateId, styleOverrides }, ref) => {
  return (
    <div
      ref={ref}
      id="resume-preview"
      className="bg-white border-2 border-ink shadow-[6px_6px_0_#101828]"
    >
      <ResumeRenderer data={data} templateId={templateId} styleOverrides={styleOverrides} />
    </div>
  );
});

ResumePreview.displayName = 'ResumePreview';
