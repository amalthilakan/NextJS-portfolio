'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { useLenis } from 'lenis/react';
import { HiMenuAlt2, HiX } from 'react-icons/hi';
import { Briefcase, Code2, FolderKanban, House, Mail, PanelLeftClose, PanelLeftOpen, Smartphone, User } from 'lucide-react';
import { IconBrandGithub, IconBrandInstagram, IconBrandLinkedin, IconPalette } from '@tabler/icons-react';
import MenuAnimation from '@/components/animata/list/menu-animation';
import FlowerMenu from '@/components/animata/fabs/flower-menu';
import { AnimatedThemeToggler } from '@/components/ui/animated-theme-toggler';
import { cn } from '@/lib/utils';
import { navFont } from '@/lib/fonts';

export const NAV_SECTIONS = [
    { id: 'home', label: 'Home', icon: House },
    { id: 'about', label: 'About', icon: User },
    { id: 'skills', label: 'Skills', icon: Code2 },
    { id: 'projects', label: 'Projects', icon: FolderKanban },
    { id: 'experience', label: 'Experience', icon: Briefcase },
    { id: 'contact', label: 'Contact', icon: Mail },
];

const LINKS = [
    { label: 'Palette Generator', href: '/tools/color-palette-generator', icon: IconPalette, external: false },
    { label: 'GitHub', href: 'https://github.com/amalthilakan', icon: IconBrandGithub },
    { label: 'LinkedIn', href: 'https://linkedin.com/in/amalthilakan', icon: IconBrandLinkedin },
    { label: 'Instagram', href: 'https://www.instagram.com/joyboy__._?igsh=d2tvMzNiMDFjMXZ3', icon: IconBrandInstagram },
];

function Logo({ onClick }: { onClick: () => void }) {
    return (
        <button type="button" onClick={onClick} className="group flex items-center gap-3 text-left">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#7C4DFF] font-mono text-sm font-bold text-white shadow-lg shadow-[#7C4DFF]/30 transition-transform group-hover:rotate-6">
                AT
            </span>
            <span className="leading-tight">
                <span className="block text-sm font-semibold text-gray-900 dark:text-white">Amal Thilakan</span>
                <span className="block font-mono text-[11px] text-gray-500">software developer</span>
            </span>
        </button>
    );
}

/** Small tooltip shown to the right of rail icons. */
function RailTip({ children }: { children: React.ReactNode }) {
    return (
        <span className="pointer-events-none absolute left-full top-1/2 ml-3 -translate-y-1/2 whitespace-nowrap rounded-md bg-gray-900 px-2 py-1 text-xs font-medium text-white opacity-0 transition-opacity group-hover/rail:opacity-100 group-focus-visible/rail:opacity-100 dark:bg-white dark:text-gray-900">
            {children}
        </span>
    );
}

const railBtn =
    'group/rail relative flex h-10 w-10 items-center justify-center rounded-xl text-gray-500 transition-colors hover:bg-[#7C4DFF]/10 hover:text-[#7C4DFF] dark:text-gray-400';

/** Separate page (not a section on the home page); listed only when enabled in admin → Settings. */
const APPS_ITEM = { id: 'apps', label: 'Apps', icon: Smartphone };

