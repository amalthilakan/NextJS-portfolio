import Image from 'next/image';
import { cn } from '@/lib/utils';

interface CompanyLogoProps {
    name: string;
    logo?: string;
    size?: number;
    className?: string;
}

function initials(name: string) {
    return name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((w) => w[0]?.toUpperCase())
        .join('');
}

/** Company logo with an initials fallback when no logo has been uploaded. */
export default function CompanyLogo({ name, logo, size = 40, className }: CompanyLogoProps) {
    return (
        <span
            className={cn(
                'relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-white/10 dark:bg-white/5',
                className
            )}
            style={{ width: size, height: size }}
        >
            {logo ? (
                <Image src={logo} alt={`${name} logo`} fill sizes={`${size}px`} unoptimized className="object-contain p-1" />
            ) : (
                <span
                    className="flex h-full w-full items-center justify-center bg-linear-to-br from-[#7C4DFF] to-[#4d2bb3] font-bold text-white"
                    style={{ fontSize: size * 0.36 }}
                >
                    {initials(name)}
                </span>
            )}
        </span>
    );
}
