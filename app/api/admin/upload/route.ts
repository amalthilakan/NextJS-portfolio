import { promises as fs } from 'fs';
import path from 'path';
import { NextResponse } from 'next/server';
import { guardAdmin, PUBLIC_DIR } from '@/lib/admin-guard';

const IMAGE_EXT = ['.png', '.jpg', '.jpeg', '.webp', '.svg', '.gif', '.avif'];
const MB = 1024 * 1024;

/** Upload folders under public/: which file types each accepts and how big they may be. */
const FOLDERS: Record<string, { extensions: string[]; maxBytes: number }> = {
    logos: { extensions: IMAGE_EXT, maxBytes: 5 * MB },
    projects: { extensions: IMAGE_EXT, maxBytes: 5 * MB },
    apps: { extensions: IMAGE_EXT, maxBytes: 5 * MB }, // app icons
    // App installers. GitHub rejects files over 100 MB, so stay below that.
    'app-files': { extensions: ['.apk', '.aab', '.ipa', '.zip', '.exe', '.msi', '.dmg', '.appimage', '.deb'], maxBytes: 95 * MB },
};

export async function POST(req: Request) {
    const denied = await guardAdmin(req);
    if (denied) return denied;

    const form = await req.formData();
    const file = form.get('file');
    const folder = String(form.get('folder') ?? '');
    const name = String(form.get('name') ?? '');

    if (!(file instanceof File)) return NextResponse.json({ error: 'No file' }, { status: 400 });
    const rules = FOLDERS[folder];
    if (!rules) return NextResponse.json({ error: 'Invalid folder' }, { status: 400 });
    if (file.size > rules.maxBytes) {
        return NextResponse.json({ error: `File larger than ${rules.maxBytes / MB} MB` }, { status: 400 });
    }

    const ext = path.extname(file.name).toLowerCase();
    if (!rules.extensions.includes(ext)) return NextResponse.json({ error: `Unsupported file type ${ext}` }, { status: 400 });

    const base =
        (name || path.basename(file.name, ext))
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-+|-+$/g, '') || 'image';
    // A unique suffix per upload: the new image never collides with the old one (so browsers and
    // the image optimizer can't show a cached copy), and the old file is removed on save.
    const fileName = `${base}-${Date.now().toString(36)}${ext}`;

    await fs.mkdir(path.join(PUBLIC_DIR, folder), { recursive: true });
    await fs.writeFile(path.join(PUBLIC_DIR, folder, fileName), Buffer.from(await file.arrayBuffer()));

    return NextResponse.json({ path: `/${folder}/${fileName}` });
}
