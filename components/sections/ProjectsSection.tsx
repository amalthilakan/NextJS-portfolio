'use client';

import Image from 'next/image';
import { motion } from 'framer-motion';
import { FaGithub } from 'react-icons/fa';
import { HiArrowUpRight } from 'react-icons/hi2';
import SectionHeader from '@/components/SectionHeader';
import { cn } from '@/lib/utils';
import type { Project } from '@/lib/portfolio-types';
import projectsData from '@/data/projects.json';

const projects = projectsData as Project[];

const isLink = (url?: string) => !!url && url !== '#';
/** Only link to a specific repository, not the bare GitHub profile. */
const isRepo = (url?: string) => isLink(url) && !/^https?:\/\/github\.com\/[^/]+\/?$/i.test(url!);

export default function ProjectsSection() {
    return (
        <section id="projects" className="border-t border-gray-200 py-28 dark:border-white/10">
            <div className="mx-auto max-w-6xl px-6 md:px-12">
                <SectionHeader
                    index="03"
                    label="projects"
                    title="Selected work."
                    description="Mobile apps, machine-learning models and web platforms I've designed and built."
                />

                <div className="grid gap-6 md:grid-cols-2">
                    {projects.map((project, i) => {
                        const featured = i === 0;
                        const tags = project.tags.map((t) => t.trim()).filter(Boolean);
                        return (
                            <motion.article
                                key={project.id}
                                className={cn(
                                    'group relative flex flex-col overflow-hidden rounded-3xl border border-gray-200 bg-white/90 backdrop-blur-sm transition-colors hover:border-[#7C4DFF]/50 dark:border-white/10 dark:bg-[#111114]/90',
                                    featured && 'md:col-span-2 md:flex-row'
                                )}
                                initial={{ opacity: 0, y: 30 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true, margin: '-60px' }}
                                transition={{ duration: 0.55, delay: (i % 2) * 0.08, ease: [0.22, 1, 0.36, 1] }}
                            >
                                <div className={cn('relative overflow-hidden bg-gray-100 dark:bg-white/5', featured ? 'aspect-[16/10] md:aspect-auto md:w-3/5' : 'aspect-[16/10]')}>
                                    {project.image && (
                                        <Image
                                            src={project.image}
                                            alt={project.title}
                                            fill
                                            sizes={featured ? '(min-width: 768px) 60vw, 100vw' : '(min-width: 768px) 45vw, 100vw'}
                                            className="object-cover transition-transform duration-700 group-hover:scale-105"
                                        />
                                    )}
                                    <span className="absolute left-4 top-4 rounded-full bg-black/60 px-3 py-1 font-mono text-[11px] text-white backdrop-blur">
                                        {String(i + 1).padStart(2, '0')}
                                    </span>
                                </div>

                                <div className={cn('flex flex-1 flex-col p-7', featured && 'md:justify-center md:p-10')}>
                                    <h3 className={cn('font-bold text-gray-900 dark:text-white', featured ? 'text-3xl' : 'text-2xl')}>{project.title}</h3>
                                    <p className="mt-3 leading-relaxed text-gray-600 dark:text-gray-400">{project.description}</p>
                                    <ul className="mt-5 flex flex-wrap gap-2">
                                        {tags.map((tag) => (
                                            <li key={tag} className="rounded-full bg-[#7C4DFF]/10 px-3 py-1 font-mono text-[11px] text-[#7C4DFF]">
                                                {tag}
                                            </li>
                                        ))}
                                    </ul>

                                    {(isRepo(project.github) || isLink(project.live)) && (
                                        <div className="mt-auto flex gap-5 pt-7 text-sm font-medium">
                                            {isRepo(project.github) && (
                                                <a href={project.github} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-gray-600 hover:text-[#7C4DFF] dark:text-gray-300">
                                                    <FaGithub /> Code
                                                </a>
                                            )}
                                            {isLink(project.live) && (
                                                <a href={project.live} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-gray-600 hover:text-[#7C4DFF] dark:text-gray-300">
                                                    Live <HiArrowUpRight />
                                                </a>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </motion.article>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
