import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle2, ArrowRight } from 'lucide-react';
import { BrandLogo } from '../components/navbar';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { ResumeRenderer } from '../components/resume-renderer';
import { SAMPLE_RESUME } from '../data/resume-model';
import { setStoredUser } from '../utils/resume-storage';

const INPUT_CLASS =
  'w-full min-h-[44px] px-3.5 py-2 rounded-[10px] border-[1.5px] border-ink bg-white text-sm text-ink focus:outline-none focus:ring-2 focus:ring-navy';

export default function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setStoredUser({ email: email.trim() || 'user@resumemaker.app' });
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen bg-paper text-ink grid lg:grid-cols-2">
      {/* Left: Form Card */}
      <div className="flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md space-y-6">
          <Link to="/" className="inline-flex items-center gap-2.5">
            <BrandLogo />
            <span className="font-display font-bold text-lg text-ink">Resume Maker</span>
          </Link>

          <Card shadow="lg" className="p-6 sm:p-8 space-y-5">
            <div>
              <h1 className="font-display text-2xl font-extrabold text-ink">Sign in</h1>
              <p className="text-sm text-ink-muted mt-1">
                Access your saved resumes across sessions.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="login-email" className="block text-xs font-bold text-ink mb-1">
                  Email
                </label>
                <input
                  id="login-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className={INPUT_CLASS}
                />
              </div>

              <div>
                <label htmlFor="login-password" className="block text-xs font-bold text-ink mb-1">
                  Password
                </label>
                <input
                  id="login-password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className={INPUT_CLASS}
                />
              </div>

              <Button type="submit" variant="primary" className="w-full">
                Sign in <ArrowRight className="w-4 h-4" />
              </Button>
            </form>

            <div className="relative flex items-center py-1">
              <div className="flex-grow border-t border-ink/20" />
              <span className="px-3 text-xs font-semibold text-ink-muted">OR</span>
              <div className="flex-grow border-t border-ink/20" />
            </div>

            <Button
              variant="secondary"
              className="w-full"
              onClick={() => {
                setStoredUser({ email: 'google-user@resumemaker.app' });
                navigate('/dashboard');
              }}
            >
              Continue with Google
            </Button>

            <p className="text-[11px] text-ink-muted text-center leading-relaxed">
              No sign-up is required to build or check resumes. Signing in simply saves your workspace profile locally.
            </p>
          </Card>
        </div>
      </div>

      {/* Right: Ink Panel */}
      <div className="hidden lg:flex bg-ink-band text-white border-l-2 border-ink p-12 flex-col justify-between">
        <div className="space-y-6 max-w-md">
          <h2 className="font-display text-3xl font-extrabold leading-tight">
            Built for ATS parsers. Readable by humans.
          </h2>
          <ul className="space-y-3 text-sm text-slate-300">
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-good shrink-0 mt-0.5" />
              <span>6 single-column ATS-Safe templates + 2 clearly marked Visual options</span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-good shrink-0 mt-0.5" />
              <span>Computed 100-point ATS score with job description keyword matching</span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-good shrink-0 mt-0.5" />
              <span>Real selectable-text PDF and styled DOCX downloads</span>
            </li>
          </ul>
        </div>

        <div className="bg-white border-2 border-ink rounded-[16px] shadow-[6px_6px_0_#FFB800] h-[300px] overflow-hidden p-3 pointer-events-none">
          <div style={{ transform: 'scale(0.36)', transformOrigin: 'top left', width: '210mm' }}>
            <ResumeRenderer data={SAMPLE_RESUME} templateId="harvard-classic" />
          </div>
        </div>
      </div>
    </div>
  );
}
