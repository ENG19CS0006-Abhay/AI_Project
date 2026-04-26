"use client";

import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  TrendingUp,
  BarChart3,
  Moon,
  Sun,
  CheckCircle2,
  Loader2,
  Download,
  ShieldCheck,
  ArrowRight,
  Zap,
  Target,
  DollarSign,
  Presentation,
  RefreshCw,
} from 'lucide-react';

export default function App() {
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [view, setView] = useState<'input' | 'generating' | 'result'>('input');
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({ idea: '', industry: '', audience: '' });
  const [aiResponse, setAiResponse] = useState<any>(null);
  const [deckData, setDeckData] = useState<any>(null);
  const [isGeneratingDeck, setIsGeneratingDeck] = useState(false);
  const [error, setError] = useState('');
  const [loadingMsg, setLoadingMsg] = useState(0);

  const loadingMessages = [
    'Analyzing market signals...',
    'Synthesizing growth vectors...',
    'Mapping competitive landscape...',
    'Crafting your strategy...',
  ];

  useEffect(() => {
    if (view !== 'generating') return;
    const id = setInterval(() => setLoadingMsg(m => (m + 1) % loadingMessages.length), 2000);
    return () => clearInterval(id);
  }, [view]);

  useEffect(() => {
    const scripts = [
      'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js',
      'https://cdnjs.cloudflare.com/ajax/libs/jspdf-autotable/3.5.28/jspdf.plugin.autotable.min.js',
    ];
    scripts.forEach(src => {
      if (!document.querySelector(`script[src="${src}"]`)) {
        const s = document.createElement('script');
        s.src = src;
        s.async = false;
        document.body.appendChild(s);
      }
    });
  }, []);

  const cleanAndParseJSON = (str: string) => {
    let cleaned = str.replace(/```json|```/g, '').trim();
    const ob = (cleaned.match(/\{/g) || []).length;
    const cb = (cleaned.match(/\}/g) || []).length;
    const oa = (cleaned.match(/\[/g) || []).length;
    const ca = (cleaned.match(/\]/g) || []).length;
    if (oa > ca) cleaned += ']'.repeat(oa - ca);
    if (ob > cb) cleaned += '}'.repeat(ob - cb);
    return JSON.parse(cleaned);
  };

  const handleInitialGeneration = async () => {
    setView('generating');
    setError('');
    setLoadingMsg(0);
    try {
      const res = await fetch('/api/plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (data.rawContent && typeof data.rawContent === 'string') {
        setAiResponse(cleanAndParseJSON(data.rawContent));
      } else {
        setAiResponse(data.plan || data);
      }
      setView('result');
    } catch {
      setError('The engine returned an incomplete plan. Please try again.');
      setView('input');
    }
  };

  const handleGenerateDeck = async () => {
    if (!aiResponse) return;
    setIsGeneratingDeck(true);
    try {
      const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY;
      const model = process.env.NEXT_PUBLIC_GEMINI_MODEL;
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
      const prompt = `Act as a pitch deck expert. Based on the business "${aiResponse.title}", suggest 5 detailed slide titles and a 1-sentence "Hook" for each. Respond ONLY with a valid JSON object. Format: {"slides": [{"title": "Slide Title", "hook": "Impactful hook sentence"}]}`;
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
      });
      const data = await res.json();
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
      const parsed = cleanAndParseJSON(text);
      setDeckData(parsed.slides);
    } catch (err) {
      console.error('Deck generation failed', err);
    } finally {
      setIsGeneratingDeck(false);
    }
  };

  const exportToPDF = () => {
    const win = window as any;
    if (!win.jspdf) return;
    const { jsPDF } = win.jspdf;
    const doc = new jsPDF();
    const blue = [99, 102, 241];
    doc.setFontSize(24);
    doc.setTextColor(blue[0], blue[1], blue[2]);
    doc.text(aiResponse.title || 'Business Plan', 14, 22);
    doc.setFontSize(10);
    doc.setTextColor(120);
    doc.text(`VentureOS • ${new Date().toLocaleDateString()}`, 14, 30);
    doc.setFontSize(14);
    doc.setTextColor(0);
    doc.text('Executive Summary', 14, 45);
    doc.setFontSize(11);
    doc.text(doc.splitTextToSize(aiResponse.summary || '', 180), 14, 52);
    if (aiResponse.strategy && typeof doc.autoTable === 'function') {
      doc.autoTable({
        startY: 70,
        head: [['#', 'Strategy', 'Details']],
        body: aiResponse.strategy.map((s: any, i: number) => [i + 1, s.title, s.content]),
        theme: 'striped',
        headStyles: { fillColor: blue },
      });
    }
    doc.save(`${aiResponse.title || 'business-plan'}.pdf`);
  };

  const steps = [
    { label: 'Core Concept', icon: <Target size={16} /> },
    { label: 'Details', icon: <DollarSign size={16} /> },
    { label: 'Review', icon: <ShieldCheck size={16} /> },
  ];

  return (
    <div className={theme === 'light' ? 'theme-light' : ''} style={{ minHeight: '100vh', background: 'var(--bg)', color: 'var(--text)' }}>
      {/* Ambient orbs */}
      <div className="bg-orb bg-orb-1" />
      <div className="bg-orb bg-orb-2" />

      {/* Nav */}
      <nav className="nav">
        <div className="nav-logo">
          <div className="nav-logo-dot" />
          <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, letterSpacing: '-0.04em' }}>VentureOS</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button className="btn btn-icon" onClick={() => setTheme(t => t === 'dark' ? 'light' : 'dark')} title="Toggle theme">
            {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          </button>
          {view === 'result' && (
            <button
              className="btn btn-ghost"
              style={{ fontSize: '0.8rem', padding: '10px 20px' }}
              onClick={() => { setView('input'); setStep(1); setDeckData(null); setAiResponse(null); }}
            >
              <RefreshCw size={14} /> New Plan
            </button>
          )}
        </div>
      </nav>

      <div className="page-wrap" style={{ paddingTop: 72 }}>
        {/* ── INPUT VIEW ── */}
        {view === 'input' && (
          <div style={{ minHeight: 'calc(100vh - 72px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 20px' }}>
            <div style={{ width: '100%', maxWidth: 560 }}>
              {/* Hero headline */}
              <div style={{ textAlign: 'center', marginBottom: 40 }} className="fade-up">
                <div className="stat-badge stat-badge-green" style={{ display: 'inline-flex', marginBottom: 20 }}>
                  <Zap size={11} /> AI-Powered Business Planner
                </div>
                <h1 className="display" style={{ fontSize: 'clamp(2.4rem, 6vw, 3.8rem)', color: 'var(--text)', marginBottom: 12 }}>
                  Build Your<br /><span className="text-shimmer">Empire.</span>
                </h1>
                <p style={{ color: 'var(--text-muted)', fontSize: '1rem', fontWeight: 300, lineHeight: 1.6 }}>
                  Describe your vision. Our Groq-powered engine crafts a full business plan in seconds.
                </p>
              </div>

              {/* Card */}
              <div className="card fade-up-delay-1" style={{ padding: '36px 32px' }}>
                {/* Step indicator */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 32 }}>
                  <div style={{ display: 'flex', gap: 6 }}>
                    {[1, 2, 3].map(s => (
                      <div
                        key={s}
                        className={`step-dot ${s === step ? 'active' : s < step ? 'done' : ''}`}
                        style={{ width: s === step ? 28 : 8 }}
                      />
                    ))}
                  </div>
                  <span className="label-xs" style={{ color: 'var(--text-muted)' }}>
                    Step {step} / 3 — {steps[step - 1].label}
                  </span>
                </div>

                {/* Step content */}
                <div style={{ minHeight: 200 }}>
                  {step === 1 && (
                    <div className="fade-up">
                      <label className="label-xs" style={{ display: 'block', marginBottom: 10 }}>Your Business Idea</label>
                      <textarea
                        autoFocus
                        className="field"
                        style={{ height: 160 }}
                        placeholder="e.g. An app that connects local farmers directly with city consumers for fresh weekly produce boxes..."
                        value={formData.idea}
                        onChange={e => setFormData({ ...formData, idea: e.target.value })}
                      />
                    </div>
                  )}
                  {step === 2 && (
                    <div className="fade-up" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                      <div>
                        <label className="label-xs" style={{ display: 'block', marginBottom: 10 }}>Industry</label>
                        <input
                          className="field"
                          placeholder="e.g. AgriTech, SaaS, Retail, Healthcare..."
                          value={formData.industry}
                          onChange={e => setFormData({ ...formData, industry: e.target.value })}
                        />
                      </div>
                      <div>
                        <label className="label-xs" style={{ display: 'block', marginBottom: 10 }}>Target Audience</label>
                        <input
                          className="field"
                          placeholder="e.g. Urban millennials, SMBs, Parents..."
                          value={formData.audience}
                          onChange={e => setFormData({ ...formData, audience: e.target.value })}
                        />
                      </div>
                    </div>
                  )}
                  {step === 3 && (
                    <div className="fade-up" style={{ textAlign: 'center', paddingTop: 24 }}>
                      <div style={{
                        width: 72, height: 72, borderRadius: '50%',
                        background: 'var(--primary-glow)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        margin: '0 auto 20px',
                        border: '1px solid rgba(99,102,241,0.3)',
                      }}>
                        <ShieldCheck size={30} color="var(--primary)" />
                      </div>
                      <h3 className="display" style={{ fontSize: '1.5rem', marginBottom: 10 }}>Ready to Generate</h3>
                      <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: 1.6, maxWidth: 340, margin: '0 auto' }}>
                        Groq's LLM will synthesize a full business plan based on your inputs. This takes about 5–10 seconds.
                      </p>
                      {formData.idea && (
                        <div style={{
                          marginTop: 24, padding: '12px 16px',
                          background: 'var(--surface-2)',
                          borderRadius: 'var(--radius-md)',
                          border: '1px solid var(--border)',
                          textAlign: 'left',
                        }}>
                          <span className="label-xs" style={{ display: 'block', marginBottom: 4 }}>Your Idea</span>
                          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', lineHeight: 1.5 }}>
                            {formData.idea.slice(0, 120)}{formData.idea.length > 120 ? '...' : ''}
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Navigation */}
                <div style={{ display: 'flex', gap: 12, marginTop: 28 }}>
                  {step > 1 && (
                    <button className="btn btn-ghost" style={{ flex: 1 }} onClick={() => setStep(step - 1)}>
                      Back
                    </button>
                  )}
                  <button
                    className="btn btn-primary"
                    style={{ flex: 2 }}
                    disabled={step === 1 && !formData.idea.trim()}
                    onClick={step === 3 ? handleInitialGeneration : () => setStep(step + 1)}
                  >
                    {step === 3 ? (
                      <><Zap size={15} /> Generate Plan</>
                    ) : (
                      <>Continue <ArrowRight size={15} /></>
                    )}
                  </button>
                </div>
              </div>

              {error && (
                <div style={{
                  marginTop: 16, padding: '12px 16px',
                  background: 'rgba(239,68,68,0.1)',
                  border: '1px solid rgba(239,68,68,0.25)',
                  borderRadius: 'var(--radius-md)',
                  color: '#f87171',
                  fontSize: '0.82rem',
                  fontWeight: 500,
                  textAlign: 'center',
                }}>
                  {error}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── GENERATING VIEW ── */}
        {view === 'generating' && (
          <div style={{
            minHeight: 'calc(100vh - 72px)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 24,
          }}>
            <div className="loading-ring">
              <Loader2 size={24} color="var(--primary)" style={{ animation: 'spin 1s linear infinite' }} />
            </div>
            <div style={{ textAlign: 'center' }}>
              <h2 className="display" style={{ fontSize: '2rem', marginBottom: 10 }}>Architecting Plan</h2>
              <p style={{
                color: 'var(--primary)',
                fontSize: '0.75rem',
                fontWeight: 600,
                letterSpacing: '0.15em',
                textTransform: 'uppercase',
                transition: 'opacity 0.4s',
              }}>
                {loadingMessages[loadingMsg]}
              </p>
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              {loadingMessages.map((_, i) => (
                <div key={i} style={{
                  width: i === loadingMsg ? 20 : 6,
                  height: 4,
                  borderRadius: 2,
                  background: i === loadingMsg ? 'var(--primary)' : 'var(--border-bright)',
                  transition: 'all 0.4s ease',
                }} />
              ))}
            </div>
          </div>
        )}

        {/* ── RESULT VIEW ── */}
        {view === 'result' && aiResponse && (
          <div style={{ maxWidth: 1100, margin: '0 auto', padding: '48px 24px 80px' }}>
            {/* Header */}
            <div style={{ marginBottom: 48 }} className="fade-up">
              <div className="stat-badge stat-badge-green" style={{ display: 'inline-flex', marginBottom: 16 }}>
                <CheckCircle2 size={11} /> Plan Finalized
              </div>
              <h1 className="display" style={{ fontSize: 'clamp(2.5rem, 6vw, 5rem)', marginBottom: 16, color: 'var(--text)' }}>
                {aiResponse.title}
              </h1>
              <p style={{ fontSize: '1.15rem', color: 'var(--text-muted)', maxWidth: 680, lineHeight: 1.7, fontWeight: 300 }}>
                {aiResponse.summary}
              </p>
            </div>

            {/* Main grid */}
            <div className="result-grid fade-up-delay-1">
              {/* Left column */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
                {/* Growth Strategy */}
                <div className="card" style={{ padding: '32px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 28 }}>
                    <div style={{
                      width: 36, height: 36, borderRadius: 10,
                      background: 'rgba(99,102,241,0.15)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}>
                      <BarChart3 size={16} color="var(--primary)" />
                    </div>
                    <h3 className="display" style={{ fontSize: '1.1rem' }}>Growth Strategy</h3>
                  </div>
                  <div className="strategy-grid">
                    {aiResponse.strategy?.map((item: any, i: number) => (
                      <div key={i} className="strategy-item">
                        <div className="label-xs" style={{ marginBottom: 8 }}>
                          {String(i + 1).padStart(2, '0')} — {item.title}
                        </div>
                        <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', lineHeight: 1.65 }}>
                          {item.content}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Financial Outlook */}
                <div className="card" style={{ padding: '32px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
                    <div style={{
                      width: 36, height: 36, borderRadius: 10,
                      background: 'rgba(16,185,129,0.15)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}>
                      <TrendingUp size={16} color="var(--emerald)" />
                    </div>
                    <h3 className="display" style={{ fontSize: '1.1rem' }}>Financial Outlook</h3>
                  </div>
                  <p style={{
                    fontSize: '1.05rem',
                    color: 'var(--text-muted)',
                    lineHeight: 1.75,
                    fontStyle: 'italic',
                    fontWeight: 300,
                    borderLeft: '3px solid var(--emerald)',
                    paddingLeft: 18,
                  }}>
                    "{aiResponse.financialOutlook}"
                  </p>
                </div>
              </div>

              {/* Right column */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                {/* Market Fit */}
                <div className="card" style={{ padding: '28px' }}>
                  <span className="label-xs" style={{ color: 'var(--text-muted)', display: 'block', marginBottom: 12 }}>
                    Market Potential Score
                  </span>
                  <div style={{ display: 'flex', alignItems: 'flex-end', gap: 10, marginBottom: 6 }}>
                    <span className="display" style={{ fontSize: '3.5rem', lineHeight: 1, color: 'var(--text)' }}>
                      {aiResponse.marketFit}
                    </span>
                  </div>
                  <div className="stat-badge stat-badge-green">
                    <TrendingUp size={10} /> Strong Market Fit
                  </div>
                  {/* Visual bar */}
                  <div style={{
                    marginTop: 20, height: 6, borderRadius: 3,
                    background: 'var(--surface-2)',
                    overflow: 'hidden',
                  }}>
                    <div style={{
                      height: '100%',
                      width: aiResponse.marketFit || '80%',
                      background: `linear-gradient(90deg, var(--emerald), var(--accent))`,
                      borderRadius: 3,
                      transition: 'width 1s ease',
                    }} />
                  </div>
                </div>

                {/* Pitch Deck Panel */}
                <div className="card" style={{
                  padding: '28px',
                  flex: 1,
                  background: deckData
                    ? 'linear-gradient(135deg, rgba(99,102,241,0.08) 0%, var(--surface) 100%)'
                    : 'var(--surface)',
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                    <div style={{
                      width: 32, height: 32, borderRadius: 8,
                      background: 'rgba(99,102,241,0.15)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}>
                      <Presentation size={14} color="var(--primary)" />
                    </div>
                    <h3 className="display" style={{ fontSize: '1rem' }}>Pitch Deck</h3>
                  </div>
                  <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', lineHeight: 1.6, marginBottom: 20 }}>
                    Generate a high-impact slide structure powered by Gemini AI.
                  </p>

                  {deckData && (
                    <div style={{ marginBottom: 20 }}>
                      {deckData.map((s: any, i: number) => (
                        <div key={i} className="deck-row">
                          <span className="deck-num">0{i + 1}</span>
                          <div>
                            <p style={{ fontSize: '0.8rem', fontWeight: 700, marginBottom: 3, color: 'var(--text)' }}>
                              {s.title}
                            </p>
                            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
                              {s.hook}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {!deckData ? (
                    <button
                      className="btn btn-primary"
                      style={{ width: '100%', fontSize: '0.82rem' }}
                      disabled={isGeneratingDeck}
                      onClick={handleGenerateDeck}
                    >
                      {isGeneratingDeck
                        ? <><Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }} /> Generating...</>
                        : <><Sparkles size={14} /> Generate Deck</>
                      }
                    </button>
                  ) : (
                    <button className="btn btn-emerald" style={{ width: '100%', fontSize: '0.82rem' }} onClick={exportToPDF}>
                      <Download size={14} /> Export PDF
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>


    </div>
  );
}