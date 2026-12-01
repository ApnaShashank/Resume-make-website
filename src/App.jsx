import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import LandingPage from './app/pages/landing-page';

const ResumeBuilderPage = lazy(() => import('./app/builder/page'));
const TemplatesPage = lazy(() => import('./app/pages/templates-page'));
const CheckerPage = lazy(() => import('./app/pages/checker-page'));
const DashboardPage = lazy(() => import('./app/pages/dashboard-page'));
const LoginPage = lazy(() => import('./app/pages/login-page'));
const AiResumeBuilderPage = lazy(() => import('./app/pages/ai-resume-builder-page'));
const HelpCenterPage = lazy(() => import('./app/pages/help-center-page'));
const PrivacyPolicyPage = lazy(() => import('./app/pages/privacy-policy-page'));
const TermsOfServicePage = lazy(() => import('./app/pages/terms-of-service-page'));
const ContactUsPage = lazy(() => import('./app/pages/contact-us-page'));

const ROUTE_META = {
  '/': {
    title: 'Resume Maker — Free ATS-Friendly Resume Builder',
    description:
      'Resumes that get past the robot, then impress the human. Real ATS scoring, job description keyword matching, and text-based PDF/DOCX export.',
  },
  '/builder': {
    title: 'ATS Resume Builder — Resume Maker',
    description:
      'Build an ATS-safe resume with live preview, real-time computed ATS score, and text-based PDF & DOCX downloads.',
  },
  '/templates': {
    title: 'ATS-Safe & Visual Resume Templates — Resume Maker',
    description:
      'Browse 6 single-column ATS-Safe templates and 2 Visual templates with live rendered previews.',
  },
  '/checker': {
    title: 'Free ATS Resume Checker — Resume Maker',
    description:
      'Upload your PDF/DOCX or paste resume text to get a computed ATS score, issue list, and plain-text Parse Preview.',
  },
  '/dashboard': {
    title: 'My Resumes — Resume Maker',
    description: 'Manage, duplicate, and tailor your saved resumes.',
  },
};

function RouteMetadataUpdater() {
  const { pathname } = useLocation();
  useEffect(() => {
    const meta = ROUTE_META[pathname] || ROUTE_META['/'];
    document.title = meta.title;
    const descEl = document.querySelector('meta[name="description"]');
    if (descEl) {
      descEl.setAttribute('content', meta.description);
    }
  }, [pathname]);
  return null;
}

function PageLoader() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] dark:bg-slate-950 text-slate-600 dark:text-slate-300 text-sm">
      Loading...
    </div>
  );
}

function App() {
  return (
    <ThemeProvider>
      <Router>
        <RouteMetadataUpdater />
        <div className="min-h-screen bg-[#F8FAFC] dark:bg-slate-950 font-sans text-[#0F172A] dark:text-slate-100">
          <Suspense fallback={<PageLoader />}>
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/builder" element={<ResumeBuilderPage />} />
              <Route path="/templates" element={<TemplatesPage />} />
              <Route path="/checker" element={<CheckerPage />} />
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/enhance" element={<AiResumeBuilderPage />} />
              <Route path="/help" element={<HelpCenterPage />} />
              <Route path="/privacy" element={<PrivacyPolicyPage />} />
              <Route path="/terms" element={<TermsOfServicePage />} />
              <Route path="/contact" element={<ContactUsPage />} />
            </Routes>
          </Suspense>
        </div>
      </Router>
    </ThemeProvider>
  );
}

export default App;
