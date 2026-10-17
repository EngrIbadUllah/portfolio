'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Download,
  ExternalLink,
  FileText,
  Eye,
  CheckCircle2,
  Calendar,
  MapPin,
  Mail,
  Phone,
  Globe,
  Linkedin,
  Layers,
  GraduationCap,
  Briefcase,
  Code2,
} from 'lucide-react';

export default function ResumeModal({ isOpen, onClose }) {
  const [viewMode, setViewMode] = useState('interactive'); // 'interactive' | 'pdf'

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 md:p-8">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/80 backdrop-blur-md"
          />

          {/* Modal Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 15 }}
            transition={{ type: 'spring', duration: 0.45, bounce: 0.1 }}
            className="relative z-10 w-full max-w-4xl h-[90vh] bg-[#FAFBFD] border border-black/[0.1] rounded-3xl shadow-2xl flex flex-col overflow-hidden text-[#0B0C0E]"
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between px-5 sm:px-8 py-4 border-b border-black/[0.08] bg-white/95 backdrop-blur-sm shrink-0">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-[#4263EB]/10 text-[#4263EB] border border-[#4263EB]/20">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-bold font-heading text-[#0B0C0E] tracking-tight">
                    Ibad Ullah — Curriculum Vitae
                  </h3>
                  <p className="text-xs text-slate-500 hidden sm:block">
                    Software Engineering Undergraduate @ Air University (CGPA: 2.9)
                  </p>
                </div>
              </div>

              {/* Action Controls & Mode Switcher */}
              <div className="flex items-center gap-2 sm:gap-3">
                {/* Mode Selector */}
                <div className="hidden sm:flex items-center p-1 rounded-xl bg-slate-100 border border-black/[0.06] text-xs font-semibold">
                  <button
                    onClick={() => setViewMode('interactive')}
                    className={`px-3 py-1 rounded-lg transition-all ${
                      viewMode === 'interactive'
                        ? 'bg-white text-[#0B0C0E] shadow-xs'
                        : 'text-slate-500 hover:text-black'
                    }`}
                  >
                    Interactive
                  </button>
                  <button
                    onClick={() => setViewMode('pdf')}
                    className={`px-3 py-1 rounded-lg transition-all ${
                      viewMode === 'pdf'
                        ? 'bg-white text-[#0B0C0E] shadow-xs'
                        : 'text-slate-500 hover:text-black'
                    }`}
                  >
                    PDF Document
                  </button>
                </div>

                <a
                  href="/Ibad_Ullah_CV.pdf"
                  download="Ibad_Ullah_CV.pdf"
                  className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 text-xs font-semibold text-white bg-[#4263EB] hover:bg-[#364fc7] rounded-xl transition-all shadow-sm"
                  title="Download Verified PDF"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Download PDF</span>
                </a>

                <a
                  href="/Ibad_Ullah_CV.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 text-slate-500 hover:text-black hover:bg-black/[0.04] rounded-lg transition-colors"
                  title="Open PDF in new tab"
                >
                  <ExternalLink className="w-4 h-4" />
                </a>

                <button
                  onClick={onClose}
                  className="p-2 text-slate-500 hover:text-black hover:bg-black/[0.04] rounded-lg transition-colors"
                  aria-label="Close"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto">
              {viewMode === 'interactive' ? (
                <div className="max-w-3xl mx-auto p-6 sm:p-10 space-y-8 bg-white min-h-full my-4 rounded-2xl shadow-sm border border-black/[0.06]">
                  {/* CV Header */}
                  <div className="border-b border-[#1D5D78]/20 pb-6">
                    <h1 className="text-3xl sm:text-4xl font-bold font-heading text-[#1A1A1A]">
                      Ibad Ullah
                    </h1>
                    <p className="text-sm sm:text-base font-semibold text-[#1D5D78] mt-1">
                      Software Engineering Undergraduate
                    </p>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-600 mt-3 pt-3 border-t border-slate-100">
                      <span>Islamabad, Pakistan</span>
                      <span>•</span>
                      <span>+92 315 8896730</span>
                      <span>•</span>
                      <a href="mailto:ibadullahse@gmail.com" className="text-[#4263EB] hover:underline">
                        ibadullahse@gmail.com
                      </a>
                      <span>•</span>
                      <a
                        href="https://www.linkedin.com/in/ibad-ullah-b28a413a7"
                        target="_blank"
                        rel="noreferrer"
                        className="text-[#4263EB] hover:underline"
                      >
                        LinkedIn Profile
                      </a>
                      <span>•</span>
                      <a href="https://www.ibadullah.tech" target="_blank" rel="noreferrer" className="text-[#4263EB] hover:underline">
                        www.ibadullah.tech
                      </a>
                    </div>
                  </div>

                  {/* Professional Summary */}
                  <div>
                    <h2 className="text-xs font-bold uppercase tracking-wider text-[#1D5D78] pb-1 border-b border-[#1D5D78]/30 mb-3">
                      Professional Summary
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                      Software Engineering undergraduate at Air University with practical experience in full-stack web development,
                      system design, and social media management. Interested in applying technical knowledge to real products
                      while gaining professional experience through an internship in software engineering or web development.
                    </p>
                  </div>

                  {/* Education */}
                  <div>
                    <h2 className="text-xs font-bold uppercase tracking-wider text-[#1D5D78] pb-1 border-b border-[#1D5D78]/30 mb-4">
                      Education
                    </h2>
                    <div className="space-y-4">
                      <div>
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between">
                          <h3 className="text-xs sm:text-sm font-bold text-slate-900">
                            BS Software Engineering — Air University, Islamabad
                          </h3>
                          <span className="text-xs font-mono font-medium text-slate-500">2025 – 2029</span>
                        </div>
                        <p className="text-xs text-slate-600 mt-0.5">
                          Current CGPA: <strong>2.9</strong> | 3rd Semester | Expected graduation: 2029
                        </p>
                      </div>

                      <div>
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between">
                          <h3 className="text-xs sm:text-sm font-bold text-slate-900">
                            FSc Computer Science — Islamia College Peshawar
                          </h3>
                          <span className="text-xs font-mono font-medium text-slate-500">2022 – 2024</span>
                        </div>
                        <p className="text-xs text-slate-600 mt-0.5">
                          Score: 956 / 1200 (79.67%)
                        </p>
                      </div>

                      <div>
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between">
                          <h3 className="text-xs sm:text-sm font-bold text-slate-900">
                            Matric, Science — Sudhum Children Academy, Rustam
                          </h3>
                          <span className="text-xs font-mono font-medium text-slate-500">Completed 2022</span>
                        </div>
                        <p className="text-xs text-slate-600 mt-0.5">
                          Score: 988 / 1100 (89.82%)
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Experience */}
                  <div>
                    <h2 className="text-xs font-bold uppercase tracking-wider text-[#1D5D78] pb-1 border-b border-[#1D5D78]/30 mb-4">
                      Experience
                    </h2>
                    <div className="space-y-4">
                      <div>
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between">
                          <h3 className="text-xs sm:text-sm font-bold text-slate-900">
                            Social Media Manager &amp; Content Creator — ITSimplera Solutions
                          </h3>
                          <span className="text-xs font-mono font-semibold text-emerald-600">Current</span>
                        </div>
                        <ul className="mt-2 space-y-1.5 text-xs text-slate-700">
                          <li className="flex items-start gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#1D5D78] shrink-0 mt-1.5" />
                            <span>Manage social media content and the company's online presence.</span>
                          </li>
                          <li className="flex items-start gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#1D5D78] shrink-0 mt-1.5" />
                            <span>Create promotional posts, announcements, recruitment and internship content, and educational campaigns.</span>
                          </li>
                          <li className="flex items-start gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#1D5D78] shrink-0 mt-1.5" />
                            <span>Support community management and digital marketing activities, drawing on more than three years of content creation and social media experience.</span>
                          </li>
                        </ul>
                      </div>

                      <div>
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between">
                          <h3 className="text-xs sm:text-sm font-bold text-slate-900">
                            Intern — ITSimplera Solutions
                          </h3>
                          <span className="text-xs font-mono font-medium text-slate-500">2 months</span>
                        </div>
                        <p className="text-xs text-slate-700 mt-1">
                          Completed a two-month professional internship.
                        </p>
                      </div>

                      <div>
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between">
                          <h3 className="text-xs sm:text-sm font-bold text-slate-900">
                            Technology &amp; Web Development
                          </h3>
                          <span className="text-xs font-mono font-medium text-slate-500">1+ years</span>
                        </div>
                        <p className="text-xs text-slate-700 mt-1">
                          Hands-on activity across web development, Git/GitHub, React.js, Supabase, and Vercel.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Selected Projects */}
                  <div>
                    <h2 className="text-xs font-bold uppercase tracking-wider text-[#1D5D78] pb-1 border-b border-[#1D5D78]/30 mb-4">
                      Selected Projects
                    </h2>
                    <div className="space-y-4">
                      <div>
                        <div className="flex items-center justify-between">
                          <h3 className="text-xs sm:text-sm font-bold text-slate-900">
                            CAMPUSORA (Multi-Institute Management System)
                          </h3>
                          <span className="text-xs font-mono text-[#4263EB]">Campusora.app</span>
                        </div>
                        <p className="text-xs font-medium text-slate-500">Project Developer / System Designer</p>
                        <ul className="mt-2 space-y-1 text-xs text-slate-700">
                          <li>• Designed an academic management platform with role-based access control (RBAC), dynamic permissions, and administrative workflows.</li>
                          <li>• Implemented support for academic records, GPA/CGPA, fees, attendance, documents, a parent portal, audit logs, and reporting.</li>
                        </ul>
                      </div>

                      <div>
                        <div className="flex items-center justify-between">
                          <h3 className="text-xs sm:text-sm font-bold text-slate-900">
                            Restaurant Management &amp; Ordering System
                          </h3>
                          <span className="text-xs font-mono text-slate-500">Web application</span>
                        </div>
                        <p className="text-xs font-medium text-slate-500">Web Developer / System Developer</p>
                        <ul className="mt-2 space-y-1 text-xs text-slate-700">
                          <li>• Built customer ordering flows for menus, carts, checkout, delivery, pickup, and dine-in service.</li>
                          <li>• Developed an admin dashboard, kitchen display system, real-time order updates, and notifications.</li>
                        </ul>
                      </div>

                      <div>
                        <div className="flex items-center justify-between">
                          <h3 className="text-xs sm:text-sm font-bold text-slate-900">
                            Dr. Alaf Khan Clinic Website Healthcare Website
                          </h3>
                          <span className="text-xs font-mono text-slate-500">Web application</span>
                        </div>
                        <p className="text-xs font-medium text-slate-500">Web Developer / Full-Stack Developer</p>
                        <ul className="mt-2 space-y-1 text-xs text-slate-700">
                          <li>• Developed a professional healthcare website for Dr. Alaf Khan.</li>
                          <li>• Built an admin panel for managing services, blog posts, categories, FAQs, gallery items, and SEO settings.</li>
                          <li>• Implemented responsive design, WhatsApp/contact integration, location and map integration, and a user-friendly interface for patients.</li>
                        </ul>
                      </div>

                      <div>
                        <div className="flex items-center justify-between">
                          <h3 className="text-xs sm:text-sm font-bold text-slate-900">
                            Personal Portfolio Website
                          </h3>
                          <span className="text-xs font-mono text-[#4263EB]">Portfolio Ibadullah.tech</span>
                        </div>
                        <p className="text-xs font-medium text-slate-500">Developer</p>
                        <ul className="mt-2 space-y-1 text-xs text-slate-700">
                          <li>• Created a developer portfolio to present projects, skills, experience, and professional information.</li>
                          <li>• Used HTML, CSS, JavaScript, React.js, and Tailwind CSS.</li>
                        </ul>
                      </div>
                    </div>
                  </div>

                  {/* Technical Skills */}
                  <div>
                    <h2 className="text-xs font-bold uppercase tracking-wider text-[#1D5D78] pb-1 border-b border-[#1D5D78]/30 mb-3">
                      Technical Skills
                    </h2>
                    <div className="space-y-1.5 text-xs text-slate-700">
                      <div>
                        <strong className="text-slate-900">Programming &amp; web:</strong> C++, HTML5, CSS3, JavaScript (Basics), React.js (Basics), Tailwind CSS (Basics)
                      </div>
                      <div>
                        <strong className="text-slate-900">Computer science:</strong> Object-Oriented Programming (C++), problem solving, data structures basics
                      </div>
                      <div>
                        <strong className="text-slate-900">Data, deployment &amp; tooling:</strong> Supabase, Vercel, Git, GitHub, Visual Studio Code
                      </div>
                      <div>
                        <strong className="text-slate-900">Digital &amp; emerging technology:</strong> Canva, social media management tools, Web3 basics
                      </div>
                    </div>
                  </div>

                  {/* Languages & Professional Interests */}
                  <div>
                    <h2 className="text-xs font-bold uppercase tracking-wider text-[#1D5D78] pb-1 border-b border-[#1D5D78]/30 mb-3">
                      Languages &amp; Professional Interests
                    </h2>
                    <div className="space-y-1.5 text-xs text-slate-700">
                      <div>
                        <strong className="text-slate-900">Languages:</strong> English, Urdu, Pashto
                      </div>
                      <div>
                        <strong className="text-slate-900">Interests:</strong> Full-stack development, software engineering, backend and database development, blockchain/Web3, artificial intelligence and machine learning, cybersecurity, networking, and digital marketing.
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="w-full h-full bg-slate-100 relative">
                  <iframe
                    src="/Ibad_Ullah_CV.pdf#toolbar=0"
                    className="w-full h-full border-0"
                    title="Ibad Ullah CV"
                  />
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
