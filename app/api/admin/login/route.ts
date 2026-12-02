import { NextResponse } from 'next/server';
import { guardAdmin } from '@/lib/admin-guard';
import { ADMIN_COOKIE, SESSION_TTL_SECONDS, checkPassword, createSessionToken, getAdminPassword } from '@/lib/admin-auth';

// Simple brute-force brake: after 5 failures, lock for 5 minutes.
let failures = 0;
let lockedUntil = 0;

export async function POST(req: Request) {
    const denied = await guardAdmin(req, { requireAuth: false });
    if (denied) return denied;

    if (!getAdminPassword()) {
        return NextResponse.json({ error: 'ADMIN_PASSWORD is not set in .env.local' }, { status: 503 });
    }
    if (Date.now() < lockedUntil) {
        return NextResponse.json({ error: 'Too many attempts. Try again in a few minutes.' }, { status: 429 });
    }

    const { password } = (await req.json().catch(() => ({}))) as { password?: string };
    if (typeof password !== 'string' || !checkPassword(password)) {
        failures += 1;
        if (failures >= 5) {
            lockedUntil = Date.now() + 5 * 60 * 1000;
            failures = 0;
        }
        await new Promise((r) => setTimeout(r, 600));
        return NextResponse.json({ error: 'Wrong password' }, { status: 401 });
    }

    failures = 0;
    const res = NextResponse.json({ ok: true });
    res.cookies.set(ADMIN_COOKIE, createSessionToken(), {
        httpOnly: true,
        sameSite: 'strict',
        path: '/',
        maxAge: SESSION_TTL_SECONDS,
    });
    return res;
}

export async function DELETE(req: Request) {
    const denied = await guardAdmin(req, { requireAuth: false });
    if (denied) return denied;

    const res = NextResponse.json({ ok: true });
    res.cookies.delete(ADMIN_COOKIE);
    return res;
}
