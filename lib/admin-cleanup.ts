import { promises as fs } from 'fs';
import path from 'path';
import { DATA_DIR, PROJECT_ROOT, PUBLIC_DIR } from '@/lib/admin-guard';

/**
 * Removes images that are no longer used after the admin saves content.
 *
 * Two cases are handled:
 *  1. Upload folders (public/projects, public/logos): any file there that no data file
 *     references is deleted. This catches replaced images and uploads that were never saved.
 *  2. Older images that live directly in public/ (from before the upload folders existed):
 *     deleted only when the saved data stopped pointing at them AND nothing else uses them,
 *     neither another data file nor any source file. Files like profile.jpg are never touched.
 */

const IMAGE_EXT = /\.(png|jpe?g|webp|svg|gif|avif)$/i;
const UPLOAD_FOLDERS = ['projects', 'logos'] as const;
const SOURCE_DIRS = ['app', 'components', 'lib'];

/** Every local image path ("/x.png", "/projects/y.webp") mentioned anywhere in a JSON value. */
function collectImagePaths(value: unknown, out = new Set<string>()) {
    if (typeof value === 'string') {
        if (value.startsWith('/') && IMAGE_EXT.test(value.split('?')[0])) out.add(value.split('?')[0]);
    } else if (Array.isArray(value)) {
        value.forEach((v) => collectImagePaths(v, out));
    } else if (value && typeof value === 'object') {
        Object.values(value).forEach((v) => collectImagePaths(v, out));
    }
    return out;
}

async function referencedByData() {
    const refs = new Set<string>();
    for (const file of await fs.readdir(DATA_DIR)) {
        if (!file.endsWith('.json')) continue;
        const json = JSON.parse(await fs.readFile(path.join(DATA_DIR, file), 'utf-8'));
        collectImagePaths(json, refs);
    }
    return refs;
}

async function* sourceFiles(dir: string): AsyncGenerator<string> {
    for (const entry of await fs.readdir(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) yield* sourceFiles(full);
        else if (/\.(tsx?|jsx?|css|json)$/.test(entry.name)) yield full;
    }
}

async function mentionedInSource(fileName: string) {
    for (const dir of SOURCE_DIRS) {
        try {
            for await (const file of sourceFiles(path.join(PROJECT_ROOT, dir))) {
                if ((await fs.readFile(file, 'utf-8')).includes(fileName)) return true;
            }
        } catch {
            // Folder missing: nothing to search.
        }
    }
    return false;
}

/** Resolve a "/..." public path to a file inside public/, refusing anything that escapes it. */
function publicFile(publicPath: string) {
    const full = path.resolve(PUBLIC_DIR, '.' + publicPath);
    return full.startsWith(PUBLIC_DIR + path.sep) ? full : null;
}

/**
 * @param before image paths the saved collection referenced before this save
 * @returns public paths of the files that were deleted
 */
export async function removeUnusedImages(before: Set<string>) {
    const refs = await referencedByData();
    const deleted: string[] = [];

    // 1. Sweep the upload folders.
    for (const folder of UPLOAD_FOLDERS) {
        let files: string[] = [];
        try {
            files = await fs.readdir(path.join(PUBLIC_DIR, folder));
        } catch {
            continue;
        }
        for (const name of files) {
            if (name.startsWith('.') || !IMAGE_EXT.test(name)) continue; // keeps .gitkeep
            const publicPath = `/${folder}/${name}`;
            if (refs.has(publicPath)) continue;
            await fs.rm(path.join(PUBLIC_DIR, folder, name), { force: true });
            deleted.push(publicPath);
        }
    }

    // 2. Replaced images that live directly in public/.
    for (const publicPath of before) {
        if (refs.has(publicPath)) continue;
        if (UPLOAD_FOLDERS.some((f) => publicPath.startsWith(`/${f}/`))) continue; // handled above
        if (publicPath.split('/').length !== 2) continue; // only top-level public files
        const full = publicFile(publicPath);
        if (!full) continue;
        const name = path.basename(full);
        if (await mentionedInSource(name)) continue;
        try {
            await fs.rm(full);
            deleted.push(publicPath);
        } catch {
            // Already gone.
        }
    }

    return deleted;
}

export { collectImagePaths };
