'use client';

import dynamic from 'next/dynamic';
import { motion } from 'framer-motion';
import { HiArrowRight } from 'react-icons/hi';
import { useLenis } from 'lenis/react';
import { useEffect, useState } from 'react';
import { EncryptedText } from '@/components/ui/encrypted-text';
import ResumeButton from '@/components/ResumeButton';
import Footer from '@/components/Footer';
import AboutSection from '@/components/sections/AboutSection';
import ExperienceSection from '@/components/sections/ExperienceSection';
import ProjectsSection from '@/components/sections/ProjectsSection';
import SkillsSection from '@/components/sections/SkillsSection';
import ContactSection from '@/components/sections/ContactSection';
import type { Experience, Project, SkillGroup } from '@/lib/portfolio-types';
import experiencesData from '@/data/experiences.json';

// three.js is heavy: load the 3D lanyard on the client only, after the hero text.
const Lanyard = dynamic(() => import('@/components/Lanyard'), {
    ssr: false,
    loading: () => <div className="h-full w-full animate-pulse rounded-3xl bg-[#7C4DFF]/5" />,
});
import projectsData from '@/data/projects.json';
import skillsData from '@/data/skills.json';

const experiences = experiencesData as Experience[];
const current = experiences.find((e) => /present/i.test(e.duration));

const stats = [
    { value: (projectsData as Project[]).length, label: 'Projects' },
    { value: experiences.length, label: 'Companies' },
    { value: (skillsData as SkillGroup[]).reduce((n, g) => n + g.skills.length, 0), label: 'Technologies' },
];

const rise = (delay: number) => ({
    initial: { opacity: 0, y: 24 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] as const },
});

/** true on desktop (lg and up), where the lanyard covers the whole hero. */
function useIsDesktop() {
    const [desktop, setDesktop] = useState(false);
    useEffect(() => {
        const mq = window.matchMedia('(min-width: 1024px)');
        const update = () => setDesktop(mq.matches);
        update();
        mq.addEventListener('change', update);
        return () => mq.removeEventListener('change', update);
    }, []);
    return desktop;
}

function Hero() {
    const lenis = useLenis();
    const isDesktop = useIsDesktop();

    return (
        <section id="home" className="relative flex min-h-screen flex-col justify-center overflow-hidden lg:flex-row lg:items-center">
            <div className="pointer-events-none absolute -left-40 -top-40 h-[500px] w-[500px] rounded-full bg-[#7C4DFF]/20 blur-[120px]" />

            <div className="relative z-10 mx-auto grid w-full max-w-6xl items-center gap-14 px-6 py-24 md:px-12 lg:grid-cols-[1.3fr_1fr]">
                <div>
                    {current && (
                        <motion.p
                            {...rise(0)}
                            className="mb-8 inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white/70 px-4 py-1.5 text-sm text-gray-600 backdrop-blur dark:border-white/10 dark:bg-white/5 dark:text-gray-300"
                        >
                            <span className="relative flex h-2 w-2">
                                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
                            </span>
                            Currently at <span className="font-semibold text-gray-900 dark:text-white">{current.company}</span>
                        </motion.p>
                    )}

                    <motion.p {...rise(0.05)} className="mb-3 font-mono text-sm uppercase tracking-[0.3em] text-[#7C4DFF]">
                        Hello, I&apos;m
                    </motion.p>
                    <EncryptedText
                        text="AMAL THILAKAN"
                        className="mb-6 block text-5xl font-black leading-[0.95] tracking-tight text-gray-900 dark:text-white md:text-7xl"
                        revealDelayMs={70}
                    />
                    <motion.p {...rise(0.2)} className="max-w-xl text-lg leading-relaxed text-gray-600 dark:text-gray-400 md:text-xl">
                        Software developer building fast, accessible products, from{' '}
                        <span className="text-gray-900 dark:text-white">Python Django backends</span> to{' '}
                        <span className="text-gray-900 dark:text-white">React &amp; native apps</span>.
                    </motion.p>

                    <motion.div {...rise(0.3)} className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-center">
                        <button
                            type="button"
                            onClick={() => lenis?.scrollTo('#contact', { duration: 1.6 })}
                            className="group inline-flex items-center justify-center gap-2 rounded-full bg-[#7C4DFF] px-8 py-3 font-semibold text-white shadow-lg shadow-[#7C4DFF]/30 transition-colors hover:bg-[#6c42e0]"
                        >
                            Hire me <HiArrowRight className="transition-transform group-hover:translate-x-1" />
                        </button>
                        <ResumeButton />
                    </motion.div>

                    {/* <motion.dl {...rise(0.4)} className="mt-14 grid max-w-md grid-cols-3 border-t border-gray-200 pt-6 dark:border-white/10">
                        {stats.map((s) => (
                            <div key={s.label}>
                                <dt className="font-mono text-[11px] uppercase tracking-widest text-gray-500">{s.label}</dt>
                                <dd className="mt-1 text-3xl font-bold text-gray-900 dark:text-white">
                                    {s.value}
                                    <span className="text-[#7C4DFF]">+</span>
                                </dd>
                            </div>
                        ))}
                    </motion.dl> */}
                </div>

            </div>

            {/* 3D lanyard badge: drag, throw or click to flip (front: photo, back: illustration).
                Desktop: the canvas covers the whole hero (behind the text, z-0 vs z-10) so the card
                can swing anywhere without clipping. passThrough lets it be grabbed through the text,
                while links and buttons above it keep working. */}
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.8, delay: 0.2 }}
                className="relative h-[520px] w-full lg:pointer-events-none lg:absolute lg:inset-0 lg:z-0 lg:h-auto"
            >
                <Lanyard
                    frontImage="/profile.jpg"
                    backImage="/amal_animated.png"
                    imageFit="cover"
                    orientation="portrait"
                    finish="glossy"
                    strapColor="#7C4DFF"
                    metal="silver"
                    size={0.6}
                    strapLength={0.5}
                    anchor={isDesktop ? 0.76 : 'center'}
                    passThrough
                />
            </motion.div>
        </section>
    );
}

export default function Home() {
    return (
        <div className="relative w-full">
            <Hero />
            <AboutSection />
            <SkillsSection />
            <ProjectsSection />
            <ExperienceSection />
            <ContactSection />
            <Footer />
        </div>
    );
}
