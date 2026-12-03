import type { Metadata } from 'next';
import type { CSSProperties, ReactNode } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { HiArrowLeft, HiDownload, HiOutlineExternalLink, HiCode } from 'react-icons/hi';
import CompanyLogo from '@/components/CompanyLogo';
import Footer from '@/components/Footer';
import LevelMeter from '@/components/apps/LevelMeter';
import { apps, appsEnabled, findApp, isLocalFile, PLATFORM_ICONS } from '@/components/apps/app-data';
import { appDisplayFont, appMonoFont } from '@/lib/fonts';
import { cn } from '@/lib/utils';
import type { AppDownload } from '@/lib/portfolio-types';

type Props = { params: Promise<{ id: string }> };

export function generateStaticParams() {
    return apps.map((app) => ({ id: app.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const app = findApp((await params).id);
    return app && appsEnabled
        ? { title: `${app.name} | Amal Thilakan`, description: app.tagline || app.description.slice(0, 150) }
        : {};
}

/* ------------------------------------------------------------------ helpers */

/** "Your phone is now your *PC microphone*." → accent-coloured words between stars. */
function Headline({ text }: { text: string }) {
    return (
        <>
            {text.split(/(\*[^*]+\*)/g).map((part, i) =>
                part.startsWith('*') && part.endsWith('*') ? (
                    <em key={i} className="not-italic text-(--app-accent)">
                        {part.slice(1, -1)}
                    </em>
                ) : (
                    part
                )
            )}
        </>
    );
}

function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
    return <p className={cn(appMonoFont.className, 'text-xs font-medium uppercase tracking-[0.12em] text-gray-500 dark:text-gray-400', className)}>{children}</p>;
}

function SectionHead({ eyebrow, title, text }: { eyebrow?: string; title: string; text?: string }) {
    return (
        <div className="mb-7 flex flex-col gap-2.5">
            {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
            <h2 className={cn(appDisplayFont.className, 'text-[clamp(26px,3.4vw,34px)] font-extrabold tracking-tight text-gray-900 dark:text-white')}>{title}</h2>
            {text && <p className="max-w-[60ch] text-gray-600 dark:text-gray-400">{text}</p>}
        </div>
    );
}

const card = 'rounded-[18px] border border-gray-200 bg-white/90 backdrop-blur-sm dark:border-white/10 dark:bg-[#111114]/90';

function DownloadLink({ d, children, className }: { d: AppDownload; children: ReactNode; className: string }) {
    return isLocalFile(d.url) ? (
        <a href={d.url} download className={className}>
            {children}
        </a>
    ) : (
        <a href={d.url} target="_blank" rel="noopener noreferrer" className={className}>
            {children}
        </a>
    );
}

/* --------------------------------------------------------------------- page */

/** One app's product page: hero, download cards, setup steps, features + screenshots, help. */
export default async function AppDetailPage({ params }: Props) {
    const app = findApp((await params).id);
    if (!appsEnabled || !app) notFound();

    const platforms = app.platforms.map((p) => p.trim()).filter(Boolean);
    const downloads = app.downloads.filter((d) => d.url);
    const steps = app.steps?.filter((s) => s.title || s.text) ?? [];
    const features = app.features?.filter((f) => f.title || f.text) ?? [];
    const shots = app.screenshots?.filter((s) => s.src) ?? [];
    const faq = app.faq?.filter((q) => q.title) ?? [];
    const stats = app.stats?.filter((s) => s.label || s.value) ?? [];
    const version = app.version.replace(/^v/i, '');
    // Web apps / store links: nothing to download, so the wording changes to "Get it".
    const linksOnly = downloads.length > 0 && downloads.every((d) => !isLocalFile(d.url));

    // Per-app accent, used through var(--app-accent) by every accent class on this page.
    const theme = { '--app-accent': app.accent || '#7C4DFF', '--app-accent-ink': app.accentInk || '#ffffff' } as CSSProperties;

    return (
        <div className="relative w-full" style={theme}>
            <div className="mx-auto flex max-w-[1040px] flex-col gap-[72px] px-6 pb-12 pt-10 md:px-10">
                {/* Top bar: back link + brand, like the product site's header */}
                <header className="flex flex-wrap items-center justify-between gap-4">
                    <div className={cn(appDisplayFont.className, 'flex items-center gap-2.5 text-xl font-extrabold')}>
                        <CompanyLogo name={app.name} logo={app.icon} size={34} className="rounded-[10px] border-0" />
                        {app.name}
                    </div>
                    <nav aria-label="On this page" className="flex items-center gap-5 text-sm text-gray-500">
                        {downloads.length > 0 && <a href="#download" className="hover:text-gray-900 dark:hover:text-white">{linksOnly ? 'Get it' : 'Download'}</a>}
                        {steps.length > 0 && <a href="#setup" className="hover:text-gray-900 dark:hover:text-white">Setup</a>}
                        {faq.length > 0 && <a href="#help" className="hover:text-gray-900 dark:hover:text-white">Help</a>}
                        <Link href="/apps" className="inline-flex items-center gap-1.5 hover:text-(--app-accent)">
                            <HiArrowLeft aria-hidden="true" /> All apps
                        </Link>
                    </nav>
                </header>

                {/* Hero */}
                <section className={cn('grid items-center gap-12', (app.heroMeter || stats.length > 0) && 'lg:grid-cols-[1.1fr_0.9fr]')}>
                    <div>
                        <Eyebrow>{app.eyebrow || platforms.join(' · ') || 'App'}</Eyebrow>
                        <h1 className={cn(appDisplayFont.className, 'mt-3.5 text-[clamp(40px,6.2vw,68px)] font-extrabold leading-[1.02] tracking-tight text-gray-900 dark:text-white')}>
                            <Headline text={app.headline || app.name} />
                        </h1>
                        <p className="mt-4.5 max-w-[52ch] text-lg text-gray-600 dark:text-gray-400">{app.description || app.tagline}</p>
                        <div className="mt-7 flex flex-wrap gap-2.5">
                            {downloads.length > 0 && (
                                <a href="#download" className="inline-flex items-center gap-2 rounded-full border border-(--app-accent) bg-(--app-accent) px-4 py-2 text-sm font-semibold text-(--app-accent-ink)">
                                    {linksOnly ? 'Get started' : 'Download free'}
                                </a>
                            )}
                            {steps.length > 0 && (
                                <a href="#setup" className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-4 py-2 text-sm text-gray-900 dark:border-white/10 dark:bg-[#111114] dark:text-white">
                                    How setup works
                                </a>
                            )}
                        </div>
                    </div>

                    {(app.heroMeter || stats.length > 0) && (
                        <div className={cn(card, 'flex min-w-0 flex-col gap-4.5 p-5.5')} aria-label={`${app.name} at a glance`}>
                            <div className="flex items-center justify-between gap-2">
                                <span className={cn(appMonoFont.className, 'inline-flex items-center gap-2 text-xs font-medium tracking-[0.1em] text-(--app-accent)')}>
                                    <i className="h-2 w-2 rounded-full bg-(--app-accent) shadow-[0_0_0_4px_color-mix(in_oklab,var(--app-accent)_25%,transparent)]" />
                                    LIVE
                                </span>
                                {version && <span className={cn(appMonoFont.className, 'text-xs text-gray-500')}>v{version}</span>}
                            </div>
                            {app.heroMeter && <LevelMeter />}
                            {stats.length > 0 && (
                                <dl className="flex flex-col divide-y divide-gray-200 border-t border-gray-200 dark:divide-white/10 dark:border-white/10">
                                    {stats.map((s) => (
                                        <div key={s.label} className="flex items-baseline justify-between gap-4 py-2.5">
                                            <dt className="text-sm text-gray-500">{s.label}</dt>
                                            <dd className={cn(appMonoFont.className, 'text-right font-medium text-gray-900 dark:text-white')}>{s.value}</dd>
                                        </div>
                                    ))}
                                </dl>
                            )}
                        </div>
                    )}
                </section>

                {/* Downloads */}
                {downloads.length > 0 && (
                    <section id="download" className="scroll-mt-20">
                        <SectionHead
                            eyebrow={version ? `Version ${version}` : undefined}
                            title={linksOnly ? `Get ${app.name}` : downloads.length > 1 ? 'Download' : `Download ${app.name}`}
                            text={!linksOnly && downloads.length > 1 ? `Get ${app.name} for ${platforms.join(' and ') || 'your devices'}. Free, no account, no ads.` : undefined}
                        />
                        <div className="grid gap-5 md:grid-cols-2">
                            {downloads.map((d) => {
                                const Icon = PLATFORM_ICONS[(d.platform || '').toLowerCase()];
                                const specs = [
                                    ['System', d.system],
                                    ['File', d.file],
                                    ['Install', d.install],
                                ].filter(([, v]) => v) as [string, string][];
                                return (
                                    <article key={d.url} className={cn(card, 'flex min-w-0 flex-col gap-4.5 p-6.5')}>
                                        <div className="flex items-center gap-4">
                                            <span className="grid h-13 w-13 flex-none place-items-center rounded-[14px] bg-(--app-accent)/15 text-(--app-accent)">
                                                {Icon ? <Icon className="h-7 w-7" aria-hidden="true" /> : <HiDownload className="h-7 w-7" aria-hidden="true" />}
                                            </span>
                                            <div className="min-w-0">
                                                <h3 className={cn(appDisplayFont.className, 'text-xl font-semibold text-gray-900 dark:text-white')}>{d.title || d.label || app.name}</h3>
                                                {d.subtitle && <p className="text-sm text-gray-500">{d.subtitle}</p>}
                                            </div>
                                        </div>
                                        {specs.length > 0 && (
                                            <dl className="grid grid-cols-[auto_1fr] gap-x-4.5 gap-y-2 text-sm">
                                                {specs.map(([k, v]) => (
                                                    <div key={k} className="contents">
                                                        <dt className="text-gray-500">{k}</dt>
                                                        <dd className={cn('min-w-0 text-gray-900 dark:text-gray-200', k === 'File' && appMonoFont.className)}>{v}</dd>
                                                    </div>
                                                ))}
                                            </dl>
                                        )}
                                        <DownloadLink
                                            d={d}
                                            className="mt-auto flex w-full items-center justify-center gap-2.5 rounded-xl bg-(--app-accent) px-4.5 py-3.5 font-semibold text-(--app-accent-ink) transition hover:brightness-110"
                                        >
                                            {isLocalFile(d.url) ? <HiDownload aria-hidden="true" /> : null}
                                            {d.label || 'Download'}
                                            {!isLocalFile(d.url) ? <HiOutlineExternalLink aria-hidden="true" /> : null}
                                        </DownloadLink>
                                        {d.note && <p className="border-t border-dashed border-gray-200 pt-3.5 text-sm text-gray-500 dark:border-white/10">{d.note}</p>}
                                    </article>
                                );
                            })}
                        </div>
                    </section>
                )}

                {/* Setup steps */}
                {steps.length > 0 && (
                    <section id="setup" className="scroll-mt-20">
                        <SectionHead eyebrow="Setup" title={`Set up in ${steps.length} step${steps.length > 1 ? 's' : ''}`} />
                        <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                            {steps.map((s, i) => (
                                <li key={i} className="flex min-w-0 flex-col gap-2 border-t-2 border-(--app-accent) pt-4">
                                    <span className={cn(appDisplayFont.className, 'text-[15px] font-extrabold text-(--app-accent)')}>{i + 1}</span>
                                    <h3 className={cn(appDisplayFont.className, 'text-lg font-semibold text-gray-900 dark:text-white')}>{s.title}</h3>
                                    <p className="text-[14.5px] text-gray-600 dark:text-gray-400">{s.text}</p>
                                </li>
                            ))}
                        </ol>
                    </section>
                )}

                {/* Features + screenshots */}
                {(features.length > 0 || shots.length > 0) && (
                    <section className={cn('grid items-start gap-12', features.length > 0 && shots.length > 0 && 'lg:grid-cols-[1fr_340px]')}>
                        {features.length > 0 && (
                            <div>
                                <SectionHead eyebrow="What you get" title="Features" />
                                <div className="grid gap-x-7 gap-y-6.5 sm:grid-cols-2">
                                    {features.map((f, i) => (
                                        <div key={i} className="flex min-w-0 flex-col gap-1.5">
                                            <h3 className={cn(appDisplayFont.className, 'text-[17px] font-semibold text-gray-900 dark:text-white')}>{f.title}</h3>
                                            <p className="text-[14.5px] text-gray-600 dark:text-gray-400">{f.text}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                        {shots.length > 0 && (
                            <figure className="m-0 flex max-w-[340px] flex-col gap-2.5">
                                {shots.map((s, i) => (
                                    <div key={s.src} className={cn('flex flex-col gap-2.5', i > 0 && 'mt-3.5')}>
                                        {/* Plain img: screenshots come in any shape (tall window, thin widget). */}
                                        <img
                                            src={s.src}
                                            alt={s.caption || `${app.name} screenshot`}
                                            loading="lazy"
                                            className="h-auto w-full rounded-[14px] border border-gray-200 dark:border-white/10"
                                        />
                                        {s.caption && <figcaption className="text-center text-[13px] text-gray-500">{s.caption}</figcaption>}
                                    </div>
                                ))}
                            </figure>
                        )}
                    </section>
                )}

                {/* Help */}
                {faq.length > 0 && (
                    <section id="help" className="flex scroll-mt-20 flex-col gap-2.5">
                        <SectionHead eyebrow="Troubleshooting" title="If something doesn't work" />
                        {faq.map((q, i) => (
                            <details key={i} className={cn(card, 'group rounded-[14px] px-5 py-1')}>
                                <summary className="cursor-pointer py-3.5 font-semibold text-gray-900 marker:text-(--app-accent) dark:text-white">{q.title}</summary>
                                <p className="max-w-[70ch] pb-4 text-[15px] text-gray-600 dark:text-gray-400">{q.text}</p>
                            </details>
                        ))}
                    </section>
                )}

                {/* Page footer */}
                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-gray-200 pt-6 text-[13.5px] text-gray-500 dark:border-white/10">
                    <span>
                        {app.name}
                        {version && ` ${version}`}
                        {platforms.length > 0 && ` · ${platforms.join(', ')}`}
                    </span>
                    {app.sourceUrl && (
                        <DownloadLink d={{ label: '', url: app.sourceUrl }} className="inline-flex items-center gap-1.5 text-(--app-accent) underline underline-offset-4">
                            <HiCode aria-hidden="true" /> Download source code
                        </DownloadLink>
                    )}
                </div>
            </div>
            <Footer />
        </div>
    );
}
