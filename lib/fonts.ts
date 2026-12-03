import { Bricolage_Grotesque, IBM_Plex_Mono, Roboto_Slab } from 'next/font/google';

/** Heavy slab serif used for the sidebar navigation. */
export const navFont = Roboto_Slab({ subsets: ['latin'], weight: ['800'], display: 'swap' });

/** App product pages (styled after the PhoneMic site): display headings + monospace details. */
export const appDisplayFont = Bricolage_Grotesque({ subsets: ['latin'], weight: ['600', '800'], display: 'swap' });
export const appMonoFont = IBM_Plex_Mono({ subsets: ['latin'], weight: ['400', '500'], display: 'swap' });
