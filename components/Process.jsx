'use client';

import { motion } from 'framer-motion';
import {
  Compass,
  Palette,
  Code2,
  Rocket,
  ArrowRight,
  Layers,
  Cpu,
  Zap,
  CheckCircle2,
} from 'lucide-react';

const ICON_MAP = {
  Compass,
  Palette,
  Code2,
  Rocket,
  Layers,
  Cpu,
  Zap,
  CheckCircle2,
};

const DEFAULT_STEPS = [
  {
    number: '01',
    title: 'Discovery & Architecture',
    tagline: 'Aligning business requirements before code',
    description:
      'We discuss your operational model, functional needs, audience, and deadlines. I define the technical scope, timeline, and architectural priorities so expectations are crystal clear.',
    deliverables: [
      'Scope & requirements breakdown',
      'Technology stack architecture',
      'Delivery roadmap & milestones',
    ],
    icon: 'Compass',
  },
  {
    number: '02',
    title: 'Visual Design & Strategy',
    tagline: 'Crafting responsive, high-speed UX',
    description:
      'We align on typography, color hierarchy, user flow, and responsive wireframes. Every screen is designed mobile-first for effortless navigation and strong brand identity.',
    deliverables: [
      'Palette & typography tokens',
      'Mobile & desktop UI structures',
      'User journey & navigation flow',
    ],
    icon: 'Palette',
  },
  {
    number: '03',
    title: 'Modern Engineering',
    tagline: 'Clean code built for speed and stability',
    description:
      'Using Next.js, React, Tailwind CSS, and Supabase, I build performant software. Features like database models, contact systems, and WhatsApp integrations are built and tested.',
    deliverables: [
      'Maintainable frontend & backend code',
      'Cross-device responsive validation',
      'Database models & API endpoints',
    ],
    icon: 'Code2',
  },
  {
    number: '04',
    title: 'Deployment, SEO & Support',
    tagline: 'Smooth production launch & maintenance',
    description:
      'I configure your domain, DNS records, hosting deployment, and SSL security. For local businesses, I optimize Google Business Profiles and local SEO for customer discovery.',
    deliverables: [
      'Domain, DNS & SSL live setup',
      'Google Business Profile & SEO baseline',
      'Reliable technical support',
    ],
    icon: 'Rocket',
  },
];

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 18 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '150px' },
  transition: { duration: 0.5, delay, ease: [0.16, 1, 0.3, 1] },
});

export default function Process({ data }) {
  const steps = Array.isArray(data) && data.length > 0 ? data : DEFAULT_STEPS;

  return (
    <section id="process" className="py-28 lg:py-36 relative overflow-hidden bg-white border-b border-black/[0.06]">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 relative z-10">

        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-16 lg:mb-20">
          <div className="max-w-3xl">
            <motion.div {...fadeUp(0)}>
              <span className="editorial-eyebrow">Engineering Methodology</span>
            </motion.div>
            <motion.h2 {...fadeUp(0.06)} className="display-xl font-heading text-[#0B0C0E] mt-3">
              A transparent, <span className="text-[#4263EB]">structured journey.</span>
            </motion.h2>
            <motion.p {...fadeUp(0.12)} className="lead-text text-slate-600 mt-4 max-w-2xl">
              From the initial technical scope to live production deployment and ongoing maintenance, every stage is organized, communicative, and focused on tangible outcomes.
            </motion.p>
          </div>

          <motion.div {...fadeUp(0.15)}>
            <a
              href="#configurator"
              className="btn-secondary text-xs sm:text-sm py-3 px-5 sm:px-6"
            >
              <span>Estimate Project Scope</span>
              <ArrowRight className="w-4 h-4 text-[#4263EB]" />
            </a>
          </motion.div>
        </div>

        {/* 4-Step Process Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
          {steps.map((step, index) => {
            const Icon = typeof step.icon === 'string' ? (ICON_MAP[step.icon] || Compass) : (step.icon || Compass);
            const stepNum = step.number || `0${index + 1}`;

            return (
              <motion.div
                key={step.id || stepNum}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '150px' }}
                transition={{ duration: 0.45, delay: index * 0.08, ease: [0.16, 1, 0.3, 1] }}
                className="p-8 rounded-3xl bg-[#FAFBFD] border border-black/[0.08] flex flex-col justify-between group hover:border-[#4263EB]/40 hover:bg-white hover:shadow-lg transition-all"
              >
                <div>
                  <div className="flex items-center justify-between mb-6 pb-4 border-b border-black/[0.05]">
                    <span className="text-3xl font-bold font-mono text-slate-300 group-hover:text-[#4263EB] transition-colors">
                      {stepNum}
                    </span>
                    <div className="w-10 h-10 rounded-2xl bg-white border border-black/[0.08] flex items-center justify-center text-[#4263EB] shadow-xs group-hover:scale-110 transition-transform">
                      <Icon className="w-5 h-5" />
                    </div>
                  </div>

                  <h3 className="text-xl font-bold font-heading text-[#0B0C0E] tracking-tight mb-2">
                    {step.title}
                  </h3>
                  {step.tagline && (
                    <p className="text-xs font-semibold text-[#4263EB] mb-3">
                      {step.tagline}
                    </p>
                  )}
                  <p className="text-sm leading-relaxed text-slate-600 mb-6 font-normal">
                    {step.description}
                  </p>
                </div>

                {Array.isArray(step.deliverables) && step.deliverables.length > 0 && (
                  <div className="pt-5 border-t border-black/[0.06]">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-2.5">
                      Key Deliverables
                    </span>
                    <ul className="space-y-1.5">
                      {step.deliverables.map((item, dIdx) => (
                        <li
                          key={dIdx}
                          className="text-xs text-slate-600 flex items-center gap-2"
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-[#4263EB]" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
