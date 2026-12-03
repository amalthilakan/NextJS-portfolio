export interface Experience {
    id: string;
    role: string;
    company: string;
    location: string;
    /** Path under /public (e.g. /logos/acme.png) or an absolute URL. Empty = initials avatar. */
    logo: string;
    website: string;
    duration: string;
    description: string[];
}

export interface Project {
    id: string;
    title: string;
    description: string;
    tags: string[];
    image: string;
    github: string;
    live: string;
    apk?: string;
}

export interface Skill {
    name: string;
    /** Key into SKILL_ICONS (lib/skill-icons.ts). */
    icon: string;
}

export interface SkillGroup {
    id: string;
    category: string;
    skills: Skill[];
}

export interface AppDownload {
    /** Button text, e.g. "Download for Android". */
    label: string;
    /** A file under /public (e.g. /app-files/app.apk) or an external store link. */
    url: string;
    /** Download card details (all optional). Platform picks the card icon: android, windows, ios, web… */
    platform?: string;
    title?: string;
    subtitle?: string;
    system?: string;
    file?: string;
    install?: string;
    /** Small print under the button. */
    note?: string;
}

/** A titled paragraph: setup steps, features, FAQ entries. */
export interface AppText {
    title: string;
    text: string;
}

export interface AppStat {
    label: string;
    value: string;
}

export interface AppScreenshot {
    src: string;
    caption: string;
}

export interface AppEntry {
    id: string;
    name: string;
    tagline: string;
    /** What the app is for (shown as the hero text / purpose). */
    description: string;
    /** App icon: path under /public or a URL. Empty = initials. */
    icon: string;
    /** e.g. ["Android"], ["Android", "Windows"]. */
    platforms: string[];
    version: string;
    downloads: AppDownload[];

    /* ---- Optional product-page extras ---- */
    /** Accent colour for this app's page, e.g. "#3ddc97". Defaults to the site purple. */
    accent?: string;
    /** Text colour on accent buttons (use a dark colour for light accents). */
    accentInk?: string;
    /** Small label above the headline, e.g. "Android → Windows over Wi-Fi". */
    eyebrow?: string;
    /** Big headline. Wrap words in *stars* to colour them with the accent. */
    headline?: string;
    /** Figures shown in the hero card, e.g. { label: "Typical delay", value: "≈ 48 ms" }. */
    stats?: AppStat[];
    /** Show the animated level meter in the hero card. */
    heroMeter?: boolean;
    steps?: AppText[];
    features?: AppText[];
    screenshots?: AppScreenshot[];
    faq?: AppText[];
    /** Link to the source code (file or URL). */
    sourceUrl?: string;
}

export type CollectionName = 'experiences' | 'projects' | 'skills' | 'apps';
export const COLLECTIONS: CollectionName[] = ['experiences', 'projects', 'skills', 'apps'];

/** 'none' = the normal system cursor, no animation. */
export const CURSOR_TYPES = ['smooth', 'dot', 'none'] as const;
export type CursorType = (typeof CURSOR_TYPES)[number];

/** Site-wide settings stored in data/settings.json (an object, not a list). */
export interface SiteSettings {
    cursor: CursorType;
    /** Show the "My Apps" page and its sidebar link on the site. */
    showApps: boolean;
    /** Site-wide brand colour as #rrggbb (buttons, highlights, nav, cursor, background grid). */
    brandColor: string;
}

export const DEFAULT_BRAND_COLOR = '#7C4DFF';