export default function Sidebar({ showApps = false }: { showApps?: boolean }) {
    const [active, setActive] = useState('home');
    const [open, setOpen] = useState(false);
    const [collapsed, setCollapsed] = useState(false);
    const lenis = useLenis();
    const pathname = usePathname();
    const router = useRouter();
    const onHome = pathname === '/';
    // Apps sits just before Contact when it is enabled.
    const navItems = showApps
        ? [...NAV_SECTIONS.filter((s) => s.id !== 'contact'), APPS_ITEM, ...NAV_SECTIONS.filter((s) => s.id === 'contact')]
        : NAV_SECTIONS;

    // Track which section is in view.
    useEffect(() => {
        if (!onHome) return;
        const observer = new IntersectionObserver(
            (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
            { rootMargin: '-45% 0px -50% 0px' }
        );
        NAV_SECTIONS.forEach(({ id }) => {
            const el = document.getElementById(id);
            if (el) observer.observe(el);
        });
        return () => observer.disconnect();
    }, [onHome]);

    // Sync with the state the inline script in layout.tsx restored before paint.
    useEffect(() => {
        setCollapsed(document.documentElement.dataset.sidebar === 'collapsed');
    }, []);

    const toggleCollapsed = () => {
        const next = !collapsed;
        setCollapsed(next);
        if (next) document.documentElement.dataset.sidebar = 'collapsed';
        else delete document.documentElement.dataset.sidebar;
        try {
            localStorage.setItem('sidebar', next ? 'collapsed' : 'open');
        } catch {
            // Storage blocked (e.g. private mode): the toggle still works for this visit.
        }
    };

    // Lock page scroll while the mobile drawer is open.
    useEffect(() => {
        if (open) lenis?.stop();
        else lenis?.start();
    }, [open, lenis]);

    const currentId = pathname.startsWith('/apps') ? APPS_ITEM.id : onHome ? active : undefined;

    const go = (id: string) => {
        setOpen(false);
        if (id === APPS_ITEM.id) {
            router.push('/apps');
            return;
        }
        if (!onHome) {
            router.push(id === 'home' ? '/' : `/#${id}`);
            return;
        }
        const target = id === 'home' ? 0 : `#${id}`;
        if (lenis) lenis.scrollTo(target, { duration: 1.6, easing: (t: number) => 1 - Math.pow(1 - t, 4) });
        else if (id === 'home') window.scrollTo({ top: 0, behavior: 'smooth' });
        else document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    };

    const content = (
        <>
            <Logo onClick={() => go('home')} />

            <nav aria-label="Main navigation" className="mt-12">
                <MenuAnimation
                    className="gap-1"
                    labelClassName={navFont.className}
                    activeId={currentId}
                    onSelect={go}
                    menuItems={navItems.map(({ id, label }) => ({ id, label }))}
                />
            </nav>

            <div className="mt-auto flex flex-col items-center gap-2 pt-8">
                <FlowerMenu
                    menuItems={LINKS}
                    backgroundColor="#7C4DFF"
                    iconColor="#ffffff"
                    togglerSize={44}
                    petalGap={14}
                    triggerLabel="Open links"
                    menuLabel="Links"
                />
                <p className="font-mono text-[11px] text-gray-400">links &amp; tools</p>
                <div className="mt-4 flex w-full items-center justify-between border-t border-gray-200 pt-4 dark:border-white/10">
                    <span className="font-mono text-[11px] text-gray-400">© {new Date().getFullYear()}</span>
                    <AnimatedThemeToggler
                        className="rounded-full p-2 text-gray-600 transition-colors hover:bg-gray-100 dark:text-yellow-400 dark:hover:bg-white/10"
                        aria-label="Toggle theme"
                    />
                </div>
            </div>
        </>
    );

    return (
        <>
            {/* Desktop: fixed sidebar, retractable to an icon rail. Width comes from --sidebar-w (globals.css). */}
            <aside className="bg-dots fixed inset-y-0 left-0 z-40 hidden w-(--sidebar-w) flex-col border-r border-gray-200 bg-white/80 backdrop-blur-xl transition-[width] duration-300 ease-out dark:border-white/10 dark:bg-[#09090b]/90 lg:flex">
                <button
                    type="button"
                    onClick={toggleCollapsed}
                    aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                    aria-expanded={!collapsed}
                    title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                    className="absolute -right-3.5 top-9 z-10 flex h-7 w-7 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-500 shadow-sm transition-colors hover:border-[#7C4DFF] hover:text-[#7C4DFF] dark:border-white/10 dark:bg-[#141418] dark:text-gray-400"
                >
                    {collapsed ? <PanelLeftOpen size={14} /> : <PanelLeftClose size={14} />}
                </button>

                {/* Expanded */}
                <div className="sidebar-full flex h-full w-60 flex-col px-6 py-8">{content}</div>

                {/* Collapsed: icon rail */}
                <div className="sidebar-rail flex h-full w-18 flex-col items-center py-8">
                    <button
                        type="button"
                        onClick={() => go('home')}
                        aria-label="Go to top"
                        className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#7C4DFF] font-mono text-sm font-bold text-white shadow-lg shadow-[#7C4DFF]/30"
                    >
                        AT
                    </button>
                    <nav aria-label="Main navigation" className="mt-12 flex flex-col items-center gap-2">
                        {navItems.map(({ id, label, icon: Icon }) => {
                            const isActive = currentId === id;
                            return (
                                <button
                                    key={id}
                                    type="button"
                                    onClick={() => go(id)}
                                    aria-label={label}
                                    aria-current={isActive ? 'true' : undefined}
                                    className={cn(railBtn, isActive && 'bg-[#7C4DFF]/10 text-[#7C4DFF] dark:text-[#7C4DFF]')}
                                >
                                    <Icon size={19} aria-hidden="true" />
                                    <RailTip>{label}</RailTip>
                                </button>
                            );
                        })}
                    </nav>
                    <div className="mt-auto flex flex-col items-center gap-2">
                        {LINKS.map(({ label, href, icon: Icon, external }) => (
                            <a
                                key={href}
                                href={href}
                                aria-label={label}
                                {...(external === false ? {} : { target: '_blank', rel: 'noopener noreferrer' })}
                                className={railBtn}
                            >
                                <Icon size={18} aria-hidden="true" />
                                <RailTip>{label}</RailTip>
                            </a>
                        ))}
                        <div className="mt-2 border-t border-gray-200 pt-3 dark:border-white/10">
                            <AnimatedThemeToggler
                                className="rounded-full p-2 text-gray-600 transition-colors hover:bg-gray-100 dark:text-yellow-400 dark:hover:bg-white/10"
                                aria-label="Toggle theme"
                            />
                        </div>
                    </div>
                </div>
            </aside>

            {/* Mobile: top bar + drawer */}
            <div className="fixed inset-x-0 top-0 z-40 flex items-center justify-between border-b border-gray-200 bg-white/80 px-4 py-3 backdrop-blur-lg dark:border-white/10 dark:bg-black/70 lg:hidden">
                <button
                    type="button"
                    onClick={() => setOpen(true)}
                    className="rounded-lg p-2 hover:bg-gray-100 dark:hover:bg-white/10"
                    aria-label="Open menu"
                    aria-expanded={open}
                >
                    <HiMenuAlt2 size={22} />
                </button>
                <Link href="/" className="font-mono text-sm font-bold">
                    AT<span className="text-[#7C4DFF]">.</span>
                </Link>
                <AnimatedThemeToggler
                    className="rounded-full p-2 text-gray-600 dark:text-yellow-400"
                    aria-label="Toggle theme"
                />
            </div>

            <AnimatePresence>
                {open && (
                    <>
                        <motion.div
                            className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm lg:hidden"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setOpen(false)}
                        />
                        <motion.aside
                            className={cn(
                                'bg-dots fixed inset-y-0 left-0 z-50 flex w-80 max-w-[85vw] flex-col bg-white px-7 py-8 dark:bg-[#09090b] lg:hidden'
                            )}
                            initial={{ x: '-100%' }}
                            animate={{ x: 0 }}
                            exit={{ x: '-100%' }}
                            transition={{ type: 'spring', stiffness: 320, damping: 34 }}
                            data-lenis-prevent
                        >
                            <button
                                type="button"
                                onClick={() => setOpen(false)}
                                className="absolute right-4 top-4 rounded-lg p-2 hover:bg-gray-100 dark:hover:bg-white/10"
                                aria-label="Close menu"
                            >
                                <HiX size={20} />
                            </button>
                            {content}
                        </motion.aside>
                    </>
                )}
            </AnimatePresence>
        </>
    );
}
