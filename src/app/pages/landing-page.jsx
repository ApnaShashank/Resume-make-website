import React from 'react';
import { Navbar } from '../components/navbar';
import { HeroSection } from '../components/hero-section';
import { HowItWorksSection } from '../components/how-it-works-section';
import { SelectTemplateSection } from '../components/select-template-section';
import { AtsRulesSection } from '../components/ats-rules-section';
import { ScoreFeatureSection } from '../components/score-feature-section';
import { PerfectForEveryoneSection } from '../components/perfect-for-everyone-section';
import { FaqSection } from '../components/faq-section';
import { FinalCtaSection } from '../components/final-cta-section';
import { Footer } from '../components/footer';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-paper text-ink flex flex-col">
      <Navbar />
      <main className="flex-1">
        <HeroSection />
        <HowItWorksSection />
        <SelectTemplateSection />
        <AtsRulesSection />
        <ScoreFeatureSection />
        <PerfectForEveryoneSection />
        <FaqSection />
        <FinalCtaSection />
      </main>
      <Footer />
    </div>
  );
}
