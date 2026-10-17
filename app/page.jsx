import { getDatabase } from '@/lib/db';
import HomeClient from '@/components/HomeClient';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function generateMetadata() {
  const db = getDatabase();
  const s = db.settings || {};
  return {
    title: s.businessName ? `${s.businessName} | ${s.tagline || 'Digital Growth. Smart Technology.'}` : undefined,
    description: s.description || undefined,
    icons: {
      icon: s.favicon || '/favicon.ico',
      shortcut: s.favicon || '/favicon.ico',
    },
    openGraph: {
      title: s.businessName || 'IBAD ULLAH TECH',
      description: s.description || s.tagline,
      images: [s.ogImage || '/Meta.png'],
    },
  };
}

export default async function HomePage() {
  const db = getDatabase();

  const data = {
    hero: db.hero,
    about: db.about,
    skills: db.skills,
    projects: db.projects,
    services: db.services,
    experience: db.experience,
    testimonials: db.testimonials,
    contact: db.contact || db.contactInfo,
    settings: db.settings,
    theme: db.theme,
    process: db.process,
  };

  return <HomeClient initialData={data} />;
}
