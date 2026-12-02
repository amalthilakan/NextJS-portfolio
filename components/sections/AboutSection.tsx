'use client';

import { motion } from 'framer-motion';
import { HiOutlineAcademicCap } from 'react-icons/hi';
import SectionHeader from '@/components/SectionHeader';

const education = [
    {
        degree: 'Master of Computer Science (Data Science)',
        institution: 'Cochin University of Science and Technology',
        year: '2022 – 2024',
    },
    {
        degree: 'Bachelor of Computer Applications',
        institution: 'Mahatma Gandhi University',
        year: '2018 – 2021',
    },
    {
        degree: 'Higher Secondary Education',
        institution: 'Kasturba English Medium School',
        year: '2016 – 2018',
    },
];

const traits = ['Full-stack web', 'Android & React Native', 'Machine learning', 'Databases'];

export default function AboutSection() {
    return (
        <section id="about" className="border-t border-gray-200 py-28 dark:border-white/10">
            <div className="mx-auto max-w-6xl px-6 md:px-12">
                <SectionHeader index="01" label="about" title={<>A developer who likes <span className="text-[#7C4DFF]">both ends</span> of the stack.</>} />

                <div className="grid gap-16 lg:grid-cols-[1.2fr_1fr]">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, margin: '-60px' }}
                        transition={{ duration: 0.5 }}
                    >
                        <p className="text-xl leading-relaxed text-gray-700 dark:text-gray-300">
                            I am a Data Science post graduate with expertise in programming, database administration,
                            web design and Android development.
                        </p>
                        <p className="mt-6 leading-relaxed text-gray-600 dark:text-gray-400">
                            I bring strong creative and analytical skills, work well in a team, pay attention to detail and
                            enjoy solving problems. My journey runs from full-stack web development to machine learning
                            algorithms.
                        </p>
                        <ul className="mt-10 flex flex-wrap gap-2">
                            {traits.map((t) => (
                                <li
                                    key={t}
                                    className="rounded-full border border-gray-200 px-4 py-1.5 font-mono text-xs text-gray-600 dark:border-white/10 dark:text-gray-300"
                                >
                                    {t}
                                </li>
                            ))}
                        </ul>
                    </motion.div>

                    <div>
                        <h3 className="mb-6 flex items-center gap-2 font-mono text-xs uppercase tracking-[0.25em] text-gray-500">
                            <HiOutlineAcademicCap className="text-base text-[#7C4DFF]" /> Education
                        </h3>
                        <ol className="relative space-y-8 border-l border-gray-200 pl-8 dark:border-white/10">
                            {education.map((edu, i) => (
                                <motion.li
                                    key={edu.degree}
                                    className="relative"
                                    initial={{ opacity: 0, x: 20 }}
                                    whileInView={{ opacity: 1, x: 0 }}
                                    viewport={{ once: true, margin: '-40px' }}
                                    transition={{ duration: 0.45, delay: i * 0.1 }}
                                >
                                    <span className="absolute -left-[37px] top-1.5 h-3 w-3 rounded-full border-2 border-[#7C4DFF] bg-[#fafafa] dark:bg-[#09090b]" />
                                    <p className="font-mono text-xs text-[#7C4DFF]">{edu.year}</p>
                                    <p className="mt-1 text-lg font-semibold text-gray-900 dark:text-white">{edu.degree}</p>
                                    <p className="text-sm text-gray-500 dark:text-gray-400">{edu.institution}</p>
                                </motion.li>
                            ))}
                        </ol>
                    </div>
                </div>
            </div>
        </section>
    );
}
