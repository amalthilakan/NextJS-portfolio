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

export type CollectionName = 'experiences' | 'projects' | 'skills';
export const COLLECTIONS: CollectionName[] = ['experiences', 'projects', 'skills'];

/** 'none' = the normal system cursor, no animation. */
export const CURSOR_TYPES = ['smooth', 'dot', 'none'] as const;
export type CursorType = (typeof CURSOR_TYPES)[number];

/** Site-wide settings stored in data/settings.json (an object, not a list). */
export interface SiteSettings {
    cursor: CursorType;
}
