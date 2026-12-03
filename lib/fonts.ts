import { IBM_Plex_Mono, Roboto_Slab } from 'next/font/google';
import localFont from 'next/font/local';

/** Heavy slab serif used for the sidebar navigation. */
export const navFont = Roboto_Slab({ subsets: ['latin'], weight: ['800'], display: 'swap' });

/**
 * App product pages (styled after the PhoneMic site): display headings + monospace details.
 *
 * Bricolage Grotesque is self-hosted (from @fontsource) instead of next/font/google: Google serves
 * it from "font?kit=…&skey=…" URLs, which Turbopack's Google-font loader can't resolve, so the
 * Netlify build failed with "next/font/google queries have exactly one entry".
 */
export const appDisplayFont = localFont({
    src: [
        { path: '../node_modules/@fontsource/bricolage-grotesque/files/bricolage-grotesque-latin-600-normal.woff2', weight: '600', style: 'normal' },
        { path: '../node_modules/@fontsource/bricolage-grotesque/files/bricolage-grotesque-latin-800-normal.woff2', weight: '800', style: 'normal' },
    ],
    display: 'swap',
    fallback: ['Segoe UI', 'system-ui', 'sans-serif'],
});
export const appMonoFont = IBM_Plex_Mono({ subsets: ['latin'], weight: ['400', '500'], display: 'swap' });
