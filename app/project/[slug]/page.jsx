import Link from 'next/link';
import Image from 'next/image';
import { getDatabase } from '@/lib/db';
import { ArrowLeft, ExternalLink, Github, CheckCircle2, ArrowRight, MessageSquare, Layers } from 'lucide-react';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function generateMetadata({ params }) {
  const db = getDatabase();
  const project = (db.projects || []).find(
    (p) => p.slug === params.slug || String(p.id) === String(params.slug)
  );

  if (!project) {
    return {
      title: 'Project Case Study | IBAD ULLAH TECH',
      description: 'Software engineering case study by Ibad Ullah.',
    };
  }

  return {
    title: `${project.title} — Case Study | IBAD ULLAH TECH`,
    description: project.tagline || project.description?.slice(0, 160),
    openGraph: {
      title: `${project.title} | IBAD ULLAH TECH`,
      description: project.tagline,
      images: [project.image || '/Meta.png'],
    },
  };
}

export default async function ProjectDetailPage({ params }) {
  const db = getDatabase();
  const projects = db.projects || [];
  const project = projects.find(
    (p) => p.slug === params.slug || String(p.id) === String(params.slug)
  );

  if (!project) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 text-center bg-[#FAFBFD] text-[#0B0C0E]">
        <div className="max-w-md p-8 rounded-3xl bg-white border border-black/[0.08] shadow-lg">
          <h2 className="text-xl font-bold font-heading text-[#0B0C0E] mb-2">Case Study Not Found</h2>
          <p className="text-xs text-slate-500 mb-6">
            The requested project specification is unavailable or has been relocated.
          </p>
          <Link
            href="/#projects"
            className="btn-primary text-xs"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to Portfolio</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-28 pt-20 relative bg-[#FAFBFD] text-[#0B0C0E]">
      <div className="max-w-5xl mx-auto px-5 sm:px-8 relative z-10">

        {/* Back Link */}
        <div className="mb-10">
          <Link
            href="/#projects"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 hover:text-black text-xs font-semibold border border-black/[0.08] shadow-xs transition-all"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to Selected Works</span>
          </Link>
        </div>

        {/* Header Title Area */}
        <div className="mb-12">
          <div className="flex flex-wrap items-center gap-2.5 mb-4">
            <span className="pill pill-cobalt">
              {project.category || 'Software Platform'}
            </span>
            {project.status && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-semibold uppercase tracking-wider bg-slate-100 text-slate-800 border border-slate-200">
                Status: {project.status}
              </span>
            )}
            {project.featured && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-semibold uppercase tracking-wider bg-amber-50 text-amber-800 border border-amber-200">
                Featured Case Study
              </span>
            )}
          </div>

          <h1 className="text-3xl sm:text-5xl font-bold font-heading text-[#0B0C0E] mb-4 leading-tight">
            {project.title}
          </h1>

          {project.tagline && (
            <p className="text-base sm:text-lg text-slate-600 font-medium max-w-3xl leading-relaxed">
              {project.tagline}
            </p>
          )}
        </div>

        {/* Content Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

          {/* Main Column */}
          <div className="lg:col-span-8 space-y-6">

            {/* Overview & Problem Statement */}
            <div className="bg-white p-8 sm:p-10 rounded-3xl border border-black/[0.08] shadow-xs">
              <h2 className="text-lg font-bold font-heading text-[#0B0C0E] mb-4 flex items-center gap-2">
                <Layers className="w-5 h-5 text-[#4263EB]" />
                <span>System Overview &amp; Architecture</span>
              </h2>
              <p className="text-base text-slate-600 leading-relaxed whitespace-pre-line">
                {project.description}
              </p>
            </div>

            {/* Media Gallery / Screenshots */}
            {((project.screenshots && project.screenshots.length > 0) || project.image || project.img) && (
              <div className="bg-white p-8 sm:p-10 rounded-3xl border border-black/[0.08] shadow-xs space-y-4">
                <h2 className="text-lg font-bold font-heading text-[#0B0C0E]">
                  Project Visuals &amp; Architecture Screenshots
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {(project.image || project.img) && (
                    <div className="relative aspect-video rounded-2xl overflow-hidden bg-slate-100 border border-black/[0.08]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={project.image || project.img}
                        alt={project.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  {(project.screenshots || [])
                    .filter((s) => s !== (project.image || project.img))
                    .map((scr, sIdx) => (
                      <div
                        key={sIdx}
                        className="relative aspect-video rounded-2xl overflow-hidden bg-slate-100 border border-black/[0.08]"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={scr}
                          alt={`${project.title} screenshot ${sIdx + 1}`}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    ))}
                </div>
              </div>
            )}

            {/* Key Capabilities */}
            <div className="bg-white p-8 sm:p-10 rounded-3xl border border-black/[0.08] shadow-xs">
              <h2 className="text-lg font-bold font-heading text-[#0B0C0E] mb-4">
                Key System Specifications
              </h2>
              <div className="space-y-3.5 text-sm">
                <div className="flex items-start gap-2.5 text-slate-700">
                  <CheckCircle2 className="w-4 h-4 text-[#4263EB] shrink-0 mt-0.5" />
                  <span>
                    Current Implementation Status:{' '}
                    <strong className="text-[#0B0C0E] font-semibold">{project.status || 'Active'}</strong>
                  </span>
                </div>
                <div className="flex items-start gap-2.5 text-slate-700">
                  <CheckCircle2 className="w-4 h-4 text-[#4263EB] shrink-0 mt-0.5" />
                  <span>
                    Architecture Domain:{' '}
                    <strong className="text-[#0B0C0E] font-semibold">{project.category || 'Custom Software'}</strong>
                  </span>
                </div>
                {project.tags && project.tags.length > 0 && (
                  <div className="flex items-start gap-2.5 text-slate-700">
                    <CheckCircle2 className="w-4 h-4 text-[#4263EB] shrink-0 mt-0.5" />
                    <span>
                      Technology Integration:{' '}
                      <strong className="text-[#0B0C0E] font-semibold">{project.tags.join(', ')}</strong>
                    </span>
                  </div>
                )}
              </div>
            </div>

          </div>

          {/* Right Sidebar */}
          <div className="lg:col-span-4 space-y-6">

            {/* Actions & Links */}
            <div className="bg-white p-6 rounded-3xl border border-black/[0.08] space-y-3 shadow-xs">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                Project Resources
              </h3>

              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary text-xs w-full justify-center"
                >
                  <span>Launch Live Deployment</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}

              {project.githubUrl && (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary text-xs w-full justify-center"
                >
                  <Github className="w-3.5 h-3.5" />
                  <span>GitHub Repository</span>
                </a>
              )}

              <Link
                href="/#contact"
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold text-[#4263EB] bg-[#4263EB]/10 hover:bg-[#4263EB]/20 border border-[#4263EB]/25 transition-all"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Discuss a Similar Project</span>
              </Link>
            </div>

            {/* Technologies */}
            <div className="bg-white p-6 rounded-3xl border border-black/[0.08] shadow-xs">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
                Technologies Used
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {(project.tags || project.techStack || []).map((tag, idx) => (
                  <span
                    key={idx}
                    className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-100 text-slate-700"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            {/* Direct WhatsApp Callout */}
            <div className="p-6 rounded-3xl bg-emerald-50 border border-emerald-200/80 space-y-2">
              <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider">
                Direct Contact
              </span>
              <p className="text-xs text-slate-700 leading-relaxed">
                Want to build or consult on a similar system? Chat with Ibad Ullah directly.
              </p>
              <a
                href="https://wa.me/923158896730"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-800 hover:text-emerald-950 pt-1"
              >
                <span>WhatsApp: +92 315 8896730</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
}
