import React from 'react';
import { Link } from 'react-router-dom';
import { BrandLogo } from './navbar';

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-ink-band text-white rounded-t-[24px] border-t-2 border-ink mt-16 overflow-hidden">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-8">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8 pb-12 border-b border-white/15">
          <div className="col-span-2 md:col-span-1 space-y-3">
            <div className="flex items-center gap-2.5">
              <BrandLogo />
              <span className="font-display font-bold text-base">Resume Maker</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              ATS-first resumes built for automated parsers and human hiring managers.
            </p>
          </div>

          <div>
            <h3 className="font-display text-xs font-bold uppercase tracking-wider text-tag mb-3">
              Product
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-300">
              <li><Link to="/builder" className="hover:text-white">Resume Builder</Link></li>
              <li><Link to="/checker" className="hover:text-white">ATS Checker</Link></li>
              <li><Link to="/enhance" className="hover:text-white">AI Enhancer</Link></li>
              <li><Link to="/dashboard" className="hover:text-white">My Resumes</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-xs font-bold uppercase tracking-wider text-tag mb-3">
              Templates
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-300">
              <li><Link to="/templates" className="hover:text-white">All Templates</Link></li>
              <li><Link to="/builder?template=harvard-classic" className="hover:text-white">Harvard Classic</Link></li>
              <li><Link to="/builder?template=tech-minimal" className="hover:text-white">Tech Minimal</Link></li>
              <li><Link to="/builder?template=fresher-first" className="hover:text-white">Fresher First</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-xs font-bold uppercase tracking-wider text-tag mb-3">
              Company
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-300">
              <li><Link to="/help" className="hover:text-white">Help Center</Link></li>
              <li><Link to="/contact" className="hover:text-white">Contact Us</Link></li>
              <li><Link to="/login" className="hover:text-white">Sign In</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-xs font-bold uppercase tracking-wider text-tag mb-3">
              Legal
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-300">
              <li><Link to="/privacy" className="hover:text-white">Privacy Policy</Link></li>
              <li><Link to="/terms" className="hover:text-white">Terms of Service</Link></li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-slate-400">
          <p>© {year} Resume Maker. Drafts stay in your browser; uploaded files are deleted after parsing.</p>
          <p>Built with standard single-column ATS templates.</p>
        </div>

        {/* Giant Wordmark */}
        <div
          aria-hidden="true"
          className="mt-10 select-none text-center font-display font-extrabold tracking-tighter leading-none text-[clamp(2.5rem,9vw,7.5rem)] text-white/10"
        >
          RESUME MAKER
        </div>
      </div>
    </footer>
  );
}
