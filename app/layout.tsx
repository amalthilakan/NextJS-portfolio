import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import Sidebar from '@/components/Sidebar';
import Footer from '@/components/Footer';
import SiteCursor from '@/components/SiteCursor';
import GridBackground from '@/components/GridBackground';
import type { CSSProperties } from 'react';
import { DEFAULT_BRAND_COLOR, type SiteSettings } from '@/lib/portfolio-types';
import settingsData from '@/data/settings.json';

const settings = settingsData as SiteSettings;
// Brand colour from Admin → Settings. --brand drives every bg-brand / text-brand class.
const brandColor = /^#[0-9a-f]{6}$/i.test(settings.brandColor ?? '') ? settings.brandColor : DEFAULT_BRAND_COLOR;
import SmoothScroller from "@/components/SmoothScroller";
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { Toaster } from 'react-hot-toast';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Amal Thilakan | Developer Portfolio',
  description: 'Portfolio of Amal Thilakan, a Software Engineer specializing in Data Science and Web Development.',
  manifest: '/manifest.json',
  icons: {
    icon: '/icon.svg',
    shortcut: '/icon.svg',
    apple: '/icon.svg',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning style={{ '--brand': brandColor } as CSSProperties}>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  if (localStorage.getItem('sidebar') === 'collapsed') {
                    document.documentElement.setAttribute('data-sidebar', 'collapsed');
                  }
                } catch (e) {}
                try {
                  // Dark by default for everyone; only an explicit "light" choice from the theme toggle overrides it.
                  var localTheme = localStorage.getItem('theme');
                  if (localTheme !== 'light') {
                    document.documentElement.classList.add('dark');
                  } else {
                    document.documentElement.classList.remove('dark');
                  }
                } catch (e) {}
              })();
            `,
          }}
        />
      </head>
      <body className={`${inter.className} bg-[#fafafa] dark:bg-[#09090b] text-gray-900 dark:text-gray-100 min-h-screen flex flex-col ${settings.cursor !== 'none' ? 'custom-cursor' : ''}`}>
        <ErrorBoundary>
          <Toaster position="top-center" toastOptions={{
            style: { background: '#1a1a1a', color: '#fff' },
            error: { duration: 4000 },
          }} />
          <GridBackground color={brandColor} />
          <SiteCursor type={settings.cursor} color={brandColor} />
          <Sidebar showApps={settings.showApps} />
          <SmoothScroller>
            <main className="relative z-[1] grow w-full flex flex-col pt-14 lg:pt-0 lg:pl-(--sidebar-w) lg:transition-[padding] lg:duration-300">
              {/* Page content grows to fill short pages, so the footer always sits at the bottom. */}
              <div className="flex grow flex-col">{children}</div>
              <Footer />
            </main>
          </SmoothScroller>
        </ErrorBoundary>
      </body>
    </html>
  );
}
