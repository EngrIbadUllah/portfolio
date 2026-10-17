import fs from 'fs';
import path from 'path';
import { SEED_DATA } from './seedData';

const DATA_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');
const BACKUPS_DIR = path.join(DATA_DIR, 'backups');

// Memory cache fallback for serverless environments when disk write is restricted
let memoryStore = null;

export const DEFAULT_SETTINGS = {
  businessName: 'IBAD ULLAH TECH',
  founderName: 'Ibad Ullah',
  tagline: 'Digital Growth. Smart Technology. Real Results.',
  description: 'Websites, software and digital services for businesses, schools and startups by Ibad Ullah.',
  logo: '',
  favicon: '/favicon.ico',
  ogImage: '/Meta.png',
  email: 'ibadullahse@gmail.com',
  phone: '+92 315 8896730',
  whatsapp: 'https://wa.me/923158896730',
  location: 'Islamabad, Pakistan',
  githubUrl: 'https://github.com/EngrIbadUllah',
  linkedinUrl: 'https://www.linkedin.com/in/ibad-ullah-b28a413a7/',
  instagramUrl: '',
  copyright: '© 2026 IBAD ULLAH TECH. All rights reserved.',
  availabilityStatus: 'Available for Projects & Collaboration',
  seoKeywords: 'IBAD ULLAH TECH, Ibad Ullah, Web Development, Custom Software, Social Media Management, Local SEO, Islamabad, Air University',
};

export const DEFAULT_THEME = {
  primaryColor: '#4263EB',
  secondaryColor: '#0B0C0E',
  accentColor: '#748ffc',
  borderRadius: 'rounded-2xl',
  fontPreset: 'Inter / Space Grotesk',
  enableAnimations: true,
  sectionVisibility: {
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
  },
};

export const DEFAULT_PROCESS = [
  {
    id: 'proc-1',
    number: '01',
    title: 'Discovery & Architecture',
    tagline: 'Aligning business requirements before code',
    description: 'We discuss your operational model, functional needs, audience, and deadlines. I define the technical scope, timeline, and architectural priorities so expectations are crystal clear.',
    deliverables: [
      'Scope & requirements breakdown',
      'Technology stack architecture',
      'Delivery roadmap & milestones',
    ],
    icon: 'Compass',
  },
  {
    id: 'proc-2',
    number: '02',
    title: 'Visual Design & Strategy',
    tagline: 'Crafting responsive, high-speed UX',
    description: 'We align on typography, color hierarchy, user flow, and responsive wireframes. Every screen is designed mobile-first for effortless navigation and strong brand identity.',
    deliverables: [
      'Palette & typography tokens',
      'Mobile & desktop UI structures',
      'User journey & navigation flow',
    ],
    icon: 'Palette',
  },
  {
    id: 'proc-3',
    number: '03',
    title: 'Modern Engineering',
    tagline: 'Clean code built for speed and stability',
    description: 'Using Next.js, React, Tailwind CSS, and Supabase, I build performant software. Features like database models, contact systems, and WhatsApp integrations are built and tested.',
    deliverables: [
      'Maintainable frontend & backend code',
      'Cross-device responsive validation',
      'Database models & API endpoints',
    ],
    icon: 'Code2',
  },
  {
    id: 'proc-4',
    number: '04',
    title: 'Deployment, SEO & Support',
    tagline: 'Smooth production launch & maintenance',
    description: 'I configure your domain, DNS records, hosting deployment, and SSL security. For local businesses, I optimize Google Business Profiles and local SEO for customer discovery.',
    deliverables: [
      'Domain, DNS & SSL live setup',
      'Google Business Profile & SEO baseline',
      'Reliable technical support',
    ],
    icon: 'Rocket',
  },
];

export const DEFAULT_MEDIA = [
  {
    id: 'med-profile',
    url: '/Photo.jpg',
    name: 'Photo.jpg',
    alt: 'Ibad Ullah profile portrait',
    size: 199508,
    type: 'image/jpeg',
    createdAt: '2026-10-16T12:00:00.000Z',
  },
  {
    id: 'med-meta',
    url: '/Meta.png',
    name: 'Meta.png',
    alt: 'IBAD ULLAH TECH Social Banner',
    size: 495409,
    type: 'image/png',
    createdAt: '2026-10-16T12:00:00.000Z',
  },
  {
    id: 'med-coding',
    url: '/Coding.gif',
    name: 'Coding.gif',
    alt: 'Creative software development animation',
    size: 613938,
    type: 'image/gif',
    createdAt: '2026-10-16T12:00:00.000Z',
  },
];

function ensureDataDirectory() {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(BACKUPS_DIR)) {
      fs.mkdirSync(BACKUPS_DIR, { recursive: true });
    }
  } catch (err) {
    console.warn('Could not create data/backup directory:', err);
  }
}

