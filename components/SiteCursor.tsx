'use client';

import { SmoothCursor } from '@/components/ui/smooth-cursor';
import { CustomCursor } from '@/components/ui/custom-cursor';
import type { CursorType } from '@/lib/portfolio-types';

/** Renders the cursor chosen in the admin panel (data/settings.json). */
export default function SiteCursor({ type, color = '#7C4DFF' }: { type: CursorType; color?: string }) {
    if (type === 'none') return null;
    if (type === 'dot') {
        // The dot is position: fixed, so it needs no children; `contents` keeps the wrapper out of layout.
        return (
            <CustomCursor
                className="contents"
                color={color}
                interactiveSelector="a, button, [role='button'], label, select, [data-cursor]"
            />
        );
    }
    return <SmoothCursor />;
}
