import { execFile } from 'child_process';
import { promisify } from 'util';
import { NextResponse } from 'next/server';
import { guardAdmin, PROJECT_ROOT } from '@/lib/admin-guard';

const run = promisify(execFile);

/** Only content managed by the admin panel is ever staged. */
const CONTENT_PATHS = ['data', 'public/logos', 'public/projects', 'public/apps', 'public/app-files'];

async function git(...args: string[]) {
    const { stdout } = await run('git', args, { cwd: PROJECT_ROOT, windowsHide: true });
    return stdout.trim();
}

export async function GET(req: Request) {
    const denied = await guardAdmin(req);
    if (denied) return denied;

    try {
        const [branch, status] = await Promise.all([
            git('rev-parse', '--abbrev-ref', 'HEAD'),
            git('status', '--porcelain', '--', ...CONTENT_PATHS),
        ]);
        return NextResponse.json({ branch, changes: status ? status.split('\n') : [] });
    } catch (e) {
        return NextResponse.json({ error: (e as Error).message }, { status: 500 });
    }
}

export async function POST(req: Request) {
    const denied = await guardAdmin(req);
    if (denied) return denied;

    const { message, push } = (await req.json().catch(() => ({}))) as { message?: string; push?: boolean };
    const commitMessage = (message ?? '').trim() || 'Update portfolio content';

    try {
        await git('add', '--', ...CONTENT_PATHS);
        const staged = await git('diff', '--cached', '--name-only', '--', ...CONTENT_PATHS);
        if (!staged) return NextResponse.json({ error: 'Nothing to commit' }, { status: 400 });

        // Commit only the content paths, even if other files are staged.
        await git('commit', '-m', commitMessage, '--', ...CONTENT_PATHS);
        const commit = await git('rev-parse', '--short', 'HEAD');

        let pushed = false;
        if (push) {
            await git('push');
            pushed = true;
        }
        return NextResponse.json({ ok: true, commit, pushed, files: staged.split('\n') });
    } catch (e) {
        const err = e as Error & { stderr?: string };
        return NextResponse.json({ error: err.stderr?.trim() || err.message }, { status: 500 });
    }
}