function normalizeDatabase(db) {
  let modified = false;

  if (!db.settings) {
    db.settings = { ...DEFAULT_SETTINGS };
    modified = true;
  }
  if (!db.theme) {
    db.theme = { ...DEFAULT_THEME };
    modified = true;
  }
  if (!db.theme.sectionVisibility) {
    db.theme.sectionVisibility = { ...DEFAULT_THEME.sectionVisibility };
    modified = true;
  }
  if (!Array.isArray(db.process) || db.process.length === 0) {
    db.process = JSON.parse(JSON.stringify(DEFAULT_PROCESS));
    modified = true;
  }
  if (!Array.isArray(db.media) || db.media.length === 0) {
    db.media = JSON.parse(JSON.stringify(DEFAULT_MEDIA));
    modified = true;
  }

  // Ensure projects have published and screenshots
  if (Array.isArray(db.projects)) {
    db.projects = db.projects.map((p) => {
      const updated = {
        ...p,
        published: p.published !== false,
        screenshots: Array.isArray(p.screenshots) ? p.screenshots : (p.image || p.img ? [p.image || p.img] : []),
      };
      return updated;
    });
  }

  // Ensure services have published and optional price
  if (Array.isArray(db.services)) {
    db.services = db.services.map((s) => ({
      ...s,
      published: s.published !== false,
      price: s.price || '',
    }));
  }

  return { db, modified };
}

export function getDatabase() {
  ensureDataDirectory();

  try {
    if (fs.existsSync(DB_FILE)) {
      const content = fs.readFileSync(DB_FILE, 'utf-8');
      const parsed = JSON.parse(content);
      const { db, modified } = normalizeDatabase(parsed);
      memoryStore = db;
      if (modified) {
        saveDatabase(memoryStore);
      }
      return memoryStore;
    }
  } catch (err) {
    console.warn('Could not read from db.json, falling back to memory/seed:', err);
    if (memoryStore) return memoryStore;
  }

  if (memoryStore) return memoryStore;

  // Initialize with seed data
  const initial = JSON.parse(JSON.stringify(SEED_DATA));
  const { db } = normalizeDatabase(initial);
  memoryStore = db;
  saveDatabase(memoryStore);
  return memoryStore;
}

export function saveDatabase(data) {
  memoryStore = data;
  ensureDataDirectory();
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.warn('Could not write to db.json (running in read-only environment):', err);
  }
  return memoryStore;
}

// Section CRUD API
export async function getSection(section) {
  const db = getDatabase();
  if (section === 'contact') return db.contact || db.contactInfo || null;
  if (section === 'contactInfo') return db.contactInfo || db.contact || null;
  return db[section] || null;
}

export async function updateSection(section, newContent) {
  const db = getDatabase();
  db[section] = newContent;
  if (section === 'contact') {
    db.contactInfo = newContent;
  } else if (section === 'contactInfo') {
    db.contact = newContent;
  }
  saveDatabase(db);
  return db[section];
}

// Array Item CRUD API (skills, projects, experience, services, testimonials, process)
export async function getItems(collectionName) {
  const db = getDatabase();
  return Array.isArray(db[collectionName]) ? db[collectionName] : [];
}

export async function addItem(collectionName, item) {
  const db = getDatabase();
  if (!Array.isArray(db[collectionName])) {
    db[collectionName] = [];
  }
  const newItem = {
    ...item,
    id: item.id || `${collectionName.slice(0, 3)}-${Date.now()}`,
    createdAt: new Date().toISOString(),
  };
  db[collectionName].unshift(newItem);
  saveDatabase(db);
  return newItem;
}

export async function updateItem(collectionName, id, updates) {
  const db = getDatabase();
  if (!Array.isArray(db[collectionName])) return null;

  const index = db[collectionName].findIndex(
    (i) => String(i.id) === String(id) || i.slug === id
  );

  if (index === -1) return null;

  db[collectionName][index] = {
    ...db[collectionName][index],
    ...updates,
    updatedAt: new Date().toISOString(),
  };

  saveDatabase(db);
  return db[collectionName][index];
}

export async function deleteItem(collectionName, id) {
  const db = getDatabase();
  if (!Array.isArray(db[collectionName])) return false;

  const initialLength = db[collectionName].length;
  db[collectionName] = db[collectionName].filter(
    (i) => String(i.id) !== String(id) && i.slug !== id
  );

  if (db[collectionName].length !== initialLength) {
    saveDatabase(db);
    return true;
  }
  return false;
}

// Reordering Collection Items
export async function reorderItems(collectionName, itemIds) {
  const db = getDatabase();
  if (!Array.isArray(db[collectionName]) || !Array.isArray(itemIds)) return null;

  const itemMap = new Map();
  db[collectionName].forEach((item) => {
    itemMap.set(String(item.id), item);
  });

  const reordered = [];
  itemIds.forEach((id) => {
    const item = itemMap.get(String(id));
    if (item) {
      reordered.push(item);
      itemMap.delete(String(id));
    }
  });

  // Append any remaining items that were not in the IDs list
  itemMap.forEach((item) => reordered.push(item));

  db[collectionName] = reordered;
  saveDatabase(db);
  return db[collectionName];
}

// Media Library Operations
export async function getMedia() {
  const db = getDatabase();
  return Array.isArray(db.media) ? db.media : [];
}

