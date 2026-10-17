'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import {
  ExternalLink,
  Github,
  ArrowRight,
  School,
  Activity,
  Utensils,
  Globe,
  CheckCircle2,
  Database,
  Layers,
  Sparkles,
  Shield,
  FileText,
} from 'lucide-react';

const CATEGORIES = [
  { id: 'all', label: 'All Selected Works' },
  { id: 'custom-software', label: 'Custom Software & ERP' },
  { id: 'web', label: 'Web Applications & Healthcare' },
];

function StatusBadge({ status }) {
  const map = {
    'In Progress': 'bg-[#4263EB]/20 text-[#748ffc] border-[#4263EB]/40',
    'In Development': 'bg-[#4263EB]/20 text-[#748ffc] border-[#4263EB]/40',
    'Prototype': 'bg-amber-500/20 text-amber-300 border-amber-500/40',
    'Planned': 'bg-slate-800 text-slate-300 border-slate-700',
    'Completed': 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
    'Live Platform': 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
  };
  const cls = map[status] || 'bg-slate-800 text-slate-300 border-slate-700';

  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold tracking-wider uppercase border ${cls}`}>
      {(status === 'In Progress' || status === 'In Development' || status === 'Live Platform' || status === 'Completed') && (
        <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
      )}
      {status}
    </span>
  );
}

export default function Projects({ data }) {
  const [activeTab, setActiveTab] = useState('all');

  const projectsList = (Array.isArray(data) ? data : []).filter(
    (p) => p.published !== false
  );

  const filteredProjects =
    activeTab === 'all'
      ? projectsList
      : projectsList.filter((p) => {
          const cat = (p.category || '').toLowerCase();
          if (activeTab === 'custom-software') return cat.includes('custom') || cat.includes('software');
          if (activeTab === 'web') return cat.includes('web') || cat.includes('health');
          return cat === activeTab;
        });

  // Specifically identify the primary projects
  const campusora = projectsList.find((p) => (p.slug || '').toLowerCase().includes('campusora'));
  const clinic = projectsList.find((p) => (p.slug || '').toLowerCase().includes('clinic') || (p.title || '').toLowerCase().includes('alaf'));
  const restaurant = projectsList.find((p) => (p.slug || '').toLowerCase().includes('restaurant') || (p.slug || '').toLowerCase().includes('cafe'));
  const studioSite = projectsList.find((p) => (p.slug || '').toLowerCase().includes('ibad-ullah-tech'));

  // Remaining projects
  const secondaryProjects = filteredProjects.filter(
    (p) =>
      p.id !== campusora?.id &&
      p.id !== clinic?.id &&
      p.id !== restaurant?.id &&
      p.id !== studioSite?.id
  );

  return (
    <section id="projects" className="py-28 lg:py-36 relative overflow-hidden bg-[#0B0C0E] text-white">
      {/* Background ambient lighting */}
      <div className="absolute top-0 right-1/4 w-[750px] h-[550px] bg-[#4263EB]/[0.05] rounded-full blur-[200px] pointer-events-none" />
      <div className="absolute inset-0 bg-dark-grid opacity-35 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-5 sm:px-8 relative z-10">

        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-16 lg:mb-20">
          <div className="max-w-3xl">
            <span className="editorial-eyebrow text-[#748ffc]">
              Featured Engineering &amp; Case Studies
            </span>
            <h2 className="display-xl font-heading text-white mt-3">
              Practical Software &amp; <span className="text-[#748ffc]">Digital Systems.</span>
            </h2>
            <p className="lead-text text-slate-400 mt-4 max-w-2xl text-base sm:text-lg">
              Genuine case studies spanning institutional ERP software, live medical practice platforms, and commercial web applications designed for stability and growth.
            </p>
          </div>

          {/* Category Filter Tabs */}
          <div className="flex flex-wrap gap-2 p-1.5 rounded-2xl bg-white/[0.04] border border-white/[0.08] self-start md:self-auto">
            {CATEGORIES.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                  activeTab === tab.id
                    ? 'bg-white text-black font-bold shadow-md'
                    : 'text-slate-400 hover:text-white hover:bg-white/[0.06]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* ── 1. FLAGSHIP 1: CAMPUSORA MULTI-INSTITUTE ERP ─────────── */}
        {campusora && (activeTab === 'all' || activeTab === 'custom-software') && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '150px' }}
            transition={{ duration: 0.55 }}
            className="mb-16 lg:mb-20"
          >
            <div className="rounded-3xl border border-white/10 bg-[#121316] overflow-hidden group hover:border-[#4263EB]/40 transition-all shadow-[0_24px_60px_rgba(0,0,0,0.45)]">
              <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">

                {/* Left Side: System Narrative & Module Specs */}
                <div className="lg:col-span-7 p-8 sm:p-12 lg:p-14 flex flex-col justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-3 mb-6">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-wider uppercase px-3 py-1 rounded-full bg-white/[0.08] text-white">
                        <School className="w-3.5 h-3.5 text-[#748ffc]" />
                        Lead Academic System
                      </span>
                      <StatusBadge status={campusora.status || 'In Progress'} />
                      <span className="text-xs text-slate-400 font-medium">
                        Multi-Institute Architecture
                      </span>
                    </div>

                    <h3 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold font-heading text-white mb-5 tracking-tight">
                      {campusora.title}
                    </h3>

                    <p className="text-base sm:text-lg text-slate-300 leading-relaxed font-normal mb-8 max-w-xl">
                      {campusora.description || 'Academic management platform designed with role-based access control (RBAC), dynamic permissions, and administrative workflows to streamline student records, attendance, fees, and parent communication.'}
                    </p>

                    {/* Architecture Modules Grid */}
                    <div className="space-y-3 mb-10">
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                        Key Modules Implemented &amp; Designed:
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm text-slate-200">
                        {Array.isArray(campusora.features) && campusora.features.length > 0 ? (
                          campusora.features.map((feat, fIdx) => (
                            <div key={fIdx} className="flex items-center gap-2.5 p-2 rounded-lg bg-white/[0.03]">
                              <CheckCircle2 className="w-4 h-4 text-[#748ffc] shrink-0" />
                              <span>{feat}</span>
                            </div>
                          ))
                        ) : (
                          <>
                            <div className="flex items-center gap-2.5 p-2 rounded-lg bg-white/[0.03]">
                              <CheckCircle2 className="w-4 h-4 text-[#748ffc] shrink-0" />
                              <span>Multi-Institute Support</span>
                            </div>
                            <div className="flex items-center gap-2.5 p-2 rounded-lg bg-white/[0.03]">
                              <CheckCircle2 className="w-4 h-4 text-[#748ffc] shrink-0" />
                              <span>Role-Based Access (RBAC)</span>
                            </div>
                            <div className="flex items-center gap-2.5 p-2 rounded-lg bg-white/[0.03]">
                              <CheckCircle2 className="w-4 h-4 text-[#748ffc] shrink-0" />
                              <span>GPA / CGPA Grading Engine</span>
                            </div>
                            <div className="flex items-center gap-2.5 p-2 rounded-lg bg-white/[0.03]">
                              <CheckCircle2 className="w-4 h-4 text-[#748ffc] shrink-0" />
                              <span>Fee Vouchers &amp; Audit Logs</span>
                            </div>
                            <div className="flex items-center gap-2.5 p-2 rounded-lg bg-white/[0.03]">
                              <CheckCircle2 className="w-4 h-4 text-[#748ffc] shrink-0" />
                              <span>Daily Attendance Registers</span>
                            </div>
                            <div className="flex items-center gap-2.5 p-2 rounded-lg bg-white/[0.03]">
                              <CheckCircle2 className="w-4 h-4 text-[#748ffc] shrink-0" />
                              <span>Parent Communication Portal</span>
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Tech Stack & Actions */}
                  <div className="pt-6 border-t border-white/[0.08] flex flex-wrap items-center justify-between gap-4">
                    <div className="flex flex-wrap items-center gap-2">
                      {(campusora.tags || campusora.technologies || ['Supabase', 'Next.js', 'PostgreSQL', 'RBAC Security', 'ERP']).map((tech) => (
                        <span
                          key={tech}
                          className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-white/[0.04] border border-white/[0.08] text-slate-300"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>

                    <Link
                      href={`/project/${campusora.slug || campusora.id}`}
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white hover:bg-slate-100 text-black text-xs font-bold transition-all shadow-md"
                    >
                      <span>Read ERP Case Study</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>

                {/* Right Side: Architectural Blueprint Panel */}
                <div className="lg:col-span-5 bg-[#16171b] p-8 sm:p-12 flex flex-col justify-between border-t lg:border-t-0 lg:border-l border-white/[0.08]">
                  <div>
                    <div className="flex items-center justify-between pb-4 border-b border-white/[0.08] mb-6">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-[#4263EB]/20 text-[#748ffc] flex items-center justify-center">
                          <Database className="w-4 h-4" />
                        </div>
                        <span className="text-sm font-bold font-heading text-white">System Architecture</span>
                      </div>
                      <span className="text-xs font-mono text-emerald-400">PostgreSQL Schema</span>
                    </div>

                    <div className="space-y-4">
                      <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/[0.06]">
                        <p className="text-[11px] uppercase tracking-wider text-[#748ffc] font-semibold mb-1">
                          Role Security Model
                        </p>
                        <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                          Supabase schema with row-level security (RLS) dynamically isolating institutional data across admins, teachers, and guardians.
                        </p>
                      </div>

                      <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/[0.06]">
                        <p className="text-[11px] uppercase tracking-wider text-[#748ffc] font-semibold mb-1">
                          Academic Grading Algorithms
                        </p>
                        <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                          Automated calculation engine computing GPA, cumulative CGPA, semester credit weights, and printable transcripts.
                        </p>
                      </div>

                      <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/[0.06]">
                        <p className="text-[11px] uppercase tracking-wider text-amber-400 font-semibold mb-1">
                          Status &amp; Verification
                        </p>
                        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                          Active undergraduate software engineering project at Air University, Islamabad.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="pt-6 border-t border-white/[0.06] flex items-center justify-between text-xs text-slate-400 font-mono">
                    <span>Air University BSSE</span>
                    <span className="text-[#748ffc]">Campusora.app</span>
                  </div>
                </div>

              </div>
            </div>
          </motion.div>
        )}

        {/* ── 2. FLAGSHIP 2: DR. ALAF KHAN CLINIC HEALTHCARE PLATFORM ─ */}
        {clinic && (activeTab === 'all' || activeTab === 'web') && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '150px' }}
            transition={{ duration: 0.55 }}
            className="mb-16 lg:mb-20"
          >
            <div className="rounded-3xl border border-white/10 bg-[#121316] overflow-hidden group hover:border-emerald-500/40 transition-all shadow-[0_24px_60px_rgba(0,0,0,0.45)]">
              <div className="grid grid-cols-1 lg:grid-cols-12 items-center">

                {/* Left Side: Authentic Screenshot Showcase */}
                <div className="lg:col-span-6 relative aspect-[16/11] bg-[#16171b] overflow-hidden group">
                  <Image
                    src={clinic.img || clinic.image || '/Meta.png'}
                    alt="Dr. Alaf Khan Clinic Healthcare Website"
                    fill
                    sizes="(max-width: 1024px) 100vw, 600px"
                    className="object-cover object-top group-hover:scale-103 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#121316] via-transparent to-transparent opacity-80" />

                  {/* Overlaid Badge */}
                  <div className="absolute top-5 left-5">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/75 backdrop-blur-md text-[11px] font-bold text-emerald-400 border border-white/10">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                      Live Verified Healthcare System
                    </span>
                  </div>

                  <div className="absolute bottom-5 left-5 right-5">
                    <span className="text-xs font-mono text-slate-300 bg-black/70 backdrop-blur-sm px-3 py-1.5 rounded-lg border border-white/10">
                      Dr. Alaf Khan Clinic Healthcare Platform
                    </span>
                  </div>
                </div>

                {/* Right Side: Editorial Case Study Breakdown */}
                <div className="lg:col-span-6 p-8 sm:p-12 lg:p-14 flex flex-col justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-3 mb-5">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-wider uppercase px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                        <Activity className="w-3.5 h-3.5 text-emerald-400" />
                        Healthcare Website &amp; Admin Panel
                      </span>
                      <StatusBadge status={clinic.status || 'Completed'} />
                    </div>

                    <h3 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold font-heading text-white mb-4 tracking-tight">
                      {clinic.title}
                    </h3>

                    <p className="text-sm sm:text-base text-slate-300 leading-relaxed mb-6 font-normal">
                      {clinic.description || 'Developed a professional healthcare website for Dr. Alaf Khan. Built a complete administrative control panel for managing medical services, health blog articles, categories, patient FAQs, clinic gallery, and SEO configuration.'}
                    </p>

                    {/* Verified Capabilities */}
                    <div className="space-y-2.5 mb-8">
                      {Array.isArray(clinic.features) && clinic.features.length > 0 ? (
                        clinic.features.map((feat, fIdx) => (
                          <div key={fIdx} className="flex items-center gap-2.5 text-xs sm:text-sm text-slate-200">
                            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                            <span>{feat}</span>
                          </div>
                        ))
                      ) : (
                        <>
                          <div className="flex items-center gap-2.5 text-xs sm:text-sm text-slate-200">
                            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                            <span>Admin Panel: Manage services, FAQs, blog &amp; SEO settings</span>
                          </div>
                          <div className="flex items-center gap-2.5 text-xs sm:text-sm text-slate-200">
                            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                            <span>Instant WhatsApp appointment routing for patients</span>
                          </div>
                          <div className="flex items-center gap-2.5 text-xs sm:text-sm text-slate-200">
                            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                            <span>Responsive patient interface &amp; clinic map integration</span>
                          </div>
                        </>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-2 mb-8">
                      {(clinic.tags || clinic.technologies || ['Healthcare CMS', 'Admin Dashboard', 'WhatsApp Routing', 'Local SEO', 'Responsive UI']).map((tag) => (
                        <span
                          key={tag}
                          className="px-3 py-1 rounded-lg text-xs font-semibold bg-white/[0.04] border border-white/[0.08] text-slate-300"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="pt-6 border-t border-white/[0.08] flex flex-wrap items-center gap-3.5">
                    <Link
                      href={`/project/${clinic.slug || clinic.id}`}
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white hover:bg-slate-100 text-black text-xs font-bold transition-all shadow-md"
                    >
                      <span>Read Clinic Case Study</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>

                    {clinic.liveUrl && (
                      <a
                        href={clinic.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-4 py-3 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] text-white text-xs font-semibold border border-white/[0.1] transition-all"
                      >
                        <span>Visit Live Website</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                </div>

              </div>
            </div>
          </motion.div>
        )}

        {/* ── 3. SECONDARY EDITORIAL DUO: RESTAURANT & PORTFOLIO ───── */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
          
          {/* Restaurant System Card */}
          {restaurant && (activeTab === 'all' || activeTab === 'web' || activeTab === 'custom-software') && (
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '150px' }}
              transition={{ duration: 0.45 }}
              className="p-8 sm:p-10 rounded-3xl bg-[#121316] border border-white/10 hover:border-amber-400/40 transition-all flex flex-col justify-between group shadow-xl"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-5">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-wider uppercase text-amber-400">
                    <Utensils className="w-3.5 h-3.5" />
                    Hospitality Software
                  </span>
                  <StatusBadge status={restaurant.status || 'Prototype'} />
                </div>

                <h4 className="text-2xl font-bold font-heading text-white group-hover:text-amber-300 transition-colors mb-3">
                  {restaurant.title}
                </h4>

                <p className="text-sm text-slate-300 leading-relaxed mb-6">
                  {restaurant.description || 'Restaurant ordering platform with digital menu, cart, checkout, delivery/pickup flows, admin dashboard, and kitchen display screen (KDS).'}
                </p>

                <div className="space-y-2 mb-8">
                  <div className="flex items-center gap-2 text-xs text-slate-300">
                    <CheckCircle2 className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    <span>Customer ordering flows (dine-in, pickup, delivery)</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-300">
                    <CheckCircle2 className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    <span>Kitchen Display System (KDS) &amp; order updates</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-300">
                    <CheckCircle2 className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    <span>Admin order management &amp; receipt generation</span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 mb-8">
                  {['Supabase', 'Next.js', 'KDS Screen', 'Real-time Orders'].map((t) => (
                    <span
                      key={t}
                      className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-white/[0.04] border border-white/[0.08] text-slate-300"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-6 border-t border-white/[0.08] flex items-center justify-between">
                <Link
                  href={`/project/${restaurant.slug || restaurant.id}`}
                  className="inline-flex items-center gap-2 text-xs font-bold text-white hover:text-amber-300 group-hover:gap-2.5 transition-all"
                >
                  <span>System Architecture</span>
                  <ArrowRight className="w-4 h-4 text-amber-400" />
                </Link>
              </div>
            </motion.div>
          )}

          {/* IBAD ULLAH TECH Studio Platform Card */}
          {studioSite && (activeTab === 'all' || activeTab === 'web') && (
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '150px' }}
              transition={{ duration: 0.45, delay: 0.08 }}
              className="p-8 sm:p-10 rounded-3xl bg-[#121316] border border-white/10 hover:border-[#4263EB]/40 transition-all flex flex-col justify-between group shadow-xl"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-5">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-wider uppercase text-[#748ffc]">
                    <Globe className="w-3.5 h-3.5" />
                    Studio Digital Platform
                  </span>
                  <StatusBadge status="Live in Production" />
                </div>

                <h4 className="text-2xl font-bold font-heading text-white group-hover:text-[#748ffc] transition-colors mb-3">
                  {studioSite.title}
                </h4>

                <p className="text-sm text-slate-300 leading-relaxed mb-6">
                  The official digital platform for IBAD ULLAH TECH. Features an interactive project configurator, administrative CMS, verified credentials, and responsive editorial layout.
                </p>

                <div className="space-y-2 mb-8">
                  <div className="flex items-center gap-2 text-xs text-slate-300">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#748ffc] shrink-0" />
                    <span>Dynamic Administrative CMS for full content control</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-300">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#748ffc] shrink-0" />
                    <span>Interactive project scope &amp; budget configurator</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-300">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#748ffc] shrink-0" />
                    <span>Verified CV preview modal &amp; downloadable A4 PDF</span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 mb-8">
                  {['Next.js 14', 'Tailwind CSS', 'Admin CMS', 'Vercel'].map((t) => (
                    <span
                      key={t}
                      className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-white/[0.04] border border-white/[0.08] text-slate-300"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-6 border-t border-white/[0.08] flex items-center justify-between">
                <a
                  href="https://www.ibadullah.tech/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-xs font-bold text-white hover:text-[#748ffc] transition-all"
                >
                  <span>Visit Production URL</span>
                  <ExternalLink className="w-3.5 h-3.5 text-[#748ffc]" />
                </a>

                <a
                  href="https://github.com/EngrIbadUllah/portfolio"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] text-slate-400 hover:text-white transition-all"
                  title="GitHub Repository"
                >
                  <Github className="w-4 h-4" />
                </a>
              </div>
            </motion.div>
          )}

        </div>

        {/* ── 4. ADDITIONAL & CUSTOM PROJECTS (CMS) ─────────── */}
        {secondaryProjects.length > 0 && (
          <div className="mt-8 mb-16">
            <div className="flex items-center gap-2 mb-8">
              <span className="editorial-eyebrow text-[#748ffc]">Additional Systems &amp; Deployments</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {secondaryProjects.map((proj) => (
                <motion.div
                  key={proj.id}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '150px' }}
                  className="p-7 rounded-3xl bg-[#121316] border border-white/10 hover:border-[#4263EB]/40 transition-all flex flex-col justify-between group shadow-xl"
                >
                  <div>
                    <div className="relative aspect-video rounded-2xl overflow-hidden mb-5 bg-[#16171b] border border-white/10">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={proj.image || proj.img || '/Meta.png'}
                        alt={proj.title}
                        className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-500"
                      />
                      <div className="absolute top-3 right-3">
                        <StatusBadge status={proj.status || 'Active'} />
                      </div>
                    </div>

                    <span className="text-[10px] font-bold text-[#748ffc] uppercase tracking-wider block mb-1">
                      {proj.category || 'Custom Software'}
                    </span>

                    <h4 className="text-xl font-bold font-heading text-white group-hover:text-[#748ffc] transition-colors mb-2">
                      {proj.title}
                    </h4>

                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed mb-4 line-clamp-3">
                      {proj.description}
                    </p>

                    {proj.tags && proj.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mb-6">
                        {proj.tags.slice(0, 4).map((t, idx) => (
                          <span
                            key={idx}
                            className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-white/[0.04] border border-white/[0.08] text-slate-300"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="pt-4 border-t border-white/[0.08] flex items-center justify-between">
                    <Link
                      href={`/project/${proj.slug || proj.id}`}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-white hover:text-[#748ffc] transition-all"
                    >
                      <span>View Case Study</span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#748ffc]" />
                    </Link>

                    {proj.liveUrl && (
                      <a
                        href={proj.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] text-slate-300 hover:text-white transition-colors"
                        title="Live Website"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        )}

      </div>
    </section>
  );
}
