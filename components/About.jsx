'use client';

import Image from 'next/image';
import { motion } from 'framer-motion';
import {
  MapPin,
  GraduationCap,
  FileText,
  ArrowRight,
  Building2,
  Code2,
  CheckCircle2,
  Award,
  Sparkles,
} from 'lucide-react';

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 18 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.55, delay, ease: [0.16, 1, 0.3, 1] },
});

export default function About({ data, onOpenResume }) {
  const aboutData = data || {};

  return (
    <section id="about" className="py-28 lg:py-36 relative overflow-hidden bg-white border-b border-black/[0.06]">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 relative z-10">

        {/* Section Header */}
        <div className="max-w-3xl mb-16 lg:mb-20">
          <motion.div {...fadeUp(0)}>
            <span className="editorial-eyebrow">Founder Profile &amp; Provenance</span>
          </motion.div>
          <motion.h2 {...fadeUp(0.06)} className="display-xl font-heading text-[#0B0C0E] mt-3">
            Academic rigor meeting{' '}
            <span className="text-[#4263EB]">dependable execution.</span>
          </motion.h2>
          <motion.p {...fadeUp(0.12)} className="lead-text text-slate-600 mt-4 max-w-2xl">
            A software engineering undergraduate grounded in formal computer science fundamentals, dedicated to building reliable digital software and helping businesses grow online.
          </motion.p>
        </div>

        {/* Two-Column Editorial Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">

          {/* ── Left Column: Museum-Grade Founder Portrait & Provenance ─ */}
          <motion.div
            {...fadeUp(0.1)}
            className="lg:col-span-5 flex flex-col gap-6"
          >
            {/* Museum-Grade Photo Frame */}
            <div className="relative aspect-[4/5] w-full rounded-3xl overflow-hidden bg-slate-100 border border-black/[0.08] shadow-[0_20px_48px_rgba(0,0,0,0.06)] group">
              <Image
                src={aboutData.photoUrl || '/Photo.jpg'}
                alt="Ibad Ullah — Founder, IBAD ULLAH TECH"
                fill
                sizes="(max-width: 1024px) 100vw, 480px"
                className="object-cover object-center group-hover:scale-102 transition-transform duration-700"
                priority
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />

              {/* Founder Verified Plaque */}
              <div className="absolute bottom-0 left-0 right-0 p-7 text-white">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-[10px] font-bold uppercase tracking-wider text-white mb-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#4263EB]" />
                  {aboutData.role || 'Founder & Software Engineer'}
                </div>
                <h3 className="text-2xl font-bold font-heading">{aboutData.name || 'Ibad Ullah'}</h3>
                <p className="text-xs text-slate-300 mt-0.5">
                  {aboutData.institution || 'Air University Islamabad'} · {aboutData.degree || 'BS Software Engineering'}
                </p>
              </div>
            </div>

            {/* Verified Academic & Location Highlights */}
            <div className="grid grid-cols-2 gap-3.5">
              <div className="p-4 rounded-2xl bg-[#FAFBFD] border border-black/[0.06]">
                <div className="flex items-center gap-1.5 text-[#4263EB] mb-1.5">
                  <GraduationCap className="w-4 h-4" />
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Academic Standing</span>
                </div>
                <p className="text-xs font-bold text-[#0B0C0E]">{aboutData.semester || '3rd Semester'} (CGPA 2.9)</p>
                <p className="text-[11px] text-slate-500 mt-0.5">{aboutData.institution || 'Air University'} (2025-2029)</p>
              </div>

              <div className="p-4 rounded-2xl bg-[#FAFBFD] border border-black/[0.06]">
                <div className="flex items-center gap-1.5 text-[#4263EB] mb-1.5">
                  <MapPin className="w-4 h-4" />
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Base &amp; Reach</span>
                </div>
                <p className="text-xs font-bold text-[#0B0C0E]">{aboutData.location || 'Islamabad, Pakistan'}</p>
                <p className="text-[11px] text-slate-500 mt-0.5">Available Remote &amp; On-Site</p>
              </div>
            </div>
          </motion.div>

          {/* ── Right Column: Editorial Biography & Impact ─────── */}
          <motion.div
            {...fadeUp(0.15)}
            className="lg:col-span-7 flex flex-col justify-between gap-8"
          >
            {/* Pull Quote */}
            <blockquote className="border-l-3 border-[#4263EB] pl-6 py-1">
              <p className="text-xl sm:text-2xl lg:text-3xl text-[#0B0C0E] leading-relaxed font-heading font-semibold">
                &ldquo;{aboutData.careerGoal || 'Bridging formal university software engineering rigor with dependable digital execution for businesses, healthcare practices, and educational institutions.'}&rdquo;
              </p>
            </blockquote>

            {/* Detailed Authentic Biography */}
            <div className="space-y-4 text-base sm:text-lg text-slate-600 leading-relaxed font-normal whitespace-pre-line">
              {aboutData.bio ? (
                <p>{aboutData.bio}</p>
              ) : (
                <>
                  <p>
                    I am Ibad Ullah, an undergraduate pursuing my BS in Software Engineering at Air University, Islamabad, and the founder of IBAD ULLAH TECH. I build robust websites, develop custom management systems, and engineer data-backed digital presence strategies for real-world clients.
                  </p>
                  <p>
                    My technical practice spans object-oriented software engineering in C++, data structure design, full-stack web architectures with Next.js and Supabase, and comprehensive local search optimization. As Social Media Manager at ITSimplera Solutions and technical lead at my own studio, I combine code reliability with measurable audience growth.
                  </p>
                  <p>
                    My long-term mission is to keep advancing in software engineering, backend systems, and database architecture while delivering scalable, high-speed digital products.
                  </p>
                </>
              )}
            </div>

            {/* 4 Quantitative Studio Metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-4 border-y border-black/[0.08]">
              <div>
                <span className="text-2xl sm:text-3xl font-extrabold font-heading text-[#0B0C0E] block">
                  3+ Yrs
                </span>
                <span className="text-xs text-slate-500 font-medium">
                  Content &amp; Social Growth
                </span>
              </div>
              <div>
                <span className="text-2xl sm:text-3xl font-extrabold font-heading text-[#4263EB] block">
                  2.9
                </span>
                <span className="text-xs text-slate-500 font-medium">
                  Air University CGPA
                </span>
              </div>
              <div>
                <span className="text-2xl sm:text-3xl font-extrabold font-heading text-[#0B0C0E] block">
                  4+
                </span>
                <span className="text-xs text-slate-500 font-medium">
                  Software Systems
                </span>
              </div>
              <div>
                <span className="text-2xl sm:text-3xl font-extrabold font-heading text-[#4263EB] block">
                  100%
                </span>
                <span className="text-xs text-slate-500 font-medium">
                  Verified Documentation
                </span>
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <a href="#contact" className="btn-primary">
                <span>Start a Project Inquiry</span>
                <ArrowRight className="w-4 h-4" />
              </a>

              {onOpenResume && (
                <button onClick={onOpenResume} className="btn-secondary" type="button">
                  <FileText className="w-4 h-4 text-[#4263EB]" />
                  <span>Inspect Verified CV (PDF)</span>
                </button>
              )}
            </div>

          </motion.div>

        </div>
      </div>
    </section>
  );
}
