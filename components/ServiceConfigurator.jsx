'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Globe,
  Code2,
  MapPin,
  TrendingUp,
  ShoppingBag,
  Layers,
  Send,
  MessageSquare,
  Check,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Sparkles,
} from 'lucide-react';
import confetti from 'canvas-confetti';

const SERVICES = [
  {
    id: 'web-dev',
    title: 'Website Design & Development',
    description: 'Custom, fast, responsive sites for businesses, institutes, and brands.',
    icon: Globe,
  },
  {
    id: 'custom-software',
    title: 'Custom Software & Management Systems',
    description: 'Multi-tenant ERPs, booking platforms, and administrative dashboards.',
    icon: Code2,
  },
  {
    id: 'local-seo',
    title: 'Google Business Profile & Local SEO',
    description: 'Google Maps presence, profile verification, and local search visibility.',
    icon: MapPin,
  },
  {
    id: 'social-media',
    title: 'Social Media Management & Branding',
    description: 'Structured content calendars, post designs, and audience engagement.',
    icon: TrendingUp,
  },
  {
    id: 'ecommerce',
    title: 'E-commerce & Restaurant Ordering',
    description: 'Digital menus, carts, live order tracking, and kitchen display systems.',
    icon: ShoppingBag,
  },
  {
    id: 'full-package',
    title: 'Full Digital Presence Bundle',
    description: 'Combined website, Google Business setup, and social branding.',
    icon: Layers,
  },
];

const TIMELINES = [
  { id: 'urgent', label: '1 - 2 Weeks', desc: 'Fast turnaround sprint' },
  { id: 'standard', label: '3 - 4 Weeks', desc: 'Standard comprehensive build' },
  { id: 'flexible', label: 'Flexible', desc: 'Milestone-based delivery' },
];

const ADDONS = [
  'Custom Admin Panel / CMS',
  'WhatsApp Instant Chat Integration',
  'Domain, DNS & SSL Configuration',
  'Google Maps Verification & Review Setup',
  'Automated Attendance / Billing Workflow',
  'Mobile-First Responsive Optimization',
];

