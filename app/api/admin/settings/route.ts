import { promises as fs } from 'fs';
import path from 'path';
import { NextResponse } from 'next/server';
import { guardAdmin, DATA_DIR } from '@/lib/admin-guard';
import { CURSOR_TYPES, type SiteSettings } from '@/lib/portfolio-types';

const FILE = path.join(DATA_DIR, 'settings.json');

export async function GET(req: Request) {
    const denied = await guardAdmin(req);
    if (denied) return denied;
    return NextResponse.json(JSON.parse(await fs.readFile(FILE, 'utf-8')));
}

export async function PUT(req: Request) {
    const denied = await guardAdmin(req);
    if (denied) return denied;

    const body = (await req.json().catch(() => null)) as Partial<SiteSettings> | null;
    if (!body || !CURSOR_TYPES.includes(body.cursor as SiteSettings['cursor'])) {
        return NextResponse.json({ error: `cursor must be one of: ${CURSOR_TYPES.join(', ')}` }, { status: 400 });
    }
    if (typeof body.showApps !== 'boolean') {
        return NextResponse.json({ error: 'showApps must be true or false' }, { status: 400 });
    }

    const settings: SiteSettings = { cursor: body.cursor!, showApps: body.showApps };
    await fs.writeFile(FILE, JSON.stringify(settings, null, 2) + '\n', 'utf-8');
    return NextResponse.json({ ok: true });
}
