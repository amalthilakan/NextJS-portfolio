'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { useLenis } from 'lenis/react';
import { HiMenuAlt2, HiX } from 'react-icons/hi';
import { IconBrandGithub, IconBrandInstagram, IconBrandLinkedin, IconPalette } from '@tabler/icons-react';
import MenuAnimation from '@/components/animata/list/menu-animation';
import FlowerMenu from '@/components/animata/fabs/flower-menu';
import { AnimatedThemeToggler } from '@/components/ui/animated-theme-toggler';
import { cn } from '@/lib/utils';
import { navFont } from '@/lib/fonts';

export const NAV_SECTIONS = [
    { id: 'home', label: 'Home' },
    { id: 'about', label: 'About' },
    { id: 'skills', label: 'Skills' },
    { id: 'projects', label: 'Projects' },
    { id: 'experience', label: 'Experience' },
    { id: 'contact', label: 'Contact' },
];

const LINKS = [
    { label: 'Color Palette Generator', href: '/tools/color-palette-generator', icon: IconPalette, external: false },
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

export default function Sidebar() {
    const [active, setActive] = useState('home');
    const [open, setOpen] = useState(false);
    const lenis = useLenis();
    const pathname = usePathname();
    const router = useRouter();
    const onHome = pathname === '/';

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

    // Lock page scroll while the mobile drawer is open.
    useEffect(() => {
        if (open) lenis?.stop();
        else lenis?.start();
    }, [open, lenis]);

    const go = (id: string) => {
        setOpen(false);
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

            <nav aria-label="Main navigation" className="mt-14">
                <MenuAnimation
                    className="gap-1"
                    labelClassName={navFont.className}
                    activeId={onHome ? active : undefined}
                    onSelect={go}
                    menuItems={NAV_SECTIONS.map(({ id, label }) => ({ id, label }))}
                />
            </nav>

            <div className="mt-auto flex flex-col items-center gap-2 pt-8">
                <FlowerMenu
                    menuItems={LINKS}
                    backgroundColor="#7C4DFF"
                    iconColor="#ffffff"
                    togglerSize={44}
                    petalGap={18}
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
            {/* Desktop: fixed left rail */}
            <aside className="fixed inset-y-0 left-0 z-40 bg-dots hidden w-72 flex-col border-r border-gray-200 bg-white/80 px-7 py-8 backdrop-blur-xl dark:border-white/10 dark:bg-[#09090b]/90 lg:flex">
                {content}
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
