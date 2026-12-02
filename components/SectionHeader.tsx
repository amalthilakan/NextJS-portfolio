'use client';

import { motion } from 'framer-motion';

interface SectionHeaderProps {
    index: string;
    label: string;
    title: React.ReactNode;
    description?: string;
}

/** Numbered editorial header shared by every section: "01 / about" + large title. */
export default function SectionHeader({ index, label, title, description }: SectionHeaderProps) {
    return (
        <motion.header
            className="mb-14 max-w-3xl"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        >
            <p className="mb-4 flex items-center gap-3 font-mono text-xs uppercase tracking-[0.25em] text-[#7C4DFF]">
                <span>{index}</span>
                <span className="h-px w-10 bg-[#7C4DFF]/40" />
                <span className="text-gray-500">{label}</span>
            </p>
            <h2 className="text-4xl font-bold tracking-tight text-gray-900 dark:text-white md:text-5xl">{title}</h2>
            {description && <p className="mt-5 text-lg leading-relaxed text-gray-600 dark:text-gray-400">{description}</p>}
        </motion.header>
    );
}
