import React, { useState, useMemo } from 'react';
import { Navbar } from '../components/navbar';
import { Footer } from '../components/footer';
import { SectionHeader } from '../components/ui/section-header';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { AiChatInterface } from '../components/ai-chat-interface';
import { ResumeRenderer } from '../components/resume-renderer';
import { SAMPLE_RESUME } from '../data/resume-model';
import { loadDraft } from '../utils/resume-storage';
import { apiUrl } from '../utils/api';

export default function AiResumeBuilderPage() {
  const draft = useMemo(() => loadDraft(), []);
  const [resumeData, setResumeData] = useState(() => draft?.data || SAMPLE_RESUME);
  const [isTyping, setIsTyping] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content:
        'Paste a job description or pick a quick action below. I will suggest edits to your summary or bullets that you can review before applying.',
    },
  ]);

  const handleSendMessage = async (text) => {
    const nextMessages = [...messages, { role: 'user', content: text }];
    setMessages(nextMessages);
    setIsTyping(true);
    try {
      const res = await fetch(apiUrl('/api/ai-chat'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          history: nextMessages.slice(-8),
          message: text,
          currentResume: resumeData,
        }),
      });
      if (!res.ok) throw new Error('AI service unavailable');
      const json = await res.json();
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: json.reply || json.message || 'Here is a suggested revision.' },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content:
            'The AI backend is currently offline. You can still edit and score your resume directly in the Builder or ATS Checker.',
        },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleFileUpload = async (file) => {
    try {
      const formData = new FormData();
      formData.append('resume', file);
      const res = await fetch(apiUrl('/api/parse-resume'), { method: 'POST', body: formData });
      if (res.ok) {
        const json = await res.json();
        if (json.data) setResumeData(json.data);
        setMessages((prev) => [
          ...prev,
          { role: 'assistant', content: `Loaded "${file.name}". What would you like to improve first?` },
        ]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: 'Could not reach the parser server to read that file.' },
      ]);
    }
  };

  return (
    <div className="min-h-screen bg-paper text-ink flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-[1200px] w-full mx-auto px-4 sm:px-6 lg:px-8 pt-28 sm:pt-32 pb-16 space-y-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionHeader
            sticker="AI ENHANCE"
            title="Refine your summary &amp; bullets with AI"
            subtitle="Suggestions never overwrite your resume automatically — review and copy what fits."
          />
          <Button to="/builder" variant="secondary">
            Open in Builder
          </Button>
        </div>

        <div className="grid lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7">
            <AiChatInterface
              messages={messages}
              onSendMessage={handleSendMessage}
              onFileUpload={handleFileUpload}
              isTyping={isTyping}
            />
          </div>

          <div className="hidden lg:block lg:col-span-5">
            <Card shadow="sm" className="p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-display text-xs font-bold uppercase tracking-wider text-ink">
                  Current Resume Preview
                </span>
                <span className="text-xs text-ink-muted">Harvard Classic</span>
              </div>
              <div className="bg-paper border-2 border-ink rounded-[12px] h-[480px] overflow-hidden p-3 flex justify-center">
                <div style={{ transform: 'scale(0.50)', transformOrigin: 'top center', width: '210mm' }}>
                  <ResumeRenderer data={resumeData} templateId="harvard-classic" />
                </div>
              </div>
            </Card>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
