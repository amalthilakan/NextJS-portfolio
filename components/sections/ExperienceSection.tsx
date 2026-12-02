'use client';

import { motion } from 'framer-motion';
import { HiOutlineExternalLink, HiOutlineLocationMarker } from 'react-icons/hi';
import SectionHeader from '@/components/SectionHeader';
import CompanyLogo from '@/components/CompanyLogo';
import type { Experience } from '@/lib/portfolio-types';
import experiencesData from '@/data/experiences.json';

const experiences = experiencesData as Experience[];

export default function ExperienceSection() {
    return (
        <section id="experience" className="border-t border-gray-200 py-28 dark:border-white/10">
            <div className="mx-auto max-w-6xl px-6 md:px-12">
                <SectionHeader index="04" label="experience" title="Where I've worked." />

                <ol className="relative">
                    {/* Timeline rail behind the logos */}
                    <span className="absolute bottom-6 left-7 top-6 w-px bg-linear-to-b from-[#7C4DFF] via-gray-200 to-transparent dark:via-white/10" />

                    {experiences.map((exp) => {
                        const current = /present/i.test(exp.duration);
                        const bullets = exp.description.filter((d) => d.trim());
                        return (
                            <motion.li
                                key={exp.id}
                                className="relative grid grid-cols-[56px_1fr] gap-6 pb-12 last:pb-0 md:grid-cols-[56px_200px_1fr] md:gap-10"
                                initial={{ opacity: 0, y: 24 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true, margin: '-60px' }}
                                transition={{ duration: 0.5, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
                            >
                                <div className="relative z-10">
                                    <CompanyLogo name={exp.company} logo={exp.logo} size={56} className="rounded-2xl shadow-md ring-4 ring-[#fafafa] dark:ring-[#09090b]" />
                                </div>

                                <div className="hidden pt-2 md:block">
                                    <p className="font-mono text-sm text-gray-500">{exp.duration}</p>
                                    {current && (
                                        <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Current
                                        </span>
                                    )}
                                </div>

                                <div className="rounded-3xl border border-gray-200 bg-white/90 backdrop-blur-sm p-6 transition-colors hover:border-[#7C4DFF]/40 dark:border-white/10 dark:bg-[#111114]/90 md:p-7">
                                    <p className="mb-2 font-mono text-xs text-gray-500 md:hidden">{exp.duration}</p>
                                    <h3 className="text-xl font-bold text-gray-900 dark:text-white">{exp.role}</h3>
                                    <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
                                        <span className="font-semibold text-[#7C4DFF]">{exp.company}</span>
                                        {exp.location && (
                                            <span className="inline-flex items-center gap-1 text-gray-500">
                                                <HiOutlineLocationMarker /> {exp.location}
                                            </span>
                                        )}
                                        {exp.website && (
                                            <a href={exp.website} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-gray-500 hover:text-[#7C4DFF]">
                                                <HiOutlineExternalLink /> Website
                                            </a>
                                        )}
                                    </div>
                                    {bullets.length > 0 && (
                                        <ul className="mt-5 space-y-2.5">
                                            {bullets.map((item, bi) => (
                                                <li key={bi} className="flex gap-3 text-gray-600 dark:text-gray-400">
                                                    <span className="mt-2.5 h-px w-3 shrink-0 bg-[#7C4DFF]" />
                                                    {item}
                                                </li>
                                            ))}
                                        </ul>
                                    )}
                                </div>
                            </motion.li>
                        );
                    })}
                </ol>
            </div>
        </section>
    );
}
