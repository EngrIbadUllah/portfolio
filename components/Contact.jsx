'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  MapPin,
  Send,
  Check,
  MessageSquare,
  AlertCircle,
  ExternalLink,
  Linkedin,
  Github,
  ArrowRight,
} from 'lucide-react';
import confetti from 'canvas-confetti';

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 16 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '150px' },
  transition: { duration: 0.5, delay, ease: [0.16, 1, 0.3, 1] },
});

export default function Contact({ data }) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    service: 'Website Design and Development',
    message: '',
  });

  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState({ type: null, message: '' });

  const contactInfo = data || {
    phone: '+92 315 8896730',
    whatsapp: 'https://wa.me/923158896730',
    location: 'Islamabad, Pakistan',
    availability: 'Available for Projects & Collaboration',
    linkedinUrl: 'https://www.linkedin.com/in/ibad-ullah-b28a413a7/',
    githubUrl: 'https://github.com/EngrIbadUllah',
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setStatus({ type: null, message: '' });

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const result = await res.json();

      if (res.ok && result.success) {
        setStatus({
          type: 'success',
          message: 'Thank you! Your message has been received. I will review your requirements and respond promptly.',
        });
        setFormData({
          name: '',
          email: '',
          subject: '',
          service: 'Website Design and Development',
          message: '',
        });

        confetti({
          particleCount: 60,
          spread: 60,
          origin: { y: 0.7 },
          colors: ['#4263EB', '#748ffc', '#ffffff'],
        });
      } else {
        setStatus({
          type: 'error',
          message: result.error || result.message || 'Failed to submit message. Please reach out via WhatsApp directly.',
        });
      }
    } catch (err) {
      setStatus({
        type: 'error',
        message: 'A network error occurred. Please connect via WhatsApp directly.',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <section id="contact" className="py-28 lg:py-36 relative overflow-hidden bg-[#0B0C0E] text-white">
      {/* Ambient background lighting */}
      <div className="absolute bottom-0 left-1/3 w-[700px] h-[450px] bg-[#4263EB]/[0.04] rounded-full blur-[200px] pointer-events-none" />
      <div className="absolute inset-0 bg-dark-grid opacity-30 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-5 sm:px-8 relative z-10">

        {/* Section Header */}
        <div className="max-w-3xl mb-16 lg:mb-20">
          <motion.div {...fadeUp(0)}>
            <span className="editorial-eyebrow text-[#748ffc]">
              Direct Inquiry &amp; Commission
            </span>
          </motion.div>
          <motion.h2 {...fadeUp(0.06)} className="display-xl font-heading text-white mt-3">
            Have a project in mind?{' '}
            <span className="text-[#748ffc]">Let&apos;s build it together.</span>
          </motion.h2>
          <motion.p {...fadeUp(0.12)} className="lead-text text-slate-400 mt-4 max-w-2xl text-base sm:text-lg">
            Available for business websites, custom software, Google Business Profile optimization, and digital strategy. Reach out directly via WhatsApp for the fastest response.
          </motion.p>
        </div>

        {/* Two-Column Grid: Direct Channels vs Inquiry Form */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">

          {/* Left Column: Direct Verified Channels */}
          <div className="lg:col-span-5 space-y-4">

            {/* WhatsApp Priority Card */}
            <motion.a
              {...fadeUp(0.1)}
              href={contactInfo.whatsapp || 'https://wa.me/923158896730'}
              target="_blank"
              rel="noopener noreferrer"
              className="p-6 rounded-2xl bg-[#121316] border border-white/10 hover:border-[#4263EB]/50 transition-all flex items-center justify-between gap-4 group block"
            >
              <div className="flex items-center gap-4 min-w-0">
                <div className="w-12 h-12 rounded-xl bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                  <MessageSquare className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider block">
                    Fastest Response · WhatsApp Direct
                  </span>
                  <p className="text-base font-bold text-white group-hover:text-emerald-300 transition-colors truncate font-heading mt-0.5">
                    {contactInfo.phone || '+92 315 8896730'}
                  </p>
                  <p className="text-xs text-slate-400">Direct business inquiries &amp; voice calls</p>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-emerald-400 group-hover:translate-x-1 transition-transform shrink-0" />
            </motion.a>

            {/* LinkedIn Network Card */}
            <motion.a
              {...fadeUp(0.15)}
              href={contactInfo.linkedinUrl || 'https://www.linkedin.com/in/ibad-ullah-b28a413a7/'}
              target="_blank"
              rel="noopener noreferrer"
              className="p-6 rounded-2xl bg-[#121316] border border-white/10 hover:border-white/20 transition-all flex items-center justify-between gap-4 group block"
            >
              <div className="flex items-center gap-4 min-w-0">
                <div className="w-12 h-12 rounded-xl bg-white/[0.04] text-[#748ffc] border border-white/[0.08] flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                  <Linkedin className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                    Professional Network
                  </span>
                  <p className="text-base font-bold text-white group-hover:text-[#748ffc] transition-colors truncate font-heading mt-0.5">
                    LinkedIn: Ibad Ullah
                  </p>
                  <p className="text-xs text-slate-400">Software engineering &amp; venture updates</p>
                </div>
              </div>
              <ExternalLink className="w-4 h-4 text-slate-400 group-hover:text-white transition-colors shrink-0" />
            </motion.a>

            {/* GitHub Card */}
            <motion.a
              {...fadeUp(0.2)}
              href={contactInfo.githubUrl || 'https://github.com/EngrIbadUllah'}
              target="_blank"
              rel="noopener noreferrer"
              className="p-6 rounded-2xl bg-[#121316] border border-white/10 hover:border-white/20 transition-all flex items-center justify-between gap-4 group block"
            >
              <div className="flex items-center gap-4 min-w-0">
                <div className="w-12 h-12 rounded-xl bg-white/[0.04] text-slate-300 border border-white/[0.08] flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                  <Github className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                    Source Code
                  </span>
                  <p className="text-base font-bold text-white group-hover:text-slate-200 transition-colors truncate font-heading mt-0.5">
                    GitHub: EngrIbadUllah
                  </p>
                  <p className="text-xs text-slate-400">Open source &amp; project repositories</p>
                </div>
              </div>
              <ExternalLink className="w-4 h-4 text-slate-400 group-hover:text-white transition-colors shrink-0" />
            </motion.a>

            {/* Location & Status Card */}
            <motion.div
              {...fadeUp(0.25)}
              className="p-6 rounded-2xl bg-[#121316] border border-white/10 flex items-center gap-4"
            >
              <div className="w-12 h-12 rounded-xl bg-white/[0.04] text-[#748ffc] border border-white/[0.08] flex items-center justify-center shrink-0">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                  Studio Headquarters
                </span>
                <p className="text-base font-bold text-white font-heading mt-0.5">
                  {contactInfo.location || 'Islamabad, Pakistan'}
                </p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="text-xs text-emerald-400 font-medium">
                    {contactInfo.availabilityStatus || contactInfo.availability || 'Available for Projects & Collaboration'}
                  </span>
                </div>
              </div>
            </motion.div>

          </div>

          {/* Right Column: Direct Inquiry Form */}
          <motion.div
            {...fadeUp(0.15)}
            className="lg:col-span-7"
          >
            <div className="p-8 sm:p-10 rounded-3xl bg-[#121316] border border-white/10 shadow-2xl">
              <h3 className="text-xl font-bold font-heading text-white mb-2">
                Send a Project Brief
              </h3>
              <p className="text-xs text-slate-400 mb-8">
                Fill out the form below or launch the{' '}
                <a href="#configurator" className="text-[#748ffc] underline hover:text-white">
                  Smart Configurator
                </a>{' '}
                for customized estimations.
              </p>

              {status.type && (
                <div
                  className={`p-4 rounded-xl mb-6 text-xs leading-relaxed flex items-start gap-2.5 ${
                    status.type === 'success'
                      ? 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/30'
                      : 'bg-rose-950/40 text-rose-300 border border-rose-500/30'
                  }`}
                >
                  {status.type === 'success' ? (
                    <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  ) : (
                    <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                  )}
                  <span>{status.message}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                      Your Name <span className="text-[#748ffc]">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Ahmad Khan"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/[0.08] text-white text-xs sm:text-sm placeholder:text-slate-600 focus:outline-none focus:border-[#4263EB] transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                      Your Email / WhatsApp <span className="text-[#748ffc]">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. name@company.com or phone"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/[0.08] text-white text-xs sm:text-sm placeholder:text-slate-600 focus:outline-none focus:border-[#4263EB] transition-colors"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                      Service Category
                    </label>
                    <select
                      value={formData.service}
                      onChange={(e) => setFormData({ ...formData, service: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/[0.08] text-white text-xs sm:text-sm focus:outline-none focus:border-[#4263EB] transition-colors"
                    >
                      <option value="Website Design and Development">Website Design and Development</option>
                      <option value="Custom Software">Custom Software &amp; Management Systems</option>
                      <option value="Google Business Profile and Local SEO">Google Business Profile and Local SEO</option>
                      <option value="Social Media Management">Social Media Management</option>
                      <option value="Branding and Graphic Design">Branding and Graphic Design</option>
                      <option value="Digital Marketing and Support">Digital Marketing and Support</option>
                      <option value="Other Project Inquiry">Other / General Collaboration</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                      Subject
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. New School Website"
                      value={formData.subject}
                      onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/[0.08] text-white text-xs sm:text-sm placeholder:text-slate-600 focus:outline-none focus:border-[#4263EB] transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Project Details &amp; Scope <span className="text-[#748ffc]">*</span>
                  </label>
                  <textarea
                    required
                    rows={4}
                    placeholder="Briefly describe what you would like to build or accomplish, your ideal timeline, and any specific requirements..."
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/[0.08] text-white text-xs sm:text-sm placeholder:text-slate-600 focus:outline-none focus:border-[#4263EB] transition-colors resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="btn-cobalt w-full py-3"
                >
                  {loading ? (
                    <span>Submitting Message...</span>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>Send Project Brief</span>
                    </>
                  )}
                </button>
              </form>
            </div>
          </motion.div>

        </div>
      </div>
    </section>
  );
}
