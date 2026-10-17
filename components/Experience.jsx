'use client';

import { motion } from 'framer-motion';
import {
  GraduationCap,
  Briefcase,
  Calendar,
  MapPin,
  CheckCircle2,
  Award,
  Building,
  Sparkles,
} from 'lucide-react';

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 18 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '150px' },
  transition: { duration: 0.5, delay, ease: [0.16, 1, 0.3, 1] },
});

export default function Experience({ data }) {
  const items = Array.isArray(data) && data.length > 0 ? data : [];

  const educationItems = items.filter((item) => item.type === 'education');
  const workItems = items.filter((item) => item.type === 'work');

  return (
    <section id="experience" className="py-28 lg:py-36 relative overflow-hidden bg-[#FAFBFD] border-b border-black/[0.06]">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="max-w-3xl mb-16 lg:mb-20">
          <motion.div {...fadeUp(0)}>
            <span className="editorial-eyebrow">Academic &amp; Professional Milestones</span>
          </motion.div>
          <motion.h2 {...fadeUp(0.06)} className="display-xl font-heading text-[#0B0C0E] mt-3 mb-4">
            Education, Leadership &amp; <span className="text-[#4263EB]">Experience.</span>
          </motion.h2>
          <motion.p {...fadeUp(0.12)} className="lead-text text-slate-600 max-w-2xl">
            A verified record connecting undergraduate software engineering studies at Air University with real industry roles at ITSimplera Solutions and dynamic venture execution at IBAD ULLAH TECH.
          </motion.p>
        </div>

        {/* Dual Column Layout: Academic Education vs Professional Leadership */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-start">

          {/* ── Left Column: Academic Education ─────────────── */}
          <div>
            <div className="flex items-center gap-3.5 mb-8 pb-4 border-b border-black/[0.08]">
              <div className="w-10 h-10 rounded-2xl bg-[#4263EB]/10 text-[#4263EB] flex items-center justify-center shrink-0">
                <GraduationCap className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-xl font-bold font-heading text-[#0B0C0E]">
                  Academic Education
                </h3>
                <p className="text-xs text-slate-500 font-medium">
                  Computer Science &amp; Software Engineering Foundation
                </p>
              </div>
            </div>

            <div className="space-y-6">
              {educationItems.map((edu, index) => (
                <motion.div
                  key={edu.id || index}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '150px' }}
                  transition={{ duration: 0.45, delay: index * 0.08 }}
                  className="p-7 rounded-3xl bg-white border border-black/[0.08] shadow-[0_4px_20px_rgba(0,0,0,0.03)] group hover:border-[#4263EB]/40 hover:shadow-lg transition-all"
                >
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div>
                      <h4 className="text-lg font-bold font-heading text-[#0B0C0E] group-hover:text-[#4263EB] transition-colors">
                        {edu.title}
                      </h4>
                      <p className="text-xs font-semibold text-[#4263EB] mt-0.5">
                        {edu.organization}
                      </p>
                    </div>

                    {edu.current && (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                        Active Degree
                      </span>
                    )}
                  </div>

                  <p className="text-sm text-slate-600 leading-relaxed mb-5">
                    {edu.description}
                  </p>

                  <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-500 pt-4 border-t border-black/[0.05]">
                    {edu.period && (
                      <span className="inline-flex items-center gap-1.5 font-medium">
                        <Calendar className="w-3.5 h-3.5 text-[#4263EB]" />
                        {edu.period}
                      </span>
                    )}
                    {edu.location && (
                      <span className="inline-flex items-center gap-1.5 font-medium">
                        <MapPin className="w-3.5 h-3.5 text-[#4263EB]" />
                        {edu.location}
                      </span>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* ── Right Column: Professional Experience & Work ─── */}
          <div>
            <div className="flex items-center gap-3.5 mb-8 pb-4 border-b border-black/[0.08]">
              <div className="w-10 h-10 rounded-2xl bg-[#0B0C0E] text-white flex items-center justify-center shrink-0">
                <Briefcase className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-xl font-bold font-heading text-[#0B0C0E]">
                  Professional Leadership &amp; Practice
                </h3>
                <p className="text-xs text-slate-500 font-medium">
                  Industry Roles &amp; Digital Studio Execution
                </p>
              </div>
            </div>

            <div className="space-y-6">
              {workItems.map((work, index) => (
                <motion.div
                  key={work.id || index}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '150px' }}
                  transition={{ duration: 0.45, delay: index * 0.08 }}
                  className="p-7 rounded-3xl bg-white border border-black/[0.08] shadow-[0_4px_20px_rgba(0,0,0,0.03)] group hover:border-[#4263EB]/40 hover:shadow-lg transition-all"
                >
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div>
                      <h4 className="text-lg font-bold font-heading text-[#0B0C0E] group-hover:text-[#4263EB] transition-colors">
                        {work.title}
                      </h4>
                      <p className="text-xs font-semibold text-[#4263EB] mt-0.5">
                        {work.organization}
                      </p>
                    </div>

                    {work.current && (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold bg-[#4263EB]/10 text-[#4263EB] border border-[#4263EB]/25 shrink-0">
                        Current Role
                      </span>
                    )}
                  </div>

                  <p className="text-sm text-slate-600 leading-relaxed mb-4">
                    {work.description}
                  </p>

                  {work.highlights && work.highlights.length > 0 && (
                    <div className="space-y-2 mb-5">
                      {work.highlights.map((h, i) => (
                        <div key={i} className="flex items-start gap-2 text-xs text-slate-600">
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#4263EB] shrink-0 mt-0.5" />
                          <span>{h}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-500 pt-4 border-t border-black/[0.05]">
                    {work.period && (
                      <span className="inline-flex items-center gap-1.5 font-medium">
                        <Calendar className="w-3.5 h-3.5 text-[#4263EB]" />
                        {work.period}
                      </span>
                    )}
                    {work.location && (
                      <span className="inline-flex items-center gap-1.5 font-medium">
                        <MapPin className="w-3.5 h-3.5 text-[#4263EB]" />
                        {work.location}
                      </span>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
