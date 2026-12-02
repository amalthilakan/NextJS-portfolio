'use client';

import Image from 'next/image';
import { motion } from 'framer-motion';
import { HiArrowRight } from 'react-icons/hi';
import { useLenis } from 'lenis/react';
import { useState, useEffect } from 'react';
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

function Hero() {
    const lenis = useLenis();
    const [flipped, setFlipped] = useState(false);

    useEffect(() => {
        const t = setInterval(() => setFlipped((f) => !f), 5000);
        return () => clearInterval(t);
    }, []);

    return (
        <section id="home" className="relative flex min-h-screen items-center overflow-hidden">
            <div className="bg-grid pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_top_left,black_30%,transparent_75%)]" />
            <div className="pointer-events-none absolute -left-40 -top-40 h-[500px] w-[500px] rounded-full bg-[#7C4DFF]/20 blur-[120px]" />

            <div className="relative mx-auto grid w-full max-w-6xl items-center gap-14 px-6 py-24 md:px-12 lg:grid-cols-[1.3fr_1fr]">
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
                        <span className="text-gray-900 dark:text-white">Django backends</span> to{' '}
                        <span className="text-gray-900 dark:text-white">React &amp; native apps</span>.
                    </motion.p>

                    <motion.div {...rise(0.3)} className="mt-10 flex flex-col gap-4 sm:flex-row">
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

                <motion.div
                    initial={{ opacity: 0, scale: 0.94, rotate: -2 }}
                    animate={{ opacity: 1, scale: 1, rotate: 0 }}
                    transition={{ duration: 0.8, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
                    className="relative mx-auto w-full max-w-[360px] [perspective:1200px]"
                >
                    <div className="absolute -inset-3 rounded-[2rem] border border-dashed border-[#7C4DFF]/30" />
                    <button
                        type="button"
                        aria-label="Flip profile picture"
                        onClick={() => setFlipped((f) => !f)}
                        className="relative block aspect-[4/5] w-full transition-transform duration-700 [transform-style:preserve-3d]"
                        style={{ transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)' }}
                    >
                        <span className="absolute inset-0 overflow-hidden rounded-3xl shadow-2xl shadow-[#7C4DFF]/20 [backface-visibility:hidden]">
                            <Image src="/profile.jpg" alt="Amal Thilakan" fill priority sizes="360px" className="object-cover object-[center_top]" />
                        </span>
                        <span className="absolute inset-0 overflow-hidden rounded-3xl bg-gray-100 shadow-2xl [backface-visibility:hidden] [transform:rotateY(180deg)] dark:bg-zinc-800">
                            <Image src="/amal_animated.png" alt="Amal Thilakan illustrated" fill sizes="360px" className="object-cover object-[center_top]" />
                        </span>
                    </button>
                    <span className="absolute -bottom-4 -right-4 rounded-2xl border border-gray-200 bg-white px-4 py-2 font-mono text-xs shadow-lg dark:border-white/10 dark:bg-zinc-900">
                        <span className="text-[#7C4DFF]">●</span> Kerala, India
                    </span>
                </motion.div>
            </div>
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
