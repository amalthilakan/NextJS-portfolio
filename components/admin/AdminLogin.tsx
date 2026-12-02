'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { HiLockClosed } from 'react-icons/hi';

export default function AdminLogin({ passwordConfigured }: { passwordConfigured: boolean }) {
    const router = useRouter();
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);

    const submit = async (e: React.FormEvent) => {
        e.preventDefault();
        setBusy(true);
        setError('');
        try {
            const res = await fetch('/api/admin/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ password }),
            });
            const body = await res.json();
            if (!res.ok) throw new Error(body.error || 'Sign-in failed');
            router.refresh();
        } catch (err) {
            setError((err as Error).message);
            setPassword('');
        } finally {
            setBusy(false);
        }
    };

    return (
        <div className="flex min-h-screen items-center justify-center px-6">
            <div className="w-full max-w-sm rounded-3xl border border-gray-200 bg-white/70 p-8 shadow-xl dark:border-white/10 dark:bg-white/[0.03]">
                <span className="mb-6 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#7C4DFF]/10 text-[#7C4DFF]">
                    <HiLockClosed size={22} />
                </span>
                <h1 className="text-2xl font-bold">Admin sign-in</h1>

                {passwordConfigured ? (
                    <form onSubmit={submit} className="mt-6 space-y-4">
                        <label className="block">
                            <span className="mb-2 block font-mono text-xs uppercase tracking-widest text-gray-500">Password</span>
                            <input
                                type="password"
                                autoFocus
                                autoComplete="current-password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 outline-none focus:border-[#7C4DFF] focus:ring-4 focus:ring-[#7C4DFF]/10 dark:border-white/10 dark:bg-white/[0.03]"
                            />
                        </label>
                        {error && <p className="text-sm text-red-500">{error}</p>}
                        <button
                            type="submit"
                            disabled={busy || !password}
                            className="w-full rounded-xl bg-[#7C4DFF] py-3 font-semibold text-white transition-colors hover:bg-[#6c42e0] disabled:opacity-50"
                        >
                            {busy ? 'Checking…' : 'Sign in'}
                        </button>
                    </form>
                ) : (
                    <p className="mt-4 text-sm leading-relaxed text-gray-500">
                        No admin password is set. Add <code className="text-[#7C4DFF]">ADMIN_PASSWORD=your-password</code> to{' '}
                        <code>.env.local</code> in the project root, then reload this page.
                    </p>
                )}
            </div>
        </div>
    );
}
