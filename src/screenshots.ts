import { mediaUrl, type Project } from './model'
import catalog from './shots/catalog.json'
import campusDesktop from './shots/campus-desktop.webp'
import campusMobile from './shots/campus-mobile.webp'
import clinicDesktop from './shots/clinic-desktop.webp'
import clinicMobile from './shots/clinic-mobile.webp'
import cafeDesktop from './shots/cafe-desktop.webp'
import cafeMobile from './shots/cafe-mobile.webp'

import raahiqDesktop from './shots/raahiq-desktop.webp'
import raahiqMobile from './shots/raahiq-mobile.webp'
import walletDesktop from './shots/wallet-desktop.webp'
import walletMobile from './shots/wallet-mobile.webp'

const shots = {
  raahiq: {
    desktop: raahiqDesktop,
    mobile: raahiqMobile,
    alt: 'Raahiq landing page with live tracking and registration options',
    mobileAlt: 'Raahiq feature list including seat booking, arrival times and school transport',
  },
  wallet: {
    desktop: walletDesktop,
    mobile: walletMobile,
    alt: 'Agent Wallet testnet demo showing a sample request held for review and the checks that led to that decision',
    mobileAlt:
      'Sample payment instruction and approval checklist on the mobile Agent Wallet interface',
  },
  campus: {
    desktop: campusDesktop,
    mobile: campusMobile,
    alt: 'Campusora dashboard with attendance, pending fees, classes and announcements using sample data',
    mobileAlt: 'Mobile Campusora dashboard with sample student, attendance, fee and course totals',
  },
  clinic: {
    desktop: clinicDesktop,
    mobile: clinicMobile,
    alt: 'Dr. Alaf Khan’s clinic homepage with his portrait, specialties and appointment options',
    mobileAlt: 'Mobile clinic homepage with appointment, phone and WhatsApp options',
  },
  cafe: {
    desktop: cafeDesktop,
    mobile: cafeMobile,
    alt: 'Dream Cafe home page with a platter of Pakistani food and links to order or reserve a table',
    mobileAlt: 'Mobile Dream Cafe homepage with order, reservation and menu buttons',
  },
}
export function screenshots(p: Project) {
  if (p.image)
    return {
      key: 'custom',
      desktop: mediaUrl(p.image),
      mobile: p.mobileImage ? mediaUrl(p.mobileImage) : '',
      alt: p.alt,
      mobileAlt: p.mobileAlt,
    }
  const key = p.id as keyof typeof catalog
  if (Object.hasOwn(catalog, key))
    return {
      key,
      ...shots[key],
      alt: p.alt || shots[key].alt,
      mobileAlt: p.mobileAlt || shots[key].mobileAlt,
    }
  return null
}
