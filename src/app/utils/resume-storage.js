import { normalizeResumeData, SAMPLE_RESUME } from '../data/resume-model';

const DRAFT_KEY = 'resume_maker_draft_v2';
const SAVED_LIST_KEY = 'resume_maker_saved_resumes_v2';
const USER_KEY = 'resume_maker_user_v1';

export function loadDraft() {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return {
      id: parsed.id || `resume-${Date.now()}`,
      name: parsed.name || parsed.data?.personal?.fullName || 'Untitled Resume',
      templateId: parsed.templateId || 'harvard-classic',
      styleOverrides: parsed.styleOverrides || {},
      jobDescription: parsed.jobDescription || '',
      data: normalizeResumeData(parsed.data),
      updatedAt: parsed.updatedAt || Date.now(),
    };
  } catch {
    return null;
  }
}

export function saveDraft(draft) {
  try {
    const payload = {
      id: draft.id || `resume-${Date.now()}`,
      name: draft.name || draft.data?.personal?.fullName || 'Untitled Resume',
      templateId: draft.templateId || 'harvard-classic',
      styleOverrides: draft.styleOverrides || {},
      jobDescription: draft.jobDescription || '',
      data: draft.data,
      updatedAt: Date.now(),
    };
    localStorage.setItem(DRAFT_KEY, JSON.stringify(payload));
    upsertSavedResume(payload);
    return payload;
  } catch {
    return null;
  }
}

export function listSavedResumes() {
  try {
    const raw = localStorage.getItem(SAVED_LIST_KEY);
    if (!raw) return [];
    const list = JSON.parse(raw);
    return Array.isArray(list) ? list.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0)) : [];
  } catch {
    return [];
  }
}

export function upsertSavedResume(resumeRecord) {
  try {
    const list = listSavedResumes();
    const idx = list.findIndex((r) => r.id === resumeRecord.id);
    const entry = {
      id: resumeRecord.id,
      name: resumeRecord.data?.personal?.fullName?.trim() || resumeRecord.name || 'Untitled Resume',
      targetRole: resumeRecord.data?.targetRole || resumeRecord.data?.personal?.jobTitle || '',
      templateId: resumeRecord.templateId || 'harvard-classic',
      styleOverrides: resumeRecord.styleOverrides || {},
      jobDescription: resumeRecord.jobDescription || '',
      data: resumeRecord.data,
      updatedAt: resumeRecord.updatedAt || Date.now(),
    };
    if (idx >= 0) {
      list[idx] = entry;
    } else {
      list.unshift(entry);
    }
    localStorage.setItem(SAVED_LIST_KEY, JSON.stringify(list.slice(0, 20)));
  } catch {
    // ignore quota errors
  }
}

export function deleteSavedResume(id) {
  try {
    const list = listSavedResumes().filter((r) => r.id !== id);
    localStorage.setItem(SAVED_LIST_KEY, JSON.stringify(list));
    return list;
  } catch {
    return [];
  }
}

export function duplicateSavedResume(id) {
  try {
    const list = listSavedResumes();
    const found = list.find((r) => r.id === id);
    if (!found) return list;
    const copy = {
      ...found,
      id: `resume-${Date.now()}`,
      name: `${found.name} (Copy)`,
      updatedAt: Date.now(),
    };
    list.unshift(copy);
    localStorage.setItem(SAVED_LIST_KEY, JSON.stringify(list.slice(0, 20)));
    return list;
  } catch {
    return [];
  }
}

export function getStoredUser() {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setStoredUser(user) {
  try {
    if (!user) {
      localStorage.removeItem(USER_KEY);
    } else {
      localStorage.setItem(USER_KEY, JSON.stringify(user));
    }
  } catch {
    // ignore
  }
}

export function createSampleDraft(templateId = 'harvard-classic') {
  return {
    id: `resume-${Date.now()}`,
    name: SAMPLE_RESUME.personal.fullName,
    templateId,
    styleOverrides: {},
    jobDescription: '',
    data: normalizeResumeData(SAMPLE_RESUME),
    updatedAt: Date.now(),
  };
}
