'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { FileText, Menu, X, Sparkles } from 'lucide-react';

const ALL_NAV_LINKS = [
  { id: 'about', name: 'About', href: '#about' },
  { id: 'projects', name: 'Projects', href: '#projects' },
  { id: 'services', name: 'Services', href: '#services' },
  { id: 'configurator', name: 'Configurator', href: '#configurator' },
  { id: 'process', name: 'Process', href: '#process' },
  { id: 'skills', name: 'Skills', href: '#skills' },
  { id: 'experience', name: 'Experience', href: '#experience' },
  { id: 'testimonials', name: 'Testimonials', href: '#testimonials' },
  { id: 'contact', name: 'Contact', href: '#contact' },
];

export default function Navbar({
  onOpenResume,
  hasTestimonials = false,
  settings = {},
  visibility = {},
}) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('');

  const navLinks = ALL_NAV_LINKS.filter((link) => {
    if (link.id === 'testimonials' && (!hasTestimonials || visibility.testimonials === false)) {
      return false;
    }
    return visibility[link.id] !== false;
  });

  const businessName = settings?.businessName || 'IBAD ULLAH TECH';
  const tagline = settings?.tagline || 'Digital Growth & Technology Studio';
  const logo = settings?.logo || '';

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 25);
      const sections = navLinks.map((l) => l.href.substring(1));
      const pos = window.scrollY + 180;
      for (let i = sections.length - 1; i >= 0; i--) {
        const el = document.getElementById(sections[i]);
        if (el && el.offsetTop <= pos) {
          setActiveSection(sections[i]);
          break;
        }
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [navLinks]);

  return (
    <header className="fixed top-0 left-0 right-0 z-40 transition-all duration-300">
      <div
        className={`transition-all duration-300 ${
          scrolled
            ? 'mx-4 sm:mx-8 mt-3 rounded-2xl bg-white/90 backdrop-blur-xl border border-black/[0.08] shadow-[0_8px_30px_rgba(0,0,0,0.06)] px-5 sm:px-7 py-3'
            : 'max-w-6xl mx-auto px-5 sm:px-8 py-6 bg-transparent'
        }`}
      >
        <div className="flex items-center justify-between">

          {/* Brand Wordmark / Logo */}
          <Link
            href="/"
            className="group flex items-center gap-3 transition-opacity hover:opacity-95"
          >
            <div className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-full overflow-hidden shrink-0 border border-black/10 shadow-sm bg-black group-hover:scale-105 transition-transform duration-200">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={logo || '/logo.png'}
                alt={businessName}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="leading-none">
              <span className="block text-sm sm:text-base font-bold font-heading text-[#0B0C0E] tracking-tight group-hover:text-[#4263EB] transition-colors">
                {businessName}
              </span>
              <span className="block text-[10px] text-slate-500 font-medium tracking-wider hidden sm:block mt-1">
                {tagline}
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1">
            {navLinks.map((link) => {
              const isActive = activeSection === link.href.substring(1);
              return (
                <a
                  key={link.name}
                  href={link.href}
                  className={`relative px-3.5 py-1.5 rounded-lg text-xs font-semibold tracking-tight transition-all duration-200 ${
                    isActive
                      ? 'text-[#0B0C0E] bg-black/[0.05]'
                      : 'text-slate-600 hover:text-[#0B0C0E] hover:bg-black/[0.03]'
                  }`}
                >
                  {link.name}
                  {isActive && (
                    <motion.span
                      layoutId="nav-indicator"
                      className="absolute bottom-0.5 left-3.5 right-3.5 h-[2px] bg-[#4263EB] rounded-full"
                      transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                    />
                  )}
                </a>
              );
            })}
          </nav>

          {/* Desktop Actions */}
          <div className="hidden sm:flex items-center gap-3">
            {onOpenResume && (
              <button
                onClick={onOpenResume}
                type="button"
                className="btn-ghost text-xs"
                title="View Resume / CV"
              >
                <FileText className="w-3.5 h-3.5 text-slate-600" />
                <span>Resume</span>
              </button>
            )}

            {visibility.configurator !== false && (
              <a
                href="#configurator"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0B0C0E] hover:bg-black text-white text-xs font-semibold shadow-sm transition-all"
              >
                <span>Configure Project</span>
                <Sparkles className="w-3.5 h-3.5 text-[#4263EB]" />
              </a>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 rounded-xl bg-black/[0.04] text-slate-800 hover:text-black border border-black/[0.06] transition-colors"
            aria-label="Toggle Navigation Menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="lg:hidden mx-4 mt-2 p-6 rounded-2xl bg-white/95 backdrop-blur-2xl border border-black/[0.08] shadow-2xl"
          >
            <div className="flex flex-col space-y-2 mb-5">
              {navLinks.map((link) => (
                <a
                  key={link.name}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-3.5 py-2.5 rounded-lg text-sm font-semibold text-slate-700 hover:text-[#0B0C0E] hover:bg-black/[0.04] transition-colors"
                >
                  {link.name}
                </a>
              ))}
            </div>

            <div className="pt-4 border-t border-black/[0.06] flex flex-col gap-2.5">
              {onOpenResume && (
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenResume();
                  }}
                  className="w-full py-2.5 rounded-xl bg-black/[0.03] text-slate-800 text-xs font-semibold border border-black/[0.06] flex items-center justify-center gap-1.5"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>View Verified CV</span>
                </button>
              )}
              {visibility.configurator !== false && (
                <a
                  href="#configurator"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full py-2.5 rounded-xl bg-[#0B0C0E] text-white text-xs font-semibold text-center flex items-center justify-center gap-1.5 shadow-sm"
                >
                  <span>Launch Smart Configurator</span>
                  <Sparkles className="w-3.5 h-3.5 text-[#4263EB]" />
                </a>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
