'use client';

import { motion } from 'framer-motion';
import SectionHeader from '@/components/SectionHeader';
import { SKILL_ICONS } from '@/lib/skill-icons';
import type { SkillGroup } from '@/lib/portfolio-types';
import skillsData from '@/data/skills.json';

const groups = skillsData as SkillGroup[];

export default function SkillsSection() {
    return (
        <section id="skills" className="border-t border-gray-200 py-28 dark:border-white/10">
            <div className="mx-auto max-w-6xl px-6 md:px-12">
                <SectionHeader
                    index="02"
                    label="skills"
                    title="The toolkit."
                    description="Technologies and tools I use to build scalable, maintainable and user-focused applications."
                />

                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {groups.map((group, gi) => (
                        <motion.div
                            key={group.id}
                            className="group/card relative overflow-hidden rounded-3xl border border-gray-200 bg-white/90 backdrop-blur-sm p-7 transition-colors hover:border-[#7C4DFF]/40 dark:border-white/10 dark:bg-[#111114]/90"
                            initial={{ opacity: 0 }}
                            whileInView={{ opacity: 1 }}
                            viewport={{ once: true, margin: '-40px' }}
                            transition={{ duration: 0.5, delay: gi * 0.06 }}
                        >
                            <div className="mb-6 flex items-baseline justify-between">
                                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{group.category}</h3>
                                <span className="font-mono text-xs text-gray-400">{String(group.skills.length).padStart(2, '0')}</span>
                            </div>
                            <ul className="flex flex-wrap gap-2">
                                {group.skills.filter((s) => s.name.trim()).map((skill) => {
                                    const Icon = SKILL_ICONS[skill.icon];
                                    return (
                                        <li
                                            key={skill.name}
                                            className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm text-gray-700 transition-all hover:-translate-y-0.5 hover:border-[#7C4DFF]/60 hover:text-[#7C4DFF] dark:border-white/10 dark:bg-white/[0.04] dark:text-gray-300"
                                        >
                                            <span className="text-base text-[#7C4DFF]">{Icon ? <Icon /> : '</>'}</span>
                                            {skill.name}
                                        </li>
                                    );
                                })}
                            </ul>
                            <span className="pointer-events-none absolute inset-x-0 bottom-0 h-px scale-x-0 bg-[#7C4DFF] transition-transform duration-500 group-hover/card:scale-x-100" />
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
}
