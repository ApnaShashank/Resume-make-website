import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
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
      'A resume that beats the robot, then wins the human. Free ATS-safe templates, real computed ATS score, and text-based PDF/DOCX exports.',
  },
  '/builder': {
    title: 'ATS Resume Builder — Resume Maker',
    description:
      'Build an ATS-safe resume with live preview, real-time computed ATS score, and text-based PDF & DOCX downloads.',
  },
  '/templates': {
    title: 'Templates — Resume Maker',
    description:
      'Pick a template that passes the machine first. 6 ATS-Safe single-column templates and 2 Visual templates.',
  },
  '/checker': {
    title: 'ATS Resume Checker — Resume Maker',
    description:
      'Check your resume the way the ATS sees it. Upload PDF/DOCX or paste text for a computed ATS score and Parse Preview.',
  },
  '/dashboard': {
    title: 'My Resumes — Resume Maker',
    description: 'Manage, duplicate, and export your saved resumes.',
  },
  '/login': {
    title: 'Sign In — Resume Maker',
    description: 'Sign in to access your Resume Maker workspace.',
  },
  '/enhance': {
    title: 'AI Resume Enhancer — Resume Maker',
    description: 'Refine your summary and bullet points with AI writing suggestions.',
  },
  '/help': {
    title: 'Help Center — Resume Maker',
    description: 'Frequently asked questions about ATS formatting, PDF/DOCX exports, and scoring.',
  },
  '/contact': {
    title: 'Contact Us — Resume Maker',
    description: 'Get in touch with the Resume Maker team.',
  },
  '/privacy': {
    title: 'Privacy Policy — Resume Maker',
    description: 'How Resume Maker handles local drafts and temporary resume parsing.',
  },
  '/terms': {
    title: 'Terms of Service — Resume Maker',
    description: 'Terms of service for Resume Maker.',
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
    <div className="min-h-screen flex items-center justify-center bg-paper text-ink font-medium text-sm">
      Loading...
    </div>
  );
}

export default function App() {
  return (
    <Router>
      <RouteMetadataUpdater />
      <div className="min-h-screen bg-paper font-sans text-ink">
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
  );
}