export async function addMedia(mediaItem) {
  const db = getDatabase();
  if (!Array.isArray(db.media)) {
    db.media = [];
  }
  const entry = {
    id: mediaItem.id || `med-${Date.now()}`,
    url: mediaItem.url,
    name: mediaItem.name || path.basename(mediaItem.url),
    alt: mediaItem.alt || '',
    size: mediaItem.size || 0,
    type: mediaItem.type || 'image/png',
    createdAt: new Date().toISOString(),
  };
  db.media.unshift(entry);
  saveDatabase(db);
  return entry;
}

export async function updateMedia(id, updates) {
  const db = getDatabase();
  if (!Array.isArray(db.media)) return null;
  const index = db.media.findIndex((m) => String(m.id) === String(id));
  if (index === -1) return null;
  db.media[index] = {
    ...db.media[index],
    ...updates,
    updatedAt: new Date().toISOString(),
  };
  saveDatabase(db);
  return db.media[index];
}

export async function deleteMedia(id) {
  const db = getDatabase();
  if (!Array.isArray(db.media)) return false;
  const index = db.media.findIndex((m) => String(m.id) === String(id));
  if (index === -1) return false;

  const item = db.media[index];

  // Try to remove from public/uploads if it's an uploaded file
  if (item.url && item.url.startsWith('/uploads/')) {
    try {
      const diskPath = path.join(process.cwd(), 'public', item.url);
      if (fs.existsSync(diskPath)) {
        fs.unlinkSync(diskPath);
      }
    } catch (err) {
      console.warn('Could not delete file from disk:', err);
    }
  }

  db.media.splice(index, 1);
  saveDatabase(db);
  return true;
}

// Backups & Snapshots
export async function createBackup(note = '') {
  ensureDataDirectory();
  const db = getDatabase();
  const timestamp = new Date().toISOString();
  const id = `backup-${Date.now()}`;
  const filename = `${id}.json`;
  const filePath = path.join(BACKUPS_DIR, filename);

  const backupData = {
    id,
    timestamp,
    note: note || 'Manual snapshot from admin panel',
    data: db,
  };

  try {
    fs.writeFileSync(filePath, JSON.stringify(backupData, null, 2), 'utf-8');
    const stats = fs.statSync(filePath);
    return {
      id,
      filename,
      timestamp,
      note: backupData.note,
      size: stats.size,
    };
  } catch (err) {
    console.error('Backup creation error:', err);
    throw new Error('Failed to create backup file');
  }
}

export async function getBackups() {
  ensureDataDirectory();
  try {
    if (!fs.existsSync(BACKUPS_DIR)) return [];
    const files = fs.readdirSync(BACKUPS_DIR).filter((f) => f.endsWith('.json'));
    const backups = [];

    for (const f of files) {
      try {
        const fullPath = path.join(BACKUPS_DIR, f);
        const stats = fs.statSync(fullPath);
        const content = fs.readFileSync(fullPath, 'utf-8');
        const parsed = JSON.parse(content);
        backups.push({
          id: parsed.id || f.replace('.json', ''),
          filename: f,
          timestamp: parsed.timestamp || stats.mtime.toISOString(),
          note: parsed.note || 'Snapshot',
          size: stats.size,
        });
      } catch (e) {
        // Skip corrupted backup file
      }
    }

    backups.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    return backups;
  } catch (err) {
    console.error('Error listing backups:', err);
    return [];
  }
}

export async function restoreBackup(backupId) {
  ensureDataDirectory();
  const cleanId = String(backupId).replace(/[^a-zA-Z0-9_-]/g, '');
  const filePath = path.join(BACKUPS_DIR, `${cleanId}.json`);

  if (!fs.existsSync(filePath)) {
    throw new Error(`Backup ${backupId} not found`);
  }

  try {
    const content = fs.readFileSync(filePath, 'utf-8');
    const parsed = JSON.parse(content);
    if (!parsed.data) {
      throw new Error('Invalid backup format: missing data property');
    }

    // Save as current database
    saveDatabase(parsed.data);
    return { success: true, timestamp: parsed.timestamp, note: parsed.note };
  } catch (err) {
    console.error('Error restoring backup:', err);
    throw err;
  }
}

// Contact messages
export async function addMessage(messageData) {
  const db = getDatabase();
  if (!Array.isArray(db.messages)) {
    db.messages = [];
  }
  const newMessage = {
    id: `msg-${Date.now()}`,
    name: messageData.name,
    email: messageData.email,
    subject: messageData.subject || '',
    service: messageData.service || '',
    message: messageData.message,
    createdAt: new Date().toISOString(),
    isRead: false,
  };
  db.messages.unshift(newMessage);
  saveDatabase(db);
  return newMessage;
}

export async function toggleMessageRead(id) {
  const db = getDatabase();
  if (!Array.isArray(db.messages)) return null;

  const msg = db.messages.find((m) => String(m.id) === String(id));
  if (msg) {
    msg.isRead = !msg.isRead;
    saveDatabase(db);
    return msg;
  }
  return null;
}

export async function deleteMessage(id) {
  return deleteItem('messages', id);
}
