'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';
import toast from 'react-hot-toast';
import { cn } from '@/lib/utils';

const RESUME_URL = '/AmalThilakanResume.pdf';
const RESUME_NAME = 'AmalThilakanResume.pdf';

const PURPLE = 'var(--brand)'; // site brand colour (Admin → Settings)
const SIZE = 48; // the circle the pill folds into (matches the 48px "Hire me" button)
const WIDE = 212; // the idle pill
const RING_R = 21;
const DONE_MS = 1800; // how long the "Saved!" state holds
const PARTICLES = 12;

type Phase = 'idle' | 'downloading' | 'done' | 'error';

/** Streams the PDF so progress is real (bytes received / Content-Length), then saves it. */
async function downloadResume(report: (progress: number) => void) {
    const res = await fetch(RESUME_URL);
    if (!res.ok || !res.body) throw new Error(`Download failed (${res.status})`);

    const total = Number(res.headers.get('content-length')) || 0;
    const reader = res.body.getReader();
    const chunks: Uint8Array[] = [];
    let received = 0;
    for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        chunks.push(value);
        received += value.length;
        // No length (e.g. compressed response): creep towards 90% so the ring still moves.
        report(total ? received / total : Math.min(0.9, received / (received + 200_000)));
    }

    const url = URL.createObjectURL(new Blob(chunks as BlobPart[], { type: 'application/pdf' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = RESUME_NAME;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/* ----------------------------------------------------------------- icons */

function DocIcon() {
    return (
        <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
            <path d="M14 3v5h5" />
            <g className="transition-transform duration-300 ease-out group-hover:translate-y-[2px]">
                <path d="M12 11v6" />
                <path d="M9.5 14.5 12 17l2.5-2.5" />
            </g>
        </svg>
    );
}

/** Arrow that keeps dropping into a tray while the download runs. */
function DroppingArrow({ still }: { still: boolean }) {
    return (
        <svg viewBox="0 0 24 24" className="size-5 overflow-hidden" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M5 19h14" />
            <motion.g
                animate={still ? { y: 0, opacity: 1 } : { y: [-14, 0, 4], opacity: [0, 1, 0] }}
                transition={still ? undefined : { duration: 0.85, ease: 'easeIn', repeat: Infinity, times: [0, 0.65, 1] }}
            >
                <path d="M12 4v10" />
                <path d="m8 10 4 4 4-4" />
            </motion.g>
        </svg>
    );
}

/* ---------------------------------------------------------------- button */

export default function ResumeButton() {
    const reduce = Boolean(useReducedMotion());
    const [phase, setPhase] = useState<Phase>('idle');
    const [percent, setPercent] = useState(0);

    // Uneven chunk reports are smoothed by a spring so the ring sweeps steadily.
    const target = useMotionValue(0);
    const smooth = useSpring(target, { stiffness: 120, damping: 24, restDelta: 0.001 });
    const ring = reduce ? target : smooth;

    const report = (p: number) => {
        const v = Math.min(1, Math.max(0, p));
        target.set(v);
        setPercent(Math.round(v * 100));
    };

    useEffect(() => {
        if (phase !== 'done') return;
        const id = setTimeout(() => {
            setPhase('idle');
            target.jump(0);
            smooth.jump(0);
            setPercent(0);
        }, DONE_MS);
        return () => clearTimeout(id);
    }, [phase, target, smooth]);

    const start = async () => {
        if (phase !== 'idle') return;
        target.jump(0);
        smooth.jump(0);
        setPercent(0);
        setPhase('downloading');
        try {
            // Let the pill finish folding into the circle before the ring starts.
            await Promise.all([downloadResume(report), wait(reduce ? 0 : 650)]);
            report(1);
            await wait(reduce ? 0 : 350); // let the ring close
            setPhase('done');
        } catch (err) {
            setPhase('error');
            toast.error((err as Error).message || 'Download failed');
            await wait(900);
            setPhase('idle');
        }
    };

    const folded = phase !== 'idle';
    const done = phase === 'done';
    const spring = reduce ? { duration: 0 } : { type: 'spring' as const, stiffness: 380, damping: 30 };

    return (
        <div className="relative inline-flex h-12 shrink-0 items-center" style={{ width: WIDE }}>
            <motion.button
                type="button"
                onClick={start}
                aria-busy={phase === 'downloading' || undefined}
                aria-label={folded ? (done ? 'Resume downloaded' : `Downloading resume, ${percent}%`) : 'Download resume'}
                initial={false}
                animate={{
                    width: folded ? SIZE : WIDE,
                    x: phase === 'error' && !reduce ? [0, -7, 7, -5, 5, -2, 0] : 0,
                }}
                transition={{ width: spring, x: { duration: 0.45 } }}
                whileTap={phase === 'idle' && !reduce ? { scale: 0.96 } : undefined}
                className={cn(
                    'group relative isolate flex h-12 items-center justify-center overflow-hidden rounded-full border font-semibold',
                    'border-gray-300 bg-white/90 text-gray-900 backdrop-blur-sm dark:border-white/15 dark:bg-[#111114]/90 dark:text-white',
                    phase === 'idle' && 'transition-colors hover:border-brand',
                    phase === 'error' && 'border-red-500 dark:border-red-500'
                )}
            >
                {/* Sheen that sweeps across on hover (idle only). */}
                {phase === 'idle' && !reduce && (
                    <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -translate-x-full skew-x-[-20deg] bg-linear-to-r from-transparent via-brand/15 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-[400%]"
                    />
                )}

                {/* Progress ring around the circle. */}
                <AnimatePresence>
                    {phase === 'downloading' && (
                        <motion.svg
                            key="ring"
                            viewBox="0 0 48 48"
                            className="absolute inset-0 -rotate-90"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.2, delay: reduce ? 0 : 0.25 }}
                            aria-hidden="true"
                        >
                            <circle cx="24" cy="24" r={RING_R} fill="none" style={{ stroke: PURPLE }} strokeOpacity={0.18} strokeWidth={3} />
                            <motion.circle cx="24" cy="24" r={RING_R} fill="none" strokeWidth={3} strokeLinecap="round" style={{ pathLength: ring, stroke: PURPLE }} />
                        </motion.svg>
                    )}
                </AnimatePresence>

                {/* Purple flood when done. */}
                <motion.span
                    aria-hidden="true"
                    className="absolute inset-0 rounded-full"
                    style={{ backgroundColor: PURPLE }}
                    initial={false}
                    animate={{ scale: done ? 1 : 0, opacity: done ? 1 : 0 }}
                    transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 420, damping: 26 }}
                />

                <AnimatePresence mode="popLayout" initial={false}>
                    {phase === 'idle' && (
                        <motion.span
                            key="idle"
                            className="relative flex items-center gap-2 whitespace-nowrap px-6"
                            initial={{ opacity: 0, filter: 'blur(4px)', y: 6 }}
                            animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
                            exit={{ opacity: 0, filter: 'blur(4px)', y: -6, transition: { duration: 0.12 } }}
                            transition={{ duration: 0.25, delay: 0.1 }}
                        >
                            <DocIcon /> Download Resume
                        </motion.span>
                    )}
                    {(phase === 'downloading' || phase === 'error') && (
                        <motion.span
                            key="arrow"
                            className={cn('relative', phase === 'error' ? 'text-red-500' : 'text-brand')}
                            initial={{ opacity: 0, scale: 0.6 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.6, transition: { duration: 0.12 } }}
                            transition={{ delay: reduce ? 0 : 0.2 }}
                        >
                            <DroppingArrow still={reduce || phase === 'error'} />
                        </motion.span>
                    )}
                    {done && (
                        <motion.svg
                            key="check"
                            viewBox="0 0 24 24"
                            className="relative size-6 text-white"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth={2.75}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            initial={{ scale: reduce ? 1 : 0.5, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.6, opacity: 0, transition: { duration: 0.15 } }}
                            transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 500, damping: 20, delay: 0.08 }}
                            aria-hidden="true"
                        >
                            <motion.path
                                d="M5 12.5l4.5 4.5L19 7.5"
                                initial={{ pathLength: reduce ? 1 : 0 }}
                                animate={{ pathLength: 1 }}
                                transition={reduce ? { duration: 0 } : { duration: 0.35, ease: 'easeOut', delay: 0.15 }}
                            />
                        </motion.svg>
                    )}
                </AnimatePresence>
            </motion.button>

            {/* Celebration: ripple + particle burst from the circle's centre (outside the clipped button). */}
            <AnimatePresence>
                {done && !reduce && (
                    <span key="burst" aria-hidden="true" className="pointer-events-none absolute" style={{ left: SIZE / 2, top: '50%' }}>
                        <motion.span
                            className="absolute rounded-full border-2"
                            style={{ borderColor: PURPLE, width: SIZE, height: SIZE, left: -SIZE / 2, top: -SIZE / 2 }}
                            initial={{ scale: 1, opacity: 0.7 }}
                            animate={{ scale: 2.1, opacity: 0 }}
                            transition={{ duration: 0.7, ease: 'easeOut' }}
                        />
                        {Array.from({ length: PARTICLES }, (_, i) => {
                            const angle = (i / PARTICLES) * Math.PI * 2;
                            const dist = 38 + (i % 3) * 8;
                            const size = i % 2 ? 5 : 7;
                            return (
                                <motion.span
                                    key={i}
                                    className="absolute rounded-full"
                                    style={{
                                        width: size,
                                        height: size,
                                        left: -size / 2,
                                        top: -size / 2,
                                        backgroundColor: i % 3 === 0 ? 'var(--brand-soft)' : PURPLE,
                                    }}
                                    initial={{ x: 0, y: 0, scale: 0, opacity: 1 }}
                                    animate={{ x: Math.cos(angle) * dist, y: Math.sin(angle) * dist, scale: [0, 1.2, 0], opacity: [1, 1, 0] }}
                                    transition={{ duration: 0.75, ease: [0.2, 0.8, 0.3, 1], delay: 0.05 }}
                                />
                            );
                        })}
                    </span>
                )}
            </AnimatePresence>

            {/* Status text beside the circle. */}
            <AnimatePresence>
                {folded && (
                    <motion.span
                        key="status"
                        className="pointer-events-none absolute whitespace-nowrap text-sm font-medium"
                        style={{ left: SIZE + 14 }}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -10, transition: { duration: 0.12 } }}
                        transition={{ delay: reduce ? 0 : 0.25 }}
                        aria-hidden="true"
                    >
                        {phase === 'downloading' && (
                            <span className="text-gray-600 dark:text-gray-300">
                                Downloading <span className="inline-block w-[4ch] tabular-nums text-brand">{percent}%</span>
                            </span>
                        )}
                        {done && <span className="text-brand">Saved!</span>}
                        {phase === 'error' && <span className="text-red-500">Try again</span>}
                    </motion.span>
                )}
            </AnimatePresence>

            {/* Screen readers. */}
            {phase === 'downloading' && (
                <span role="progressbar" aria-label="Resume download progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent} className="sr-only" />
            )}
            <span aria-live="polite" className="sr-only">
                {done ? 'Resume downloaded' : ''}
            </span>
        </div>
    );
}
