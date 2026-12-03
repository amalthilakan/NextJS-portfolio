import { promises as fs } from 'fs';
import path from 'path';
import { NextResponse } from 'next/server';
import { guardAdmin, DATA_DIR } from '@/lib/admin-guard';
import { COLLECTIONS, type CollectionName } from '@/lib/portfolio-types';
import { collectImagePaths, removeUnusedImages } from '@/lib/admin-cleanup';

type Ctx = { params: Promise<{ collection: string }> };

function filePath(collection: string) {
    if (!COLLECTIONS.includes(collection as CollectionName)) return null;
    return path.join(DATA_DIR, `${collection}.json`);
}

export async function GET(req: Request, { params }: Ctx) {
    const denied = await guardAdmin(req);
    if (denied) return denied;

    const file = filePath((await params).collection);
    if (!file) return NextResponse.json({ error: 'Unknown collection' }, { status: 400 });

    const raw = await fs.readFile(file, 'utf-8');
    return NextResponse.json(JSON.parse(raw));
}

export async function PUT(req: Request, { params }: Ctx) {
    const denied = await guardAdmin(req);
    if (denied) return denied;

    const file = filePath((await params).collection);
    if (!file) return NextResponse.json({ error: 'Unknown collection' }, { status: 400 });

    let body: unknown;
    try {
        body = await req.json();
    } catch {
        return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
    }
    if (!Array.isArray(body)) {
        return NextResponse.json({ error: 'Expected an array' }, { status: 400 });
    }

    const ids = body.map((item) => (item as { id?: unknown })?.id);
    if (ids.some((id) => typeof id !== 'string' || !id) || new Set(ids).size !== ids.length) {
        return NextResponse.json({ error: 'Every item needs a unique, non-empty id' }, { status: 400 });
    }

    // Remember which images this collection used, so replaced ones can be removed after saving.
    const before = collectImagePaths(JSON.parse(await fs.readFile(file, 'utf-8').catch(() => '[]')));

    await fs.writeFile(file, JSON.stringify(body, null, 2) + '\n', 'utf-8');

    const removed = await removeUnusedImages(before);
    return NextResponse.json({ ok: true, removed });
}
