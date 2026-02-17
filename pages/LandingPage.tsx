import React from 'react';
import { motion } from 'framer-motion';

interface LandingPageProps {
  onGetStarted: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onGetStarted }) => {
  return (
    <div className="min-h-screen flex flex-col relative studio-noise overflow-hidden bg-studio-base">
      {/* Background grid: thin lines, 28px spacing, subtle but visible */}
      <div className="absolute inset-0 pointer-events-none z-0 studio-grid-landing" aria-hidden />
      {/* Radial gradient from top-left: brightens top-left, darker toward bottom-right */}
      <div
        className="absolute inset-0 pointer-events-none z-0"
        style={{
          background: 'radial-gradient(ellipse 120% 100% at 0% 0%, rgba(255,255,255,0.04) 0%, transparent 45%), radial-gradient(ellipse 80% 60% at 0% 0%, rgba(255,122,0,0.03) 0%, transparent 50%)',
        }}
      />

      {/* Nav */}
      <nav className="relative z-10 flex items-center justify-between px-6 py-4 max-w-6xl mx-auto w-full">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-studio-saffron flex items-center justify-center">
            <span className="text-studio-base font-bold text-sm">V</span>
          </div>
          <span className="text-lg font-bold text-studio-text-primary">VEDA</span>
        </div>
        <div className="flex items-center gap-6">
          <a href="#features" className="text-sm text-studio-text-primary hover:text-studio-saffron transition-colors">
            Features
          </a>
          <a href="#languages" className="text-sm text-studio-text-primary hover:text-studio-saffron transition-colors">
            Languages
          </a>
          <button
            type="button"
            onClick={onGetStarted}
            className="px-4 py-2 rounded-xl bg-studio-saffron text-white font-semibold text-sm hover:opacity-90 transition-opacity"
          >
            Open Studio
          </button>
        </div>
      </nav>

      {/* Hero */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-6 text-center">
        <motion.p
          className="text-sm text-studio-text-secondary mb-2 flex items-center gap-1.5 justify-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          <span className="w-1.5 h-1.5 rounded-full bg-studio-saffron" />
          Enterprise Voice AI
        </motion.p>
        <motion.h1
          className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight mb-4"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          <span className="text-studio-text-primary">Voice AI </span>
          <span className="text-studio-saffron">Built for India</span>
        </motion.h1>
        <motion.p
          className="text-lg text-studio-text-secondary max-w-xl mx-auto mb-10 leading-relaxed"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          A premium voice engineering studio. Configure personas, languages, dialects, and voice parameters with{' '}
          <strong className="text-studio-text-primary">studio-grade precision.</strong>
        </motion.p>
        <motion.div
          className="flex flex-col sm:flex-row gap-3 justify-center items-center"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          <button
            type="button"
            onClick={onGetStarted}
            className="px-6 py-3.5 rounded-xl bg-studio-saffron text-white font-semibold hover:opacity-90 transition-opacity flex items-center gap-2"
          >
            Open Studio
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
          </button>
          <button
            type="button"
            className="px-6 py-3.5 rounded-xl bg-studio-elevated border border-studio-divider text-studio-text-primary font-medium hover:bg-studio-border transition-colors"
          >
            Watch Demo
          </button>
        </motion.div>

        {/* Stats */}
        <motion.div
          className="grid grid-cols-2 sm:grid-cols-4 gap-8 mt-16 max-w-3xl"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          {[
            { value: '22+', label: 'LANGUAGES' },
            { value: '120+', label: 'DIALECTS' },
            { value: '<2s', label: 'LATENCY' },
            { value: '99.5%', label: 'UPTIME' },
          ].map((stat) => (
            <div key={stat.label} className="text-center">
              <div className="text-2xl font-bold text-studio-text-primary">{stat.value}</div>
              <div className="text-[10px] text-studio-text-secondary uppercase tracking-widest mt-0.5">{stat.label}</div>
            </div>
          ))}
        </motion.div>
      </div>

      {/* Studio-Grade Features section */}
      <section className="relative z-10 px-6 pb-20 pt-12 text-center">
        <h2 className="text-2xl font-bold text-studio-text-primary mb-2">Studio-Grade Features</h2>
        <p className="text-sm text-studio-text-secondary">Built for enterprise voice teams</p>
      </section>

      {/* Footer */}
      <footer className="relative z-10 px-6 py-4 flex items-center justify-between max-w-6xl mx-auto w-full text-[10px] text-studio-text-secondary">
        <span>©2026 VEDA Voice AI - Enterprise Platform</span>
        <div className="flex gap-1.5">
          <span className="w-2 h-2 rounded-full bg-studio-saffron" />
          <span className="w-2 h-2 rounded-full bg-studio-green" />
          <span className="w-2 h-2 rounded-full bg-studio-text-secondary" />
        </div>
      </footer>
    </div>
  );
};
