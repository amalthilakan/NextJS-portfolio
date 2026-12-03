'use client';

import { useEffect, useState } from 'react';
import CursorGrid from '@/components/ui/cursor-grid/CursorGrid';

/** Follows the `dark` class the theme toggle puts on <html>. */
function useIsDark() {
    const [dark, setDark] = useState(true);
    useEffect(() => {
        const root = document.documentElement;
        const update = () => setDark(root.classList.contains('dark'));
        update();
        const observer = new MutationObserver(update);
        observer.observe(root, { attributes: true, attributeFilter: ['class'] });
        return () => observer.disconnect();
    }, []);
    return dark;
}

/**
 * Site-wide interactive grid behind all content. It is fixed to the viewport and
 * ignores pointer events itself; CursorGrid listens on window, so it still reacts
 * while the cursor is over text, cards or the sidebar.
 */
export default function GridBackground({ color = '#7C4DFF' }: { color?: string }) {
    const dark = useIsDark();
    return (
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0">
            <CursorGrid
                lightMode={!dark}
                color={color}
                highlight="area"
                gridStyle="lines"
                // Fluidity: smaller cells + wider, softer reach + a longer, gentler fade-out trail.
                cellSize={44}
                radius={170}
                falloff="smooth"
                holdTime={150}
                fadeDuration={1400}
                pulseSpeed={450}
                // Opacity: dimmer lit cells, fainter resting grid and spotlight.
                maxOpacity={dark ? 0.45 : 0.4}
                fillOpacity={dark ? 0.04 : 0.03}
                gridOpacity={dark ? 0.035 : 0.045}
                spotlight={0.35}
                edgeFade={0.1}
                clickPulse
            />
        </div>
    );
}
