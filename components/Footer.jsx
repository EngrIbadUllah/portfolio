'use client';

import Link from 'next/link';
import { Github, Linkedin, ArrowUp, MapPin, Instagram } from 'lucide-react';

export default function Footer({
  hasTestimonials = false,
  settings = {},
  visibility = {},
}) {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const businessName = settings?.businessName || 'IBAD ULLAH TECH';
  const tagline = settings?.tagline || 'Digital Growth. Smart Technology. Real Results.';
  const description = settings?.description || 'Websites, custom software, and digital services engineered for businesses, schools, and startups by Ibad Ullah.';
  const phone = settings?.phone || '+92 315 8896730';
  const whatsapp = settings?.whatsapp || 'https://wa.me/923158896730';
  const location = settings?.location || 'Islamabad, Pakistan';
  const copyright = settings?.copyright || `© ${new Date().getFullYear()} ${businessName}. All rights reserved.`;
  const logo = settings?.logo || '';

  return (
    <footer className="relative border-t border-white/[0.08] bg-[#07080A] pt-20 pb-14 overflow-hidden text-slate-400">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 relative z-10">

        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-14 border-b border-white/[0.08]">

          {/* Left Column: Brand Identity */}
          <div className="md:col-span-5">
            <Link
              href="/"
              className="inline-flex items-center gap-3 group mb-4"
            >
              <div className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-full overflow-hidden shrink-0 border border-white/15 shadow-sm bg-black group-hover:scale-105 transition-transform duration-200">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={logo || '/logo.png'}
                  alt={businessName}
                  className="w-full h-full object-cover"
                />
              </div>
              <span className="text-base font-bold font-heading text-white tracking-tight group-hover:text-[#748ffc] transition-colors">
                {businessName}
              </span>
            </Link>

            <p className="text-xs font-semibold text-[#748ffc] uppercase tracking-wider mb-2.5">
              {tagline}
            </p>

            <p className="text-xs sm:text-sm text-slate-400 max-w-sm leading-relaxed mb-6">
              {description}
            </p>

            {/* Social & Direct Contact Links */}
            <div className="flex flex-wrap items-center gap-2.5">
              {whatsapp && (
                <a
                  href={whatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/25 text-xs font-semibold transition-colors"
                  title="WhatsApp Direct"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span>{phone}</span>
                </a>
              )}

              {settings?.linkedinUrl && (
                <a
                  href={settings.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] text-slate-300 hover:text-white border border-white/[0.08] transition-colors"
                  title="LinkedIn"
                >
                  <Linkedin className="w-4 h-4 text-[#748ffc]" />
                </a>
              )}

              {settings?.githubUrl && (
                <a
                  href={settings.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] text-slate-300 hover:text-white border border-white/[0.08] transition-colors"
                  title="GitHub"
                >
                  <Github className="w-4 h-4 text-slate-300" />
                </a>
              )}

              {settings?.instagramUrl && (
                <a
                  href={settings.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] text-slate-300 hover:text-white border border-white/[0.08] transition-colors"
                  title="Instagram"
                >
                  <Instagram className="w-4 h-4 text-rose-400" />
                </a>
              )}
            </div>
          </div>

          {/* Middle Column: Navigation */}
          <div className="md:col-span-4">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-4">
              Directory
            </h4>
            <div className="grid grid-cols-2 gap-2.5 text-xs">
              {visibility.about !== false && (
                <a href="#about" className="hover:text-white transition-colors">
                  About Founder
                </a>
              )}
              {visibility.projects !== false && (
                <a href="#projects" className="hover:text-white transition-colors">
                  Selected Works
                </a>
              )}
              {visibility.services !== false && (
                <a href="#services" className="hover:text-white transition-colors">
                  Studio Services
                </a>
              )}
              {visibility.configurator !== false && (
                <a href="#configurator" className="hover:text-white text-[#748ffc] transition-colors font-medium">
                  Scope Configurator
                </a>
              )}
              {visibility.process !== false && (
                <a href="#process" className="hover:text-white transition-colors">
                  How I Work
                </a>
              )}
              {visibility.skills !== false && (
                <a href="#skills" className="hover:text-white transition-colors">
                  Technical Skills
                </a>
              )}
              {visibility.experience !== false && (
                <a href="#experience" className="hover:text-white transition-colors">
                  Education &amp; Roles
                </a>
              )}
              {hasTestimonials && visibility.testimonials !== false && (
                <a href="#testimonials" className="hover:text-white transition-colors">
                  Testimonials
                </a>
              )}
              {visibility.contact !== false && (
                <a href="#contact" className="hover:text-white transition-colors">
                  Direct Contact
                </a>
              )}
            </div>
          </div>

          {/* Right Column: Location & Education */}
          <div className="md:col-span-3">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-4">
              Headquarters
            </h4>
            <div className="space-y-3 text-xs">
              <div className="flex items-start gap-2 text-slate-300">
                <MapPin className="w-4 h-4 text-[#748ffc] mt-0.5 shrink-0" />
                <span>{location}</span>
              </div>
              <p className="text-slate-400 text-xs leading-relaxed">
                Air University Islamabad · BS Software Engineering (3rd Semester)
              </p>
              <div className="pt-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/[0.05] text-slate-300 border border-white/10 text-[11px] font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  {settings?.availabilityStatus || 'Available for Projects'}
                </span>
              </div>
            </div>
          </div>

        </div>

        {/* Bottom Bar: Copyright & Back to Top */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>{copyright}</p>

          <div className="flex items-center gap-4">
            <Link href="/admin/login" className="hover:text-slate-400 transition-colors">
              Admin Access
            </Link>
            <button
              onClick={scrollToTop}
              className="inline-flex items-center gap-1.5 text-slate-400 hover:text-white transition-colors"
            >
              <span>Back to Top</span>
              <ArrowUp className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

      </div>
    </footer>
  );
}
