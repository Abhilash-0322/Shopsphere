import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import Providers from './providers';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ToastContainer from '@/components/ui/Toast';
import CommandPalette from '@/components/ui/CommandPalette';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'ShopSphere — Enterprise E-Commerce Platform',
    template: '%s | ShopSphere',
  },
  description: 'ShopSphere is a next-generation enterprise shopping platform with real-time inventory, AI-ready architecture, multi-seller support, and a premium shopping experience.',
  keywords: 'ecommerce, enterprise, nextjs, fastapi, postgresql, shopping, marketplace, seller platform',
  authors: [{ name: 'ShopSphere' }],
  metadataBase: new URL('https://shopsphere.io'),
  openGraph: {
    type: 'website',
    locale: 'en_US',
    siteName: 'ShopSphere',
    title: 'ShopSphere — Enterprise E-Commerce Platform',
    description: 'Premium multi-seller shopping platform built with enterprise-grade architecture.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.variable} bg-[#04060f] text-slate-100 min-h-screen flex flex-col antialiased`}
        style={{ fontFamily: "'Inter', system-ui, sans-serif" }}>
        <Providers>
          <Navbar />
          <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            {children}
          </main>
          <Footer />
          <ToastContainer />
          <CommandPalette />
        </Providers>
      </body>
    </html>
  );
}
