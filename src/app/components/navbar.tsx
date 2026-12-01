import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { Button } from './ui/button';

const NAV_LINKS = [
  { label: 'Templates', to: '/templates' },
  { label: 'ATS Checker', to: '/checker' },
  { label: 'Builder', to: '/builder' },
  { label: 'Help', to: '/help' },
];

export function BrandLogo() {
  return (
    <svg width="28" height="28" viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <rect x="2" y="2" width="28" height="28" rx="8" fill="#1F3864" stroke="#101828" strokeWidth="2" />
      <path
        d="M9.5 7.5H18L22.5 12V24.5H9.5V7.5Z"
        fill="#FFFFFF"
        stroke="#101828"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path d="M17.5 7.5V12.5H22.5" stroke="#101828" strokeWidth="1.5" strokeLinejoin="round" />
      <path
        d="M12.5 17.5L14.8 19.8L19.5 14.8"
        stroke="#0E9F6E"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { pathname } = useLocation();

  return (
    <header className="fixed top-4 inset-x-0 z-50 px-4">
      <div className="max-w-[1200px] mx-auto">
        <div className="bg-white border-2 border-ink rounded-full shadow-[4px_4px_0_#101828] px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <BrandLogo />
            <span className="font-display font-bold text-base sm:text-lg tracking-tight text-ink">
              Resume Maker
            </span>
          </Link>

          <nav aria-label="Main navigation" className="hidden md:flex items-center gap-7">
            {NAV_LINKS.map((item) => {
              const active = pathname === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className="relative py-1 text-sm font-semibold text-ink hover:text-navy transition-colors"
                >
                  {item.label}
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute left-0 right-0 -bottom-0.5 h-1.5 bg-tag border border-ink rounded-full -rotate-1"
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="hidden md:flex items-center gap-3">
            <Button to="/builder" variant="primary" size="sm">
              Build my resume
            </Button>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            className="md:hidden min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full border-2 border-ink bg-paper text-ink"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile Full-Width Sheet Under Pill */}
        {mobileOpen && (
          <div className="md:hidden mt-3 bg-white border-2 border-ink rounded-[16px] shadow-[6px_6px_0_#101828] p-4 space-y-2">
            {NAV_LINKS.map((item) => {
              const active = pathname === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center justify-between min-h-[44px] px-4 rounded-[12px] text-sm font-semibold border-2 ${
                    active ? 'bg-tag border-ink text-ink' : 'border-transparent text-ink hover:bg-paper'
                  }`}
                >
                  <span>{item.label}</span>
                </Link>
              );
            })}
            <div className="pt-2">
              <Button to="/builder" variant="primary" className="w-full" onClick={() => setMobileOpen(false)}>
                Build my resume
              </Button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
