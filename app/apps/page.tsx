import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import SectionHeader from '@/components/SectionHeader';
import CompanyLogo from '@/components/CompanyLogo';
import Footer from '@/components/Footer';
import { apps, appsEnabled } from '@/components/apps/app-data';

export const metadata: Metadata = {
    title: 'My Apps | Amal Thilakan',
    description: 'Apps built by Amal Thilakan.',
};

/** App list: just icon + name. Each tile opens the app's own page with details and downloads. */
export default function AppsPage() {
    if (!appsEnabled) notFound();

    return (
        <div className="relative w-full">
            <section className="py-28">
                <div className="mx-auto max-w-6xl px-6 md:px-12">
                    <SectionHeader index="06" label="apps" title="My apps." description="Pick an app to see what it does and download it." />

                    {apps.length === 0 ? (
                        <p className="rounded-3xl border border-dashed border-gray-300 p-10 text-center text-gray-500 dark:border-white/10">
                            No apps published yet.
                        </p>
                    ) : (
                        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                            {apps.map((app) => (
                                <li key={app.id}>
                                    <Link
                                        href={`/apps/${app.id}`}
                                        className="group flex flex-col items-center gap-4 rounded-3xl border border-gray-200 bg-white/90 p-7 text-center backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#7C4DFF]/60 hover:shadow-xl hover:shadow-[#7C4DFF]/10 dark:border-white/10 dark:bg-[#111114]/90"
                                    >
                                        <CompanyLogo
                                            name={app.name}
                                            logo={app.icon}
                                            size={84}
                                            className="rounded-[1.4rem] shadow-md transition-transform duration-300 group-hover:scale-105"
                                        />
                                        <span className="font-semibold text-gray-900 transition-colors group-hover:text-[#7C4DFF] dark:text-white">
                                            {app.name}
                                        </span>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </section>
            <Footer />
        </div>
    );
}
