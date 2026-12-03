// Design system color constants
export const colors = {
    primary: '#7C4DFF',
    primaryHover: '#6c42e0',
    primaryLight: 'rgba(124, 77, 255, 0.1)',
    primaryShadow: 'rgba(124, 77, 255, 0.3)',
} as const;

// Tailwind-compatible color classes
export const colorClasses = {
    primaryBg: 'bg-brand',
    primaryHoverBg: 'hover:bg-brand-hover',
    primaryText: 'text-brand',
    primaryBorder: 'border-brand',
    primaryShadow: 'shadow-brand/30',
} as const;
