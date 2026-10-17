'use client';

import { motion } from 'framer-motion';
import {
  Globe,
  Code2,
  TrendingUp,
  MapPin,
  Layout,
  Zap,
  ArrowRight,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';

const ICON_MAP = {
  'website-design-and-development': Globe,
  'custom-software': Code2,
  'social-media-management': TrendingUp,
  'google-business-profile-and-local-seo': MapPin,
  'branding-and-graphic-design': Layout,
  'digital-marketing-and-support': Zap,
};

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 18 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '150px' },
  transition: { duration: 0.5, delay, ease: [0.16, 1, 0.3, 1] },
});

export default function Services({ data }) {
  const servicesList = (Array.isArray(data) ? data : []).filter(
    (s) => s.published !== false
  );

  return (
    <section id="services" className="py-28 lg:py-36 relative overflow-hidden bg-white border-b border-black/[0.06]">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 relative z-10">

        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-16 lg:mb-20">
          <div className="max-w-3xl">
            <motion.div {...fadeUp(0)}>
              <span className="editorial-eyebrow">Studio Capabilities</span>
            </motion.div>
            <motion.h2 {...fadeUp(0.06)} className="display-xl font-heading text-[#0B0C0E] mt-3">
              Engineering &amp; Growth <span className="text-[#4263EB]">Disciplines.</span>
            </motion.h2>
            <motion.p {...fadeUp(0.12)} className="lead-text text-slate-600 mt-4 max-w-2xl">
              From bespoke business websites and management platforms to Google Maps search optimization, every service is executed with software engineering rigor and clear commercial objectives.
            </motion.p>
          </div>

          <motion.div {...fadeUp(0.15)}>
            <a
              href="#configurator"
              className="btn-cobalt text-xs sm:text-sm py-3 px-5 sm:px-6"
            >
              <Sparkles className="w-4 h-4" />
              <span>Scope Configurator</span>
            </a>
          </motion.div>
        </div>

        {/* Studio Capabilities Editorial Index */}
        <div className="divide-y divide-black/[0.08] border-y border-black/[0.08]">
          {servicesList.map((service, index) => {
            const num = String(index + 1).padStart(2, '0');
            const key = (service.id || service.title || '')
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, '-');
            const Icon = ICON_MAP[key] || Globe;

            return (
              <motion.div
                key={service.id || index}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '150px' }}
                transition={{ duration: 0.45, delay: index * 0.05 }}
                className="py-10 sm:py-14 group hover:bg-slate-50/50 transition-colors -mx-5 px-5 sm:-mx-8 sm:px-8"
              >
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                  
                  {/* Discipline Title & Number */}
                  <div className="lg:col-span-5 flex items-start gap-5">
                    <span className="text-3xl sm:text-4xl font-mono font-bold text-slate-300 group-hover:text-[#4263EB] transition-colors shrink-0">
                      {num}
                    </span>
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <Icon className="w-4 h-4 text-[#4263EB]" />
                        <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">
                          {service.badge || 'Core Discipline'}
                        </span>
                      </div>
                      <h3 className="text-2xl sm:text-3xl font-bold font-heading text-[#0B0C0E] group-hover:text-[#4263EB] transition-colors">
                        {service.title}
                      </h3>
                    </div>
                  </div>

                  {/* Description & Narrative */}
                  <div className="lg:col-span-4">
                    <p className="text-sm sm:text-base text-slate-600 leading-relaxed mb-4">
                      {service.description}
                    </p>
                    <a
                      href="#configurator"
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-[#4263EB] hover:underline"
                    >
                      <span>Configure Scope in Project Tool</span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                    </a>
                  </div>

                  {/* Deliverables & Price Indicator */}
                  <div className="lg:col-span-3 bg-white rounded-2xl p-5 border border-black/[0.08] shadow-xs">
                    {service.price && (
                      <div className="mb-3.5 pb-3 border-b border-black/[0.06] flex items-center justify-between">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                          Standard Scope
                        </span>
                        <span className="text-xs font-bold text-[#4263EB] bg-[#4263EB]/10 px-2.5 py-0.5 rounded-full border border-[#4263EB]/20">
                          {service.price}
                        </span>
                      </div>
                    )}

                    <div className="space-y-1.5">
                      {(service.features || []).slice(0, 4).map((feat, i) => (
                        <div key={i} className="flex items-start gap-2 text-xs text-slate-700">
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#4263EB] shrink-0 mt-0.5" />
                          <span>{feat}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>
              </motion.div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