export default function ServiceConfigurator() {
  const [step, setStep] = useState(1);
  const [selectedService, setSelectedService] = useState('web-dev');
  const [selectedTimeline, setSelectedTimeline] = useState('standard');
  const [selectedAddons, setSelectedAddons] = useState([
    'WhatsApp Instant Chat Integration',
    'Domain, DNS & SSL Configuration',
  ]);
  const [clientInfo, setClientInfo] = useState({
    name: '',
    contact: '',
    organization: '',
    notes: '',
  });

  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const activeServiceObj = SERVICES.find((s) => s.id === selectedService) || SERVICES[0];

  const toggleAddon = (addon) => {
    if (selectedAddons.includes(addon)) {
      setSelectedAddons(selectedAddons.filter((a) => a !== addon));
    } else {
      setSelectedAddons([...selectedAddons, addon]);
    }
  };

  const generateWhatsAppMessage = () => {
    const text = `*Project Inquiry via IBAD ULLAH TECH Configurator*
• *Client Name:* ${clientInfo.name || 'Not provided'}
• *Organization:* ${clientInfo.organization || 'Independent'}
• *Service:* ${activeServiceObj.title}
• *Target Timeline:* ${TIMELINES.find((t) => t.id === selectedTimeline)?.label}
• *Key Requirements:* ${selectedAddons.join(', ') || 'Standard scope'}
• *Notes:* ${clientInfo.notes || 'None'}
• *Contact:* ${clientInfo.contact || 'Direct WhatsApp'}`;
    return `https://wa.me/923158896730?text=${encodeURIComponent(text)}`;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!clientInfo.name || !clientInfo.contact) {
      setErrorMsg('Please enter your name and contact details to proceed.');
      return;
    }

    setLoading(true);
    setErrorMsg('');

    try {
      const payload = {
        name: clientInfo.name,
        email: clientInfo.contact,
        subject: `[Configured Project] ${activeServiceObj.title}`,
        service: activeServiceObj.title,
        message: `Project Configurator Scope:
- Service: ${activeServiceObj.title}
- Timeline: ${TIMELINES.find((t) => t.id === selectedTimeline)?.label}
- Requirements: ${selectedAddons.join(', ')}
- Organization: ${clientInfo.organization || 'N/A'}
- Notes: ${clientInfo.notes || 'N/A'}`,
      };

      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setSubmitted(true);
        confetti({
          particleCount: 70,
          spread: 60,
          origin: { y: 0.6 },
          colors: ['#4263EB', '#748ffc', '#0B0C0E'],
        });
      } else {
        setErrorMsg('Submission failed. Please connect via WhatsApp directly.');
      }
    } catch (err) {
      setErrorMsg('A network error occurred. Please connect via WhatsApp directly.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section id="configurator" className="py-28 lg:py-36 relative overflow-hidden bg-[#FAFBFD] border-b border-black/[0.06]">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 relative z-10">

        {/* Section Header */}
        <div className="max-w-3xl mb-16 lg:mb-20">
          <span className="editorial-eyebrow">Smart Estimator</span>
          <h2 className="display-xl font-heading text-[#0B0C0E] mt-3">
            Configure Your Project,{' '}
            <span className="text-[#4263EB]">Estimate Scope.</span>
          </h2>
          <p className="lead-text text-slate-600 mt-4 max-w-2xl">
            Select your required digital capabilities, define your timeline, and dispatch an actionable project brief directly to Ibad Ullah via WhatsApp or direct inquiry.
          </p>
        </div>

        {/* Multi-Step Studio Card */}
        <div className="bg-white rounded-3xl border border-black/[0.08] p-7 sm:p-12 shadow-[0_16px_48px_rgba(0,0,0,0.04)] relative overflow-hidden">
          
          {/* Top Progress Tracker */}
          <div className="flex items-center justify-between pb-8 mb-8 border-b border-black/[0.08]">
            <div className="flex items-center gap-3">
              <span className={`w-8 h-8 rounded-xl flex items-center justify-center text-xs font-bold font-heading transition-all ${
                step >= 1 ? 'bg-[#0B0C0E] text-white shadow-sm' : 'bg-slate-100 text-slate-400'
              }`}>
                1
              </span>
              <span className="text-xs font-semibold text-slate-700 hidden sm:inline">
                Service Selection
              </span>
            </div>

            <div className={`h-[1px] flex-1 mx-4 transition-all ${step >= 2 ? 'bg-[#4263EB]' : 'bg-black/[0.08]'}`} />

            <div className="flex items-center gap-3">
              <span className={`w-8 h-8 rounded-xl flex items-center justify-center text-xs font-bold font-heading transition-all ${
                step >= 2 ? 'bg-[#0B0C0E] text-white shadow-sm' : 'bg-slate-100 text-slate-400'
              }`}>
                2
              </span>
              <span className="text-xs font-semibold text-slate-700 hidden sm:inline">
                Scope &amp; Addons
              </span>
            </div>

            <div className={`h-[1px] flex-1 mx-4 transition-all ${step >= 3 ? 'bg-[#4263EB]' : 'bg-black/[0.08]'}`} />

            <div className="flex items-center gap-3">
              <span className={`w-8 h-8 rounded-xl flex items-center justify-center text-xs font-bold font-heading transition-all ${
                step === 3 ? 'bg-[#4263EB] text-white shadow-sm' : 'bg-slate-100 text-slate-400'
              }`}>
                3
              </span>
              <span className="text-xs font-semibold text-slate-700 hidden sm:inline">
                Dispatch Brief
              </span>
            </div>
          </div>

          {/* STEP 1: Service Selection */}
          {step === 1 && (
            <motion.div
              initial={{ opacity: 0, x: 15 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -15 }}
              className="space-y-6"
            >
              <div>
                <h3 className="text-lg font-bold font-heading text-[#0B0C0E] mb-1">
                  Step 1: Choose Your Primary Focus
                </h3>
                <p className="text-xs text-slate-500">
                  Select the core digital capability you need built or upgraded.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {SERVICES.map((s) => {
                  const Icon = s.icon;
                  const isSelected = selectedService === s.id;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setSelectedService(s.id)}
                      className={`p-6 rounded-2xl text-left border transition-all flex flex-col justify-between ${
                        isSelected
                          ? 'border-[#4263EB] bg-[#4263EB]/[0.04] shadow-md shadow-[#4263EB]/10'
                          : 'border-black/[0.08] bg-slate-50/70 hover:border-black/20'
                      }`}
                    >
                      <div>
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-4 transition-colors ${
                          isSelected ? 'bg-[#4263EB] text-white' : 'bg-white text-[#4263EB] border border-black/[0.08]'
                        }`}>
                          <Icon className="w-5 h-5" />
                        </div>
                        <h4 className="text-sm font-bold font-heading text-[#0B0C0E] mb-1.5">
                          {s.title}
                        </h4>
                        <p className="text-xs text-slate-600 leading-relaxed">
                          {s.description}
                        </p>
                      </div>

                      <div className="mt-5 pt-3 border-t border-black/[0.06] flex items-center justify-between text-xs">
                        <span className={`font-semibold ${isSelected ? 'text-[#4263EB]' : 'text-slate-500'}`}>
                          {isSelected ? 'Selected' : 'Select'}
                        </span>
                        {isSelected && <Check className="w-4 h-4 text-[#4263EB]" />}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="pt-6 border-t border-black/[0.08] flex justify-end">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="btn-primary"
                >
                  <span>Continue to Scope &amp; Timeline</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          )}

          {/* STEP 2: Timeline & Addons */}
          {step === 2 && (
            <motion.div
              initial={{ opacity: 0, x: 15 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -15 }}
              className="space-y-8"
            >
              <div>
                <h3 className="text-lg font-bold font-heading text-[#0B0C0E] mb-1">
                  Step 2: Delivery Window &amp; Technical Scope
                </h3>
                <p className="text-xs text-slate-500">
                  Selected Service: <strong className="text-[#4263EB]">{activeServiceObj.title}</strong>
                </p>
              </div>

              {/* Timeline Selection */}
              <div>
                <p className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-3">
                  Target Delivery Window
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  {TIMELINES.map((t) => {
                    const isSelected = selectedTimeline === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setSelectedTimeline(t.id)}
                        className={`p-4 rounded-xl text-left border transition-all ${
                          isSelected
                            ? 'border-[#4263EB] bg-[#4263EB]/[0.05] shadow-sm'
                            : 'border-black/[0.08] bg-slate-50/70 hover:border-black/20'
                        }`}
                      >
                        <p className="text-xs font-bold text-[#0B0C0E] font-heading">{t.label}</p>
                        <p className="text-[11px] text-slate-500 mt-0.5">{t.desc}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Requirement Checkboxes */}
              <div>
                <p className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-3">
                  Key Technical Deliverables (Select all that apply)
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {ADDONS.map((addon) => {
                    const checked = selectedAddons.includes(addon);
                    return (
                      <button
                        key={addon}
                        type="button"
                        onClick={() => toggleAddon(addon)}
                        className={`p-3.5 rounded-xl text-left text-xs border transition-all flex items-center justify-between ${
                          checked
                            ? 'border-[#4263EB] bg-[#4263EB]/[0.05] text-[#0B0C0E]'
                            : 'border-black/[0.08] bg-slate-50/70 text-slate-600 hover:text-[#0B0C0E]'
                        }`}
                      >
                        <span className="font-medium">{addon}</span>
                        <div className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 ${
                          checked ? 'border-[#4263EB] bg-[#4263EB] text-white' : 'border-slate-300'
                        }`}>
                          {checked && <Check className="w-3 h-3 stroke-[3]" />}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="pt-6 border-t border-black/[0.08] flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="btn-secondary"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back</span>
                </button>

                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="btn-primary"
                >
                  <span>Review &amp; Dispatch</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          )}

          {/* STEP 3: Review & Dispatch */}
          {step === 3 && (
            <motion.div
              initial={{ opacity: 0, x: 15 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -15 }}
              className="space-y-6"
            >
              {submitted ? (
                <div className="p-8 text-center space-y-4">
                  <div className="w-14 h-14 rounded-2xl bg-[#4263EB]/15 text-[#4263EB] flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <h3 className="text-2xl font-bold font-heading text-[#0B0C0E]">
                    Project Specification Submitted!
                  </h3>
                  <p className="text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
                    Thank you! Your project configuration has been delivered to Ibad Ullah. You will receive a direct reply within 24 hours.
                  </p>
                  <div className="pt-4 flex flex-wrap items-center justify-center gap-3">
                    <a
                      href={generateWhatsAppMessage()}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-cobalt"
                    >
                      <MessageSquare className="w-4 h-4" />
                      <span>Send via WhatsApp (+92 315 8896730)</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        setSubmitted(false);
                        setStep(1);
                      }}
                      className="btn-secondary"
                    >
                      Configure Another Scope
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div>
                    <h3 className="text-lg font-bold font-heading text-[#0B0C0E] mb-1">
                      Step 3: Specification Summary &amp; Contact
                    </h3>
                    <p className="text-xs text-slate-500">
                      Review your customized project brief and choose your dispatch channel.
                    </p>
                  </div>

                  {/* Summary Box */}
                  <div className="p-5 rounded-2xl bg-slate-50 border border-black/[0.08] space-y-2 text-xs">
                    <div className="flex justify-between text-slate-700">
                      <span className="text-slate-500 font-semibold">Service:</span>
                      <span className="font-bold text-[#4263EB]">{activeServiceObj.title}</span>
                    </div>
                    <div className="flex justify-between text-slate-700">
                      <span className="text-slate-500 font-semibold">Timeline:</span>
                      <span className="font-medium text-[#0B0C0E]">{TIMELINES.find((t) => t.id === selectedTimeline)?.label}</span>
                    </div>
                    <div className="flex justify-between text-slate-700">
                      <span className="text-slate-500 font-semibold">Key Modules:</span>
                      <span className="font-medium text-right max-w-xs text-[#0B0C0E]">{selectedAddons.join(', ') || 'Standard'}</span>
                    </div>
                  </div>

                  {errorMsg && (
                    <p className="text-xs text-rose-600 p-3 rounded-xl bg-rose-50 border border-rose-200">
                      {errorMsg}
                    </p>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Your Name <span className="text-[#4263EB]">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Usama Tariq"
                        value={clientInfo.name}
                        onChange={(e) => setClientInfo({ ...clientInfo, name: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-xl bg-white border border-black/[0.1] text-xs focus:outline-none focus:border-[#4263EB] transition-colors"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Email or WhatsApp <span className="text-[#4263EB]">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. +92 300 1234567 or email"
                        value={clientInfo.contact}
                        onChange={(e) => setClientInfo({ ...clientInfo, contact: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-xl bg-white border border-black/[0.1] text-xs focus:outline-none focus:border-[#4263EB] transition-colors"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Business or Institute Name (Optional)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Sunrise Grammar School or Cafe Brand"
                      value={clientInfo.organization}
                      onChange={(e) => setClientInfo({ ...clientInfo, organization: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl bg-white border border-black/[0.1] text-xs focus:outline-none focus:border-[#4263EB] transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Additional Notes or Goals
                    </label>
                    <textarea
                      rows={3}
                      placeholder="Any specific features, reference links, or existing domains..."
                      value={clientInfo.notes}
                      onChange={(e) => setClientInfo({ ...clientInfo, notes: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl bg-white border border-black/[0.1] text-xs focus:outline-none focus:border-[#4263EB] transition-colors resize-none"
                    />
                  </div>

                  <div className="pt-4 border-t border-black/[0.08] flex flex-wrap items-center justify-between gap-4">
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="btn-secondary"
                    >
                      <ArrowLeft className="w-4 h-4" />
                      <span>Back</span>
                    </button>

                    <div className="flex flex-wrap items-center gap-3">
                      <a
                        href={generateWhatsAppMessage()}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-secondary text-xs"
                      >
                        <MessageSquare className="w-4 h-4 text-emerald-600" />
                        <span>Send via WhatsApp</span>
                      </a>

                      <button
                        type="submit"
                        disabled={loading}
                        className="btn-cobalt"
                      >
                        {loading ? <span>Submitting...</span> : <span>Submit Specification</span>}
                      </button>
                    </div>
                  </div>
                </form>
              )}
            </motion.div>
          )}

        </div>

      </div>
    </section>
  );
}
