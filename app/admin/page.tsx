import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { notFound } from 'next/navigation';
import AdminPanel from '@/components/admin/AdminPanel';
import AdminLogin from '@/components/admin/AdminLogin';
import { isAdminEnabled, isLocalHost } from '@/lib/admin-guard';
import { getAdminPassword, isAdminAuthenticated } from '@/lib/admin-auth';

export const metadata: Metadata = {
    title: 'Admin | Portfolio',
    robots: { index: false, follow: false },
};

export const dynamic = 'force-dynamic';

export default async function AdminPage() {
    // Never available on the live site: 404 unless running `npm run dev` on this machine.
    if (!isAdminEnabled() || !isLocalHost((await headers()).get('host'))) {
        notFound();
    }

    if (!(await isAdminAuthenticated())) {
        return <AdminLogin passwordConfigured={!!getAdminPassword()} />;
    }

    return <AdminPanel />;
}
