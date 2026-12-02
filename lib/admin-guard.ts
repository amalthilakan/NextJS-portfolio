import path from 'path';
import { NextResponse } from 'next/server';
import { isAdminAuthenticated } from '@/lib/admin-auth';

/**
 * The admin panel is a local-only tool, protected twice:
 *  1. It exists only under `next dev` and only for requests from this machine.
 *     On the live site (production build) every admin route and /admin return 404.
 *  2. Even locally, every request needs a valid login session (ADMIN_PASSWORD in .env.local).
 */
export function isAdminEnabled() {
    return process.env.NODE_ENV === 'development';
}

export const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]', '::1']);

export function isLocalHost(hostHeader: string | null) {
    return LOCAL_HOSTS.has((hostHeader ?? '').replace(/:\d+$/, ''));
}

/** Returns an error response when the request must be rejected, otherwise null. */
export async function guardAdmin(req: Request, { requireAuth = true } = {}) {
    if (!isAdminEnabled() || !isLocalHost(req.headers.get('host'))) {
        return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }
    if (requireAuth && !(await isAdminAuthenticated())) {
        return NextResponse.json({ error: 'Not signed in' }, { status: 401 });
    }
    return null;
}

export const PROJECT_ROOT = process.cwd();
export const DATA_DIR = path.join(PROJECT_ROOT, 'data');
export const PUBLIC_DIR = path.join(PROJECT_ROOT, 'public');
