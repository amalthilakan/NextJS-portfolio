import { createHmac, timingSafeEqual } from 'crypto';
import { cookies } from 'next/headers';

export const ADMIN_COOKIE = 'admin_session';
export const SESSION_TTL_SECONDS = 12 * 60 * 60; // 12 hours

/** The password lives in .env.local (gitignored). No password set = admin stays locked. */
export function getAdminPassword() {
    return process.env.ADMIN_PASSWORD?.trim() || null;
}

function sign(payload: string, password: string) {
    return createHmac('sha256', `portfolio-admin:${password}`).update(payload).digest('base64url');
}

function safeEqual(a: string, b: string) {
    const ab = Buffer.from(a);
    const bb = Buffer.from(b);
    return ab.length === bb.length && timingSafeEqual(ab, bb);
}

export function checkPassword(candidate: string) {
    const password = getAdminPassword();
    if (!password) return false;
    // Compare HMACs so the comparison is constant-time regardless of input length.
    return safeEqual(sign(candidate, 'compare'), sign(password, 'compare'));
}

/** Session token = "<expiry>.<hmac(expiry)>", keyed by the password, so changing the password logs everyone out. */
export function createSessionToken() {
    const password = getAdminPassword();
    if (!password) throw new Error('ADMIN_PASSWORD is not set');
    const expiry = String(Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS);
    return `${expiry}.${sign(expiry, password)}`;
}

export function verifySessionToken(token: string | undefined) {
    const password = getAdminPassword();
    if (!password || !token) return false;
    const [expiry, signature] = token.split('.');
    if (!expiry || !signature) return false;
    if (Number(expiry) < Date.now() / 1000) return false;
    return safeEqual(signature, sign(expiry, password));
}

export async function isAdminAuthenticated() {
    const store = await cookies();
    return verifySessionToken(store.get(ADMIN_COOKIE)?.value);
}
