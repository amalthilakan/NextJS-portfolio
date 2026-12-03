'use client';

import { useEffect, useRef } from 'react';

const BARS = 40;

/** Speech-like level meter (from the PhoneMic site). Frozen when reduced motion is on. */
export default function LevelMeter() {
    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const bars = Array.from(ref.current?.children ?? []) as HTMLElement[];
        let t = 0;
        const frame = () => {
            t += 0.09;
            const syllable = Math.max(0, Math.sin(t * 1.7)) * (0.55 + 0.45 * Math.sin(t * 0.37));
            bars.forEach((bar, i) => {
                const shape = Math.exp(-Math.pow((i - 14) / 13, 2));
                const v = Math.min(1, Math.max(0.06, 0.08 + shape * syllable * (0.75 + 0.25 * Math.sin(i * 2.3 + t * 5))));
                bar.style.height = `${(v * 100).toFixed(1)}%`;
                bar.dataset.hot = v > 0.86 ? 'true' : 'false';
            });
        };
        frame();
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        const id = setInterval(frame, 90);
        return () => clearInterval(id);
    }, []);

    return (
        <div ref={ref} aria-hidden="true" className="grid h-22 items-end gap-[3px]" style={{ gridTemplateColumns: `repeat(${BARS}, 1fr)` }}>
            {Array.from({ length: BARS }, (_, i) => (
                <span
                    key={i}
                    className="h-[20%] rounded-[2px] bg-(--app-accent) transition-[height] duration-[90ms] ease-linear data-[hot=true]:bg-[#ffb547] motion-reduce:transition-none"
                />
            ))}
        </div>
    );
}
