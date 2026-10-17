'use client';

import { useState } from 'react';
import Navbar from '@/components/Navbar';
import Hero from '@/components/Hero';
import About from '@/components/About';
import Skills from '@/components/Skills';
import Projects from '@/components/Projects';
import Services from '@/components/Services';
import ServiceConfigurator from '@/components/ServiceConfigurator';
import Process from '@/components/Process';
import Experience from '@/components/Experience';
import Testimonials from '@/components/Testimonials';
import Contact from '@/components/Contact';
import Footer from '@/components/Footer';
import ResumeModal from '@/components/ResumeModal';
import CustomCursor from '@/components/CustomCursor';

export default function HomeClient({ initialData }) {
  const [resumeOpen, setResumeOpen] = useState(false);

  const data = initialData || {};
  const theme = data.theme || {};
  const settings = data.settings || {};
  const visibility = theme.sectionVisibility || {
    hero: true,
    about: true,
    experience: true,
    projects: true,
    services: true,
    configurator: true,
    process: true,
    skills: true,
    testimonials: false,
    contact: true,
  };

  const primaryColor = theme.primaryColor || '#4263EB';
  const secondaryColor = theme.secondaryColor || '#0B0C0E';

  return (
    <>
      {/* Dynamic Theme Color Injection */}
      <style jsx global>{`
        :root {
          --cobalt: ${primaryColor};
          --obsidian: ${secondaryColor};
        }
      `}</style>

      {/* Precision Desktop Custom Cursor */}
      <CustomCursor />

      {/* Main Page Layout */}
      <div className="relative min-h-screen flex flex-col bg-[#FAFBFD] text-[#0B0C0E]">
        <Navbar
          onOpenResume={() => setResumeOpen(true)}
          hasTestimonials={Boolean(data.testimonials && data.testimonials.length > 0)}
          settings={settings}
          visibility={visibility}
        />

        <main className="flex-grow">
          {visibility.hero !== false && (
            <Hero data={data.hero} onOpenResume={() => setResumeOpen(true)} />
          )}

          {visibility.about !== false && (
            <About data={data.about} onOpenResume={() => setResumeOpen(true)} />
          )}

          {visibility.experience !== false && (
            <Experience data={data.experience} />
          )}

          {visibility.projects !== false && (
            <Projects data={data.projects} />
          )}

          {visibility.services !== false && (
            <Services data={data.services} />
          )}

          {visibility.configurator !== false && (
            <ServiceConfigurator />
          )}

          {visibility.process !== false && (
            <Process data={data.process} />
          )}

          {visibility.skills !== false && (
            <Skills data={data.skills} />
          )}

          {visibility.testimonials !== false && (
            <Testimonials data={data.testimonials} />
          )}

          {visibility.contact !== false && (
            <Contact data={data.contact} />
          )}
        </main>

        <Footer
          hasTestimonials={Boolean(data.testimonials && data.testimonials.length > 0)}
          settings={settings}
          visibility={visibility}
        />

        <ResumeModal isOpen={resumeOpen} onClose={() => setResumeOpen(false)} />
      </div>
    </>
  );
}
