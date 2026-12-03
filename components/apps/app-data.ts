import { FaAndroid, FaApple, FaGlobe, FaLinux, FaWindows } from 'react-icons/fa';
import type { ElementType } from 'react';
import type { AppEntry, SiteSettings } from '@/lib/portfolio-types';
import appsData from '@/data/apps.json';
import settingsData from '@/data/settings.json';

export const apps = appsData as AppEntry[];
/** Off in admin → Settings: the apps pages don't exist on the site. */
export const appsEnabled = (settingsData as SiteSettings).showApps;

export const findApp = (id: string) => apps.find((a) => a.id === id);

export const PLATFORM_ICONS: Record<string, ElementType> = {
    android: FaAndroid,
    ios: FaApple,
    macos: FaApple,
    windows: FaWindows,
    linux: FaLinux,
    web: FaGlobe,
};

/** Local files (/app-files/x.apk) download directly; anything else is a store/external link. */
export const isLocalFile = (url: string) => url.startsWith('/');
