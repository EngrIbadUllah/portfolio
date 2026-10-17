'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import {
  ArrowRight,
  FileText,
  Github,
  Linkedin,
  Sparkles,
  School,
  Activity,
  Layers,
  Database,
  ShieldCheck,
  CheckCircle2,
  ExternalLink,
} from 'lucide-react';

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.55, delay, ease: [0.16, 1, 0.3, 1] },
});

export default function Hero({ data, onOpenResume }) {
  const [activePreview, setActivePreview] = useState('campusora');

  const heroData = data || {};
  const heroName = heroData.name || 'IBAD ULLAH TECH';
  const heroTitle = heroData.title || 'Digital Growth. Smart Technology. Real Results.';
  const heroTagline = heroData.tagline || heroData.description || 'High-performance web applications, custom management software, and digital presence strategies engineered for growing businesses, educational institutions, and healthcare clinics. Founded by Ibad Ullah — combining academic software engineering rigor with dependable execution.';
  const statusBadge = heroData.statusBadge || 'Islamabad, PK · Air University BS Software Engineering';
  const ctaPrimaryText = heroData.ctaPrimaryText || 'Explore Selected Works';
  const ctaPrimaryLink = heroData.ctaPrimaryLink || '#projects';
  const ctaSecondaryText = heroData.ctaSecondaryText || 'Scope Configurator';
  const ctaSecondaryLink = heroData.ctaSecondaryLink || '#configurator';

  return (
    <section className="relative pt-36 pb-28 md:pt-48 md:pb-36 overflow-hidden bg-[#FAFBFD] border-b border-black/[0.06]">
      {/* Subtle architectural studio background grid */}
      <div className="absolute inset-0 bg-studio-grid pointer-events-none opacity-60" aria-hidden="true" />

      {/* Gentle restrained cobalt ambient accent */}
      <div className="absolute -top-40 right-1/4 w-[650px] h-[650px] bg-[#4263EB]/[0.04] rounded-full blur-[180px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-5 sm:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center">

          {/* ── Left Column: Grand Studio Headline & Authority ─────── */}
          <motion.div
            className="lg:col-span-7 flex flex-col items-start"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4 }}
          >
            {/* Status Pill & Institutional Anchor */}
            <motion.div {...fadeUp(0)} className="mb-7">
              <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-white border border-black/[0.08] shadow-xs text-xs">
                <span className="w-2 h-2 rounded-full bg-[#4263EB] shrink-0 shadow-[0_0_8px_rgba(66,99,235,0.7)] animate-pulse" />
                <span className="font-bold text-[#0B0C0E]">{statusBadge}</span>
              </div>
            </motion.div>

            {/* Studio Eyebrow & Display-2XL Headline */}
            <motion.div {...fadeUp(0.08)} className="mb-7">
              <p className="editorial-eyebrow mb-3.5">
                {heroName.toUpperCase()} · CREATIVE TECHNOLOGY STUDIO
              </p>
              <h1 className="display-2xl text-[#0B0C0E] font-heading font-extrabold tracking-tight whitespace-pre-line">
                {heroTitle === 'Digital Growth. Smart Technology. Real Results.' ? (
                  <>
                    Digital Growth.<br />
                    <span className="text-[#4263EB]">Smart Technology.</span><br />
                    <span className="text-slate-400">Real Results.</span>
                  </>
                ) : (
                  heroTitle
                )}
              </h1>
            </motion.div>

            {/* Studio Narrative Sub-Copy */}
            <motion.p
              {...fadeUp(0.16)}
              className="lead-text text-slate-600 max-w-xl mb-10 text-base sm:text-lg lg:text-xl font-normal leading-relaxed whitespace-pre-line"
            >
              {heroTagline}
            </motion.p>

            {/* High-Contrast Studio CTA Cluster */}
            <motion.div
              {...fadeUp(0.22)}
              className="flex flex-wrap items-center gap-3.5 mb-12"
            >
              <a href={ctaPrimaryLink} className="btn-primary text-sm sm:text-base py-3 px-6 sm:px-7">
                <span>{ctaPrimaryText}</span>
                <ArrowRight className="w-4 h-4" />
              </a>

              <a href={ctaSecondaryLink} className="btn-cobalt text-sm sm:text-base py-3 px-6 sm:px-7">
                <Sparkles className="w-4 h-4" />
                <span>{ctaSecondaryText}</span>
              </a>

              {onOpenResume && (
                <button
                  onClick={onOpenResume}
                  className="btn-secondary text-sm sm:text-base py-3 px-5 sm:px-6"
                  type="button"
                  title="View Verified Curriculum Vitae"
                >
                  <FileText className="w-4 h-4 text-[#4263EB]" />
                  <span>Verified CV</span>
                </button>
              )}
            </motion.div>

            {/* Direct Verified Communication Channels */}
            <motion.div
              {...fadeUp(0.28)}
              className="flex flex-wrap items-center gap-3 pt-6 border-t border-black/[0.08] w-full"
            >
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                Direct Channels
              </span>

              <a
                href="https://wa.me/923158896730"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100/90 text-emerald-800 border border-emerald-200 text-xs font-semibold transition-colors"
              >
                <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse" />
                WhatsApp: +92 315 8896730
              </a>

              <a
                href="https://www.linkedin.com/in/ibad-ullah-b28a413a7/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-slate-50 text-slate-700 hover:text-[#0B0C0E] border border-black/[0.08] text-xs font-medium transition-colors"
              >
                <Linkedin className="w-3.5 h-3.5 text-[#4263EB]" />
                LinkedIn
              </a>

              <a
                href="https://github.com/EngrIbadUllah"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-slate-50 text-slate-700 hover:text-[#0B0C0E] border border-black/[0.08] text-xs font-medium transition-colors"
              >
                <Github className="w-3.5 h-3.5 text-slate-700" />
                GitHub
              </a>
            </motion.div>
          </motion.div>

          {/* ── Right Column: Architectural Flagship Systems Frame ─────── */}
          <motion.div
            className="lg:col-span-5"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="relative rounded-3xl bg-[#0B0C0E] text-white border border-white/10 shadow-[0_24px_60px_-12px_rgba(0,0,0,0.35)] overflow-hidden">
              
              {/* Studio Window Chrome / Header */}
              <div className="px-5 py-4 border-b border-white/10 bg-[#121316] flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80" />
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
                  </div>
                  <span className="text-[11px] font-mono font-medium text-slate-400 pl-2 border-l border-white/10">
                    systems.ibadullah.tech
                  </span>
                </div>

                <div className="flex items-center gap-1.5 text-[10px] font-semibold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Active Engineering
                </div>
              </div>

              {/* Interactive Showcase Switcher Tabs */}
              <div className="p-3 bg-white/[0.03] border-b border-white/10 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setActivePreview('campusora')}
                  className={`px-3 py-2 rounded-xl text-xs font-semibold transition-all flex items-center justify-center gap-2 ${
                    activePreview === 'campusora'
                      ? 'bg-white text-black shadow-md font-bold'
                      : 'text-slate-400 hover:text-white hover:bg-white/[0.05]'
                  }`}
                >
                  <School className="w-3.5 h-3.5 text-[#4263EB]" />
                  <span>Campusora ERP</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActivePreview('clinic')}
                  className={`px-3 py-2 rounded-xl text-xs font-semibold transition-all flex items-center justify-center gap-2 ${
                    activePreview === 'clinic'
                      ? 'bg-white text-black shadow-md font-bold'
                      : 'text-slate-400 hover:text-white hover:bg-white/[0.05]'
                  }`}
                >
                  <Activity className="w-3.5 h-3.5 text-emerald-500" />
                  <span>Dr. Alaf Clinic</span>
                </button>
              </div>

              {/* Showcase Body Preview */}
              <div className="p-6 sm:p-7">
                <AnimatePresence mode="wait">
                  {activePreview === 'campusora' ? (
                    <motion.div
                      key="campusora"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.25 }}
                    >
                      <div className="flex items-center justify-between mb-4">
                        <span className="text-[10px] font-mono uppercase tracking-wider text-[#748ffc] font-semibold">
                          Institutional Architecture
                        </span>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#4263EB]/20 text-[#748ffc] border border-[#4263EB]/40 font-semibold">
                          Lead Prototype
                        </span>
                      </div>

                      <h3 className="text-xl font-bold font-heading text-white mb-2">
                        Campusora (Multi-Institute ERP)
                      </h3>

                      <p className="text-xs sm:text-sm text-slate-300 leading-relaxed mb-5">
                        School and academic management platform with role-based access control (RBAC), GPA/CGPA computation engine, fee vouchers, and parent portal.
                      </p>

                      {/* Architecture Modules Blueprint */}
                      <div className="space-y-2 mb-6">
                        <div className="p-2.5 rounded-xl bg-white/[0.04] border border-white/[0.06] flex items-center justify-between text-xs">
                          <span className="text-slate-300 font-medium">Multi-Tenant Database</span>
                          <span className="text-[11px] font-mono text-[#748ffc]">Supabase / RLS</span>
                        </div>
                        <div className="p-2.5 rounded-xl bg-white/[0.04] border border-white/[0.06] flex items-center justify-between text-xs">
                          <span className="text-slate-300 font-medium">Access Control</span>
                          <span className="text-[11px] font-mono text-emerald-400">Admin · Teacher · Parent</span>
                        </div>
                        <div className="p-2.5 rounded-xl bg-white/[0.04] border border-white/[0.06] flex items-center justify-between text-xs">
                          <span className="text-slate-300 font-medium">Academic Engine</span>
                          <span className="text-[11px] font-mono text-slate-400">GPA / CGPA Analytics</span>
                        </div>
                      </div>

                      {/* Callout Footer */}
                      <div className="pt-4 border-t border-white/10 flex items-center justify-between">
                        <span className="text-xs text-slate-400">
                          Air University Software Project
                        </span>
                        <a
                          href="#projects"
                          className="text-xs font-semibold text-[#748ffc] hover:underline flex items-center gap-1"
                        >
                          <span>Full Specs</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="clinic"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.25 }}
                    >
                      <div className="flex items-center justify-between mb-4">
                        <span className="text-[10px] font-mono uppercase tracking-wider text-emerald-400 font-semibold">
                          Healthcare Platform
                        </span>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-semibold">
                          Completed Work
                        </span>
                      </div>

                      <h3 className="text-xl font-bold font-heading text-white mb-2">
                        Dr. Alaf Khan Clinic Platform
                      </h3>

                      <p className="text-xs sm:text-sm text-slate-300 leading-relaxed mb-5">
                        Professional clinic website with full administrative CMS for treatments, patient FAQs, instant WhatsApp appointment routing, and Google Search SEO.
                      </p>

                      {/* Authentic Screenshot Banner Preview */}
                      <div className="relative aspect-[16/8] rounded-xl overflow-hidden mb-5 border border-white/10 bg-[#16171b]">
                        <Image
                          src="/Meta.png"
                          alt="Dr. Alaf Khan Clinic Healthcare Website"
                          fill
                          sizes="(max-width: 768px) 100vw, 420px"
                          className="object-cover object-top"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                        <span className="absolute bottom-2 left-3 text-[10px] font-mono text-slate-300 bg-black/60 px-2 py-0.5 rounded">
                          Live Healthcare CMS
                        </span>
                      </div>

                      {/* Callout Footer */}
                      <div className="pt-4 border-t border-white/10 flex items-center justify-between">
                        <span className="text-xs text-slate-400">
                          Complete Patient System
                        </span>
                        <a
                          href="#projects"
                          className="text-xs font-semibold text-emerald-400 hover:underline flex items-center gap-1"
                        >
                          <span>View Case Study</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Bottom Colophon Bar */}
              <div className="px-6 py-3.5 bg-[#121316] border-t border-white/10 flex items-center justify-between text-xs text-slate-400 font-mono">
                <span className="flex items-center gap-1.5">
                  <Database className="w-3.5 h-3.5 text-[#748ffc]" />
                  <span>PostgreSQL · Supabase · Vercel</span>
                </span>
                <span className="text-[11px] text-slate-500">
                  IBAD ULLAH TECH
                </span>
              </div>

            </div>
          </motion.div>

        </div>
      </div>
    </section>
  );
}
