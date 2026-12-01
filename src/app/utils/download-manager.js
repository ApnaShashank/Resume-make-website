export const downloadManager = {
  downloadPDF: async (resumeData, templateId, styleOverrides) => {
    const { downloadPDF } = await import('./pdf-exporter');
    return downloadPDF(resumeData, templateId, styleOverrides);
  },

  downloadDOCX: async (resumeData, templateId, styleOverrides) => {
    const { downloadDOCX } = await import('./docx-exporter');
    return downloadDOCX(resumeData, templateId, styleOverrides);
  },
};
