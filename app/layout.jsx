import { Inter, Space_Grotesk, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-space-grotesk',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

export const metadata = {
  metadataBase: new URL('https://www.ibadullah.tech'),
  title: {
    default: 'IBAD ULLAH TECH | Digital Growth. Smart Technology. Real Results.',
    template: '%s | IBAD ULLAH TECH',
  },
  description:
    'Websites, software and digital services for businesses, schools and startups by Ibad Ullah, Founder of IBAD ULLAH TECH.',
  keywords: [
    'IBAD ULLAH TECH',
    'Ibad Ullah',
    'Website Design and Development',
    'Custom Software',
    'Social Media Management',
    'Google Business Profile',
    'Local SEO',
    'Islamabad',
    'Air University',
    'Pakistan',
  ],
  authors: [{ name: 'Ibad Ullah', url: 'https://www.ibadullah.tech/' }],
  creator: 'Ibad Ullah',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://www.ibadullah.tech/',
    title: 'IBAD ULLAH TECH | Digital Growth. Smart Technology. Real Results.',
    description:
      'Websites, software and digital services for businesses, schools and startups.',
    siteName: 'IBAD ULLAH TECH',
    images: [
      {
        url: '/Meta.png',
        width: 1200,
        height: 630,
        alt: 'IBAD ULLAH TECH',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'IBAD ULLAH TECH | Digital Growth. Smart Technology. Real Results.',
    description:
      'Websites, software and digital services for businesses, schools and startups.',
    images: ['/Meta.png'],
  },
  icons: {
    icon: '/favicon.ico',
    shortcut: '/favicon.ico',
  },
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable} scroll-smooth`}
    >
      <body className="bg-[#FAFBFD] text-[#0B0C0E] font-sans antialiased min-h-screen flex flex-col relative overflow-x-hidden">
        <div className="bg-studio-grid fixed inset-0 pointer-events-none z-0 opacity-40" />
        <main className="relative z-10 flex-grow">{children}</main>
      </body>
    </html>
  );
}
