'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Code2,
  Cpu,
  Layers,
  Database,
  Search,
  CheckCircle2,
  GraduationCap,
  Briefcase,
  Terminal,
  Globe,
  Sparkles,
} from 'lucide-react';

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 18 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '150px' },
  transition: { duration: 0.5, delay, ease: [0.16, 1, 0.3, 1] },
});

export default function Skills({ data }) {
  const [selectedPillar, setSelectedPillar] = useState('all');

  const skillsList = Array.isArray(data) && data.length > 0 ? data : [];

  // Group dynamic skills into the four strategic studio pillars
  const dynamicEng = skillsList
    .filter((s) => {
      const cat = (s.category || '').toLowerCase();
      return cat.includes('prog') || cat.includes('core') || cat.includes('c++') || cat.includes('algorithm');
    })
    .map((s) => ({ name: s.name, level: s.level || 'Familiar' }));

  const dynamicFront = skillsList
    .filter((s) => {
      const cat = (s.category || '').toLowerCase();
      return cat.includes('front') || cat.includes('web') || cat.includes('ui');
    })
    .map((s) => ({ name: s.name, level: s.level || 'Familiar' }));

  const dynamicBack = skillsList
    .filter((s) => {
      const cat = (s.category || '').toLowerCase();
      return cat.includes('back') || cat.includes('data') || cat.includes('tool') || cat.includes('devops') || cat.includes('cloud');
    })
    .map((s) => ({ name: s.name, level: s.level || 'Familiar' }));

  const dynamicGrowth = skillsList
    .filter((s) => {
      const cat = (s.category || '').toLowerCase();
      return (
        cat.includes('growth') ||
        cat.includes('market') ||
        cat.includes('seo') ||
        cat.includes('social') ||
        cat.includes('digital') ||
        (!cat.includes('prog') && !cat.includes('front') && !cat.includes('back') && !cat.includes('data'))
      );
    })
    .map((s) => ({ name: s.name, level: s.level || 'Familiar' }));

  const pillars = [
    {
      id: 'engineering',
      number: '01',
      title: 'Software Engineering & Core Logic',
      eyebrow: 'Air University Coursework',
      icon: Terminal,
      color: '#4263EB',
      description:
        'Formal undergraduate training in computer science fundamentals, object-oriented software engineering principles, memory models, and algorithmic problem-solving.',
      technologies: dynamicEng.length > 0 ? dynamicEng : [
        { name: 'C++', level: 'Coursework / Familiar' },
        { name: 'OOP (Object-Oriented Programming)', level: 'Coursework / Familiar' },
        { name: 'Data Structures Fundamentals', level: 'Coursework / Learning' },
        { name: 'Problem Solving & Algorithms', level: 'Familiar / Learning' },
      ],
    },
    {
      id: 'frontend',
      number: '02',
      title: 'Modern Web Architecture',
      eyebrow: 'Frontend Engineering',
      icon: Layers,
      color: '#4263EB',
      description:
        'Building responsive, accessible, component-driven user interfaces with modern React, Next.js App Router, Tailwind CSS design tokens, and typed JavaScript.',
      technologies: dynamicFront.length > 0 ? dynamicFront : [
        { name: 'Next.js & React.js', level: 'Project Experience' },
        { name: 'Tailwind CSS', level: 'Project Experience' },
        { name: 'JavaScript (ES6+)', level: 'Familiar' },
        { name: 'TypeScript', level: 'Learning' },
        { name: 'Responsive Web Design', level: 'Project Experience' },
        { name: 'Semantic HTML5 / CSS3', level: 'Familiar' },
      ],
    },
    {
      id: 'backend',
      number: '03',
      title: 'Backend Systems & Cloud Deployments',
      eyebrow: 'Infrastructure & Data',
      icon: Database,
      color: '#4263EB',
      description:
        'Designing relational database schemas, integrating Supabase with Row Level Security (RLS), managing REST API endpoints, and configuring production deployments.',
      technologies: dynamicBack.length > 0 ? dynamicBack : [
        { name: 'Supabase & PostgreSQL', level: 'Project Experience' },
        { name: 'REST APIs & JSON Endpoints', level: 'Learning' },
        { name: 'Git & GitHub Version Control', level: 'Project Experience' },
        { name: 'Vercel & Netlify Hosting', level: 'Project Experience' },
        { name: 'Domain, DNS & SSL Configuration', level: 'Project Experience' },
        { name: 'VS Code & Modern Tooling', level: 'Daily Practice' },
      ],
    },
    {
      id: 'growth',
      number: '04',
      title: 'Digital Strategy & Local Search Dominance',
      eyebrow: 'Industry Experience',
      icon: Search,
      color: '#4263EB',
      description:
        'Hands-on digital growth experience drawn from 3+ years in content creation, role as Social Media Manager at ITSimplera Solutions, and local SEO campaigns.',
      technologies: dynamicGrowth.length > 0 ? dynamicGrowth : [
        { name: 'Social Media Management', level: 'ITSimplera Solutions' },
        { name: 'Google Business Profile Setup', level: 'Project Experience' },
        { name: 'Local Search SEO Optimization', level: 'Project Experience' },
        { name: 'Content Planning & Scheduling', level: 'Project Experience' },
        { name: 'Digital Brand Marketing', level: 'Project Experience' },
        { name: 'Canva & Visual Assets', level: 'Creative Practice' },
      ],
    },
  ];

  const visiblePillars =
    selectedPillar === 'all'
      ? pillars
      : pillars.filter((p) => p.id === selectedPillar);

  return (
    <section id="skills" className="py-28 lg:py-36 relative overflow-hidden bg-[#FAFBFD] border-b border-black/[0.06]">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 relative z-10">

        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-16 lg:mb-20">
          <div className="max-w-3xl">
            <motion.div {...fadeUp(0)}>
              <span className="editorial-eyebrow">Technical Competencies</span>
            </motion.div>
            <motion.h2 {...fadeUp(0.06)} className="display-xl font-heading text-[#0B0C0E] mt-3">
              Four Core Disciplines of <span className="text-[#4263EB]">Engineering &amp; Growth.</span>
            </motion.h2>
            <motion.p {...fadeUp(0.12)} className="lead-text text-slate-600 mt-4 max-w-2xl">
              Organized into four structured pillars combining academic coursework in C++ and data structures at Air University with practical web engineering and digital marketing.
            </motion.p>
          </div>

          {/* Filter Pills */}
          <div className="flex flex-wrap gap-2 p-1.5 rounded-2xl bg-white border border-black/[0.08] shadow-xs self-start md:self-auto">
            <button
              onClick={() => setSelectedPillar('all')}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                selectedPillar === 'all'
                  ? 'bg-[#0B0C0E] text-white font-bold shadow-xs'
                  : 'text-slate-600 hover:text-black hover:bg-black/[0.04]'
              }`}
            >
              All Disciplines
            </button>
            {pillars.map((p) => (
              <button
                key={p.id}
                onClick={() => setSelectedPillar(p.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
                  selectedPillar === p.id
                    ? 'bg-[#0B0C0E] text-white font-bold shadow-xs'
                    : 'text-slate-600 hover:text-black hover:bg-black/[0.04]'
                }`}
              >
                {p.number}
              </button>
            ))}
          </div>
        </div>

        {/* 4 Strategic Studio Pillars Grid (Replaces repetitive 24-card clutter) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-10">
          {visiblePillars.map((pillar, index) => {
            const Icon = pillar.icon;

            return (
              <motion.div
                key={pillar.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '150px' }}
                transition={{ duration: 0.45, delay: index * 0.08 }}
                className="p-8 sm:p-10 rounded-3xl bg-white border border-black/[0.08] shadow-[0_12px_32px_rgba(0,0,0,0.03)] hover:shadow-lg hover:border-[#4263EB]/40 transition-all flex flex-col justify-between group"
              >
                <div>
                  {/* Top Bar: Number & Pillar Icon */}
                  <div className="flex items-center justify-between pb-5 border-b border-black/[0.06] mb-6">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-2xl bg-[#4263EB]/10 text-[#4263EB] flex items-center justify-center group-hover:scale-105 transition-transform">
                        <Icon className="w-5 h-5" />
                      </div>
                      <div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">
                          Pillar {pillar.number} · {pillar.eyebrow}
                        </span>
                        <h3 className="text-xl sm:text-2xl font-bold font-heading text-[#0B0C0E] group-hover:text-[#4263EB] transition-colors">
                          {pillar.title}
                        </h3>
                      </div>
                    </div>
                  </div>

                  {/* Narrative Description */}
                  <p className="text-sm sm:text-base text-slate-600 leading-relaxed mb-8">
                    {pillar.description}
                  </p>

                  {/* Clean Technical Badges with Verified Status */}
                  <div className="space-y-2.5 mb-6">
                    <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-2">
                      Verified Technical Capabilities:
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {pillar.technologies.map((tech, i) => (
                        <div
                          key={i}
                          className="p-2.5 rounded-xl bg-slate-50 border border-black/[0.05] flex flex-col justify-between"
                        >
                          <span className="text-xs font-bold text-[#0B0C0E]">
                            {tech.name}
                          </span>
                          <span className="text-[10px] font-semibold text-[#4263EB] mt-0.5">
                            {tech.level}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-black/[0.05] flex items-center justify-between text-xs text-slate-400">
                  <span>IBAD ULLAH TECH</span>
                  <span className="text-[#4263EB] font-semibold">Active Practice</span>
                </div>
              </motion.div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
