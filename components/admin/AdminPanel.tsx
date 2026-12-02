'use client';

import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { HiPlus, HiTrash, HiArrowUp, HiArrowDown, HiSave, HiUpload } from 'react-icons/hi';
import CompanyLogo from '@/components/CompanyLogo';
import { cn } from '@/lib/utils';
import { SKILL_ICONS, SKILL_ICON_KEYS } from '@/lib/skill-icons';
import type { CollectionName, CursorType, Experience, Project, SiteSettings, SkillGroup } from '@/lib/portfolio-types';

/* ------------------------------------------------------------------ helpers */

function slugify(s: string) {
    return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'item';
}

function uniqueId(base: string, taken: string[]) {
    let id = slugify(base);
    let n = 2;
    while (taken.includes(id)) id = `${slugify(base)}-${n++}`;
    return id;
}

function move<T>(list: T[], from: number, to: number) {
    if (to < 0 || to >= list.length) return list;
    const copy = [...list];
    const [item] = copy.splice(from, 1);
    copy.splice(to, 0, item);
    return copy;
}

function useCollection<T extends { id: string }>(name: CollectionName) {
    const [items, setItemsState] = useState<T[]>([]);
    const [loading, setLoading] = useState(true);
    const [dirty, setDirty] = useState(false);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        fetch(`/api/admin/data/${name}`)
            .then((r) => r.json())
            .then((data: T[]) => setItemsState(data))
            .catch(() => toast.error(`Failed to load ${name}`))
            .finally(() => setLoading(false));
    }, [name]);

    const setItems = useCallback((next: T[] | ((prev: T[]) => T[])) => {
        setItemsState(next);
        setDirty(true);
    }, []);

    const save = useCallback(async () => {
        setSaving(true);
        try {
            const res = await fetch(`/api/admin/data/${name}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(items),
            });
            const body = await res.json();
            if (!res.ok) throw new Error(body.error);
            setDirty(false);
            const removed: string[] = body.removed ?? [];
            toast.success(
                removed.length
                    ? `Saved ${name} · removed ${removed.length} old image${removed.length > 1 ? 's' : ''}`
                    : `Saved ${name}`
            );
            window.dispatchEvent(new Event('admin:saved'));
        } catch (e) {
            toast.error((e as Error).message || 'Save failed');
        } finally {
            setSaving(false);
        }
    }, [items, name]);

    return { items, setItems, loading, dirty, saving, save };
}

async function uploadImage(file: File, folder: 'logos' | 'projects', name: string) {
    const form = new FormData();
    form.append('file', file);
    form.append('folder', folder);
    form.append('name', name);
    const res = await fetch('/api/admin/upload', { method: 'POST', body: form });
    const body = await res.json();
    if (!res.ok) throw new Error(body.error);
    return body.path as string;
}

/* --------------------------------------------------------------- primitives */

const inputCls =
    'w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none transition focus:border-[#7C4DFF] focus:ring-2 focus:ring-[#7C4DFF]/20 dark:border-white/10 dark:bg-white/5';

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
    return (
        <label className="block space-y-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">{label}</span>
            {children}
            {hint && <span className="block text-xs text-gray-400">{hint}</span>}
        </label>
    );
}

function Text({ value, onChange, ...rest }: { value: string; onChange: (v: string) => void; placeholder?: string }) {
    return <input className={inputCls} value={value} onChange={(e) => onChange(e.target.value)} {...rest} />;
}

function Area({ value, onChange, rows = 4, placeholder }: { value: string; onChange: (v: string) => void; rows?: number; placeholder?: string }) {
    return <textarea className={inputCls} rows={rows} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />;
}

function Button({ children, variant = 'ghost', className, ...rest }: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'ghost' | 'danger' }) {
    return (
        <button
            type="button"
            className={cn(
                'inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-40',
                variant === 'primary' && 'bg-[#7C4DFF] text-white hover:bg-[#6c42e0]',
                variant === 'ghost' && 'border border-gray-300 hover:border-[#7C4DFF] hover:text-[#7C4DFF] dark:border-white/10',
                variant === 'danger' && 'border border-red-500/30 text-red-500 hover:bg-red-500/10',
                className
            )}
            {...rest}
        >
            {children}
        </button>
    );
}

function ImageField({ label, value, onChange, folder, name, preview }: {
    label: string;
    value: string;
    onChange: (v: string) => void;
    folder: 'logos' | 'projects';
    name: string;
    preview: React.ReactNode;
}) {
    const [busy, setBusy] = useState(false);
    return (
        <Field label={label} hint="Upload a file (saved to /public) or paste a path / URL.">
            <div className="flex items-center gap-3">
                {preview}
                <input className={inputCls} value={value} onChange={(e) => onChange(e.target.value)} placeholder={`/${folder}/example.png`} />
                <span className={cn('relative inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-gray-300 px-3 py-2 text-sm hover:border-[#7C4DFF] hover:text-[#7C4DFF] dark:border-white/10', busy && 'opacity-50')}>
                    <HiUpload /> {busy ? 'Uploading…' : 'Upload'}
                    <input
                        type="file"
                        accept="image/*"
                        className="absolute inset-0 cursor-pointer opacity-0"
                        disabled={busy}
                        onChange={async (e) => {
                            const file = e.target.files?.[0];
                            e.target.value = '';
                            if (!file) return;
                            setBusy(true);
                            try {
                                onChange(await uploadImage(file, folder, name));
                                toast.success('Image uploaded. Save to apply it (the old image is removed then).');
                            } catch (err) {
                                toast.error((err as Error).message);
                            } finally {
                                setBusy(false);
                            }
                        }}
                    />
                </span>
            </div>
        </Field>
    );
}

function SaveBar({ dirty, saving, onSave, onAdd, addLabel }: { dirty: boolean; saving: boolean; onSave: () => void; onAdd: () => void; addLabel: string }) {
    return (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <Button onClick={onAdd}><HiPlus /> {addLabel}</Button>
            <div className="flex items-center gap-3">
                {dirty && <span className="text-xs text-amber-500">Unsaved changes</span>}
                <Button variant="primary" onClick={onSave} disabled={!dirty || saving}>
                    <HiSave /> {saving ? 'Saving…' : 'Save to file'}
                </Button>
            </div>
        </div>
    );
}

/** Master/detail layout: list on the left, editor on the right. */
function ListDetail<T extends { id: string }>({ items, selectedId, onSelect, renderRow, onMove, children }: {
    items: T[];
    selectedId: string;
    onSelect: (id: string) => void;
    renderRow: (item: T) => React.ReactNode;
    onMove: (from: number, to: number) => void;
    children: React.ReactNode;
}) {
    return (
        <div className="grid gap-6 md:grid-cols-[280px_1fr]">
            <ul className="space-y-2">
                {items.map((item, i) => (
                    <li key={item.id} className="flex items-center gap-1">
                        <button
                            type="button"
                            onClick={() => onSelect(item.id)}
                            className={cn(
                                'flex min-w-0 flex-1 items-center gap-3 rounded-xl border px-3 py-2 text-left text-sm transition',
                                item.id === selectedId
                                    ? 'border-[#7C4DFF] bg-[#7C4DFF]/10'
                                    : 'border-gray-200 hover:border-[#7C4DFF]/50 dark:border-white/10'
                            )}
                        >
                            {renderRow(item)}
                        </button>
                        <div className="flex flex-col">
                            <button type="button" aria-label="Move up" className="p-1 text-gray-400 hover:text-[#7C4DFF] disabled:opacity-20" disabled={i === 0} onClick={() => onMove(i, i - 1)}><HiArrowUp /></button>
                            <button type="button" aria-label="Move down" className="p-1 text-gray-400 hover:text-[#7C4DFF] disabled:opacity-20" disabled={i === items.length - 1} onClick={() => onMove(i, i + 1)}><HiArrowDown /></button>
                        </div>
                    </li>
                ))}
                {items.length === 0 && <li className="text-sm text-gray-400">Nothing here yet.</li>}
            </ul>
            <div className="rounded-2xl border border-gray-200 p-6 dark:border-white/10">{children}</div>
        </div>
    );
}

/* ------------------------------------------------------------- experiences */

function ExperiencesEditor() {
    const { items, setItems, loading, dirty, saving, save } = useCollection<Experience>('experiences');
    const [selectedId, setSelectedId] = useState('');
    const selected = items.find((e) => e.id === selectedId) ?? items[0];

    const update = (patch: Partial<Experience>) =>
        setItems((prev) => prev.map((e) => (e.id === selected?.id ? { ...e, ...patch } : e)));

    const add = () => {
        const id = uniqueId('new-company', items.map((e) => e.id));
        setItems((prev) => [
            { id, role: '', company: 'New Company', location: '', logo: '', website: '', duration: '', description: [] },
            ...prev,
        ]);
        setSelectedId(id);
    };

    if (loading) return <p className="text-gray-400">Loading…</p>;

    return (
        <>
            <SaveBar dirty={dirty} saving={saving} onSave={save} onAdd={add} addLabel="Add experience" />
            <ListDetail
                items={items}
                selectedId={selected?.id ?? ''}
                onSelect={setSelectedId}
                onMove={(a, b) => setItems((prev) => move(prev, a, b))}
                renderRow={(e) => (
                    <>
                        <CompanyLogo name={e.company} logo={e.logo} size={32} />
                        <span className="min-w-0">
                            <span className="block truncate font-medium">{e.company || 'Untitled'}</span>
                            <span className="block truncate text-xs text-gray-400">{e.role}</span>
                        </span>
                    </>
                )}
            >
                {selected ? (
                    <div className="space-y-5">
                        <div className="grid gap-5 sm:grid-cols-2">
                            <Field label="Company"><Text value={selected.company} onChange={(company) => update({ company })} /></Field>
                            <Field label="Role"><Text value={selected.role} onChange={(role) => update({ role })} /></Field>
                            <Field label="Duration"><Text value={selected.duration} onChange={(duration) => update({ duration })} placeholder="Apr 2026 – Present" /></Field>
                            <Field label="Location"><Text value={selected.location} onChange={(location) => update({ location })} placeholder="Kochi, Kerala" /></Field>
                        </div>
                        <Field label="Website"><Text value={selected.website} onChange={(website) => update({ website })} placeholder="https://…" /></Field>
                        <ImageField
                            label="Logo"
                            folder="logos"
                            name={selected.company}
                            value={selected.logo}
                            onChange={(logo) => update({ logo })}
                            preview={<CompanyLogo name={selected.company} logo={selected.logo} size={44} />}
                        />
                        <Field label="Highlights" hint="One bullet per line.">
                            <Area
                                rows={6}
                                value={selected.description.join('\n')}
                                onChange={(v) => update({ description: v.split('\n') })}
                            />
                        </Field>
                        <div className="flex justify-end border-t border-gray-200 pt-5 dark:border-white/10">
                            <Button
                                variant="danger"
                                onClick={() => {
                                    if (!confirm(`Delete ${selected.company}?`)) return;
                                    setItems((prev) => prev.filter((e) => e.id !== selected.id));
                                    setSelectedId('');
                                }}
                            >
                                <HiTrash /> Delete
                            </Button>
                        </div>
                    </div>
                ) : (
                    <p className="text-gray-400">Add an experience to get started.</p>
                )}
            </ListDetail>
        </>
    );
}

/* ---------------------------------------------------------------- projects */

function ProjectsEditor() {
    const { items, setItems, loading, dirty, saving, save } = useCollection<Project>('projects');
    const [selectedId, setSelectedId] = useState('');
    const selected = items.find((p) => p.id === selectedId) ?? items[0];

    const update = (patch: Partial<Project>) =>
        setItems((prev) => prev.map((p) => (p.id === selected?.id ? { ...p, ...patch } : p)));

    const add = () => {
        const id = uniqueId('new-project', items.map((p) => p.id));
        setItems((prev) => [{ id, title: 'New Project', description: '', tags: [], image: '', github: '', live: '#' }, ...prev]);
        setSelectedId(id);
    };

    if (loading) return <p className="text-gray-400">Loading…</p>;

    return (
        <>
            <SaveBar dirty={dirty} saving={saving} onSave={save} onAdd={add} addLabel="Add project" />
            <ListDetail
                items={items}
                selectedId={selected?.id ?? ''}
                onSelect={setSelectedId}
                onMove={(a, b) => setItems((prev) => move(prev, a, b))}
                renderRow={(p) => (
                    <>
                        {p.image ? <img src={p.image} alt="" className="h-8 w-12 shrink-0 rounded object-cover" /> : <span className="h-8 w-12 shrink-0 rounded bg-gray-200 dark:bg-white/10" />}
                        <span className="truncate font-medium">{p.title || 'Untitled'}</span>
                    </>
                )}
            >
                {selected ? (
                    <div className="space-y-5">
                        <Field label="Title"><Text value={selected.title} onChange={(title) => update({ title })} /></Field>
                        <Field label="Description"><Area value={selected.description} onChange={(description) => update({ description })} /></Field>
                        <Field label="Tags" hint="Comma separated.">
                            <Text
                                value={selected.tags.join(', ')}
                                onChange={(v) => update({ tags: v.split(',').map((t) => t.trimStart()) })}
                            />
                        </Field>
                        <ImageField
                            label="Image"
                            folder="projects"
                            name={selected.title}
                            value={selected.image}
                            onChange={(image) => update({ image })}
                            preview={selected.image ? <img src={selected.image} alt="" className="h-11 w-16 shrink-0 rounded-lg object-cover" /> : null}
                        />
                        <div className="grid gap-5 sm:grid-cols-3">
                            <Field label="GitHub"><Text value={selected.github} onChange={(github) => update({ github })} /></Field>
                            <Field label="Live URL"><Text value={selected.live} onChange={(live) => update({ live })} /></Field>
                            <Field label="APK (optional)"><Text value={selected.apk ?? ''} onChange={(apk) => update({ apk: apk || undefined })} /></Field>
                        </div>
                        <div className="flex justify-end border-t border-gray-200 pt-5 dark:border-white/10">
                            <Button
                                variant="danger"
                                onClick={() => {
                                    if (!confirm(`Delete ${selected.title}?`)) return;
                                    setItems((prev) => prev.filter((p) => p.id !== selected.id));
                                    setSelectedId('');
                                }}
                            >
                                <HiTrash /> Delete
                            </Button>
                        </div>
                    </div>
                ) : (
                    <p className="text-gray-400">Add a project to get started.</p>
                )}
            </ListDetail>
        </>
    );
}

/* ------------------------------------------------------------------ skills */

function SkillsEditor() {
    const { items, setItems, loading, dirty, saving, save } = useCollection<SkillGroup>('skills');

    const updateGroup = (id: string, patch: Partial<SkillGroup>) =>
        setItems((prev) => prev.map((g) => (g.id === id ? { ...g, ...patch } : g)));

    const add = () =>
        setItems((prev) => [...prev, { id: uniqueId('new-category', prev.map((g) => g.id)), category: 'New Category', skills: [] }]);

    if (loading) return <p className="text-gray-400">Loading…</p>;

    return (
        <>
            <SaveBar dirty={dirty} saving={saving} onSave={save} onAdd={add} addLabel="Add category" />
            <div className="space-y-6">
                {items.map((group, gi) => (
                    <div key={group.id} className="rounded-2xl border border-gray-200 p-5 dark:border-white/10">
                        <div className="mb-4 flex items-center gap-2">
                            <input
                                className={cn(inputCls, 'max-w-sm font-semibold')}
                                value={group.category}
                                onChange={(e) => updateGroup(group.id, { category: e.target.value })}
                            />
                            <Button aria-label="Move up" disabled={gi === 0} onClick={() => setItems((p) => move(p, gi, gi - 1))}><HiArrowUp /></Button>
                            <Button aria-label="Move down" disabled={gi === items.length - 1} onClick={() => setItems((p) => move(p, gi, gi + 1))}><HiArrowDown /></Button>
                            <Button
                                variant="danger"
                                className="ml-auto"
                                onClick={() => confirm(`Delete category ${group.category}?`) && setItems((p) => p.filter((g) => g.id !== group.id))}
                            >
                                <HiTrash /> Category
                            </Button>
                        </div>

                        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                            {group.skills.map((skill, si) => {
                                const Icon = SKILL_ICONS[skill.icon];
                                const setSkill = (patch: Partial<typeof skill>) =>
                                    updateGroup(group.id, { skills: group.skills.map((s, i) => (i === si ? { ...s, ...patch } : s)) });
                                return (
                                    <div key={si} className="flex items-center gap-2 rounded-xl border border-gray-200 p-2 dark:border-white/10">
                                        <span className="flex h-9 w-9 shrink-0 items-center justify-center text-xl text-[#7C4DFF]">
                                            {Icon ? <Icon /> : <span className="text-xs">{'</>'}</span>}
                                        </span>
                                        <input className={cn(inputCls, 'py-1.5')} value={skill.name} placeholder="Name" onChange={(e) => setSkill({ name: e.target.value })} />
                                        <select className={cn(inputCls, 'w-32 py-1.5')} value={skill.icon} onChange={(e) => setSkill({ icon: e.target.value })}>
                                            <option value="">(none)</option>
                                            {SKILL_ICON_KEYS.map((k) => <option key={k} value={k}>{k}</option>)}
                                        </select>
                                        <button
                                            type="button"
                                            aria-label="Remove skill"
                                            className="p-1 text-gray-400 hover:text-red-500"
                                            onClick={() => updateGroup(group.id, { skills: group.skills.filter((_, i) => i !== si) })}
                                        >
                                            <HiTrash />
                                        </button>
                                    </div>
                                );
                            })}
                            <button
                                type="button"
                                onClick={() => updateGroup(group.id, { skills: [...group.skills, { name: '', icon: '' }] })}
                                className="flex items-center justify-center gap-1.5 rounded-xl border border-dashed border-gray-300 p-2 text-sm text-gray-500 hover:border-[#7C4DFF] hover:text-[#7C4DFF] dark:border-white/10"
                            >
                                <HiPlus /> Add skill
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </>
    );
}

/* ---------------------------------------------------------------- settings */

const CURSOR_OPTIONS: { id: CursorType; name: string; description: string; preview: React.ReactNode }[] = [
    {
        id: 'smooth',
        name: 'Smooth arrow',
        description: 'The current cursor: an arrow that follows with spring physics and tilts in the direction you move.',
        preview: (
            <svg viewBox="0 0 24 24" className="h-8 w-8 -rotate-12 drop-shadow" fill="currentColor" aria-hidden="true">
                <path d="M4 3l15 7-6.5 2L10 19z" />
            </svg>
        ),
    },
    {
        id: 'dot',
        name: 'Dot',
        description: 'A purple dot that follows the pointer and grows into a ring over links and buttons.',
        preview: (
            <span className="flex items-center gap-4">
                <span className="h-4 w-4 rounded-full bg-[#7C4DFF]" />
                <span className="h-10 w-10 rounded-full border border-[#7C4DFF] bg-[#7C4DFF]/30" />
            </span>
        ),
    },
    {
        id: 'none',
        name: 'Off',
        description: 'No animated cursor. Visitors see their normal system pointer.',
        preview: (
            <svg viewBox="0 0 24 24" className="h-7 w-7" fill="white" stroke="black" strokeWidth="1.5" aria-hidden="true">
                <path d="M5 3v16l4.5-4.5 3 6.5 2.5-1-3-6.5H18z" />
            </svg>
        ),
    },
];

function SettingsEditor() {
    const [settings, setSettings] = useState<SiteSettings | null>(null);
    const [saved, setSaved] = useState<SiteSettings | null>(null);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        fetch('/api/admin/settings')
            .then((r) => r.json())
            .then((s: SiteSettings) => {
                setSettings(s);
                setSaved(s);
            })
            .catch(() => toast.error('Failed to load settings'));
    }, []);

    const dirty = !!settings && !!saved && settings.cursor !== saved.cursor;

    const save = async () => {
        if (!settings) return;
        setSaving(true);
        try {
            const res = await fetch('/api/admin/settings', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(settings),
            });
            const body = await res.json();
            if (!res.ok) throw new Error(body.error);
            setSaved(settings);
            toast.success('Settings saved');
            window.dispatchEvent(new Event('admin:saved'));
        } catch (e) {
            toast.error((e as Error).message || 'Save failed');
        } finally {
            setSaving(false);
        }
    };

    if (!settings) return <p className="text-gray-400">Loading…</p>;

    return (
        <div className="max-w-3xl space-y-6">
            <div className="flex items-center justify-between gap-3">
                <h2 className="font-mono text-xs uppercase tracking-[0.25em] text-gray-500">Cursor</h2>
                <div className="flex items-center gap-3">
                    {dirty && <span className="text-xs text-amber-500">Unsaved changes</span>}
                    <Button variant="primary" onClick={save} disabled={!dirty || saving}>
                        <HiSave /> {saving ? 'Saving…' : 'Save to file'}
                    </Button>
                </div>
            </div>
            <div role="radiogroup" aria-label="Cursor type" className="grid gap-4 sm:grid-cols-3">
                {CURSOR_OPTIONS.map((opt) => {
                    const selected = settings.cursor === opt.id;
                    return (
                        <button
                            key={opt.id}
                            type="button"
                            role="radio"
                            aria-checked={selected}
                            onClick={() => setSettings({ ...settings, cursor: opt.id })}
                            className={cn(
                                'flex flex-col gap-4 rounded-2xl border p-5 text-left transition',
                                selected ? 'border-[#7C4DFF] bg-[#7C4DFF]/10' : 'border-gray-200 hover:border-[#7C4DFF]/50 dark:border-white/10'
                            )}
                        >
                            <span className="flex h-20 items-center justify-center rounded-xl bg-gray-100 text-gray-900 dark:bg-white/5 dark:text-white">
                                {opt.preview}
                            </span>
                            <span>
                                <span className="flex items-center justify-between font-semibold">
                                    {opt.name}
                                    {saved?.cursor === opt.id && <span className="font-mono text-[11px] font-normal text-gray-400">live</span>}
                                </span>
                                <span className="mt-1 block text-sm text-gray-500">{opt.description}</span>
                            </span>
                        </button>
                    );
                })}
            </div>
            <p className="text-xs text-gray-400">
                After saving, the dev server reloads with the new cursor. Use the Publish tab to put it on the live site.
                Touch devices never show a custom cursor.
            </p>
        </div>
    );
}

/* ----------------------------------------------------------------- publish */

function PublishPanel() {
    const [status, setStatus] = useState<{ branch: string; changes: string[] } | null>(null);
    const [message, setMessage] = useState('Update portfolio content');
    const [push, setPush] = useState(true);
    const [busy, setBusy] = useState(false);

    const refresh = useCallback(() => {
        fetch('/api/admin/git')
            .then((r) => r.json())
            .then((b) => (b.error ? toast.error(b.error) : setStatus(b)))
            .catch(() => toast.error('Could not read git status'));
    }, []);

    useEffect(() => {
        refresh();
        window.addEventListener('admin:saved', refresh);
        return () => window.removeEventListener('admin:saved', refresh);
    }, [refresh]);

    const publish = async () => {
        setBusy(true);
        try {
            const res = await fetch('/api/admin/git', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message, push }),
            });
            const body = await res.json();
            if (!res.ok) throw new Error(body.error);
            toast.success(`Committed ${body.commit}${body.pushed ? ' and pushed' : ''}`);
            refresh();
        } catch (e) {
            toast.error((e as Error).message);
        } finally {
            setBusy(false);
        }
    };

    return (
        <div className="max-w-2xl space-y-5">
            <p className="text-sm text-gray-500">
                Commits only <code>data/</code>, <code>public/logos/</code> and <code>public/projects/</code> on branch{' '}
                <code className="text-[#7C4DFF]">{status?.branch ?? '…'}</code>. Other work in progress is left alone.
            </p>
            <div className="rounded-2xl border border-gray-200 p-4 font-mono text-xs dark:border-white/10">
                {status === null ? 'Loading…' : status.changes.length === 0 ? (
                    <span className="text-gray-400">No content changes to commit.</span>
                ) : (
                    status.changes.map((c) => <div key={c}>{c}</div>)
                )}
            </div>
            <Field label="Commit message"><Text value={message} onChange={setMessage} /></Field>
            <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={push} onChange={(e) => setPush(e.target.checked)} className="accent-[#7C4DFF]" />
                Push to GitHub after committing
            </label>
            <div className="flex gap-3">
                <Button variant="primary" onClick={publish} disabled={busy || !status?.changes.length}>
                    {busy ? 'Working…' : push ? 'Commit & push' : 'Commit'}
                </Button>
                <Button onClick={refresh}>Refresh</Button>
            </div>
        </div>
    );
}

/* -------------------------------------------------------------------- root */

const TABS = [
    { id: 'experiences', label: 'Experience', Component: ExperiencesEditor },
    { id: 'projects', label: 'Projects', Component: ProjectsEditor },
    { id: 'skills', label: 'Skills', Component: SkillsEditor },
    { id: 'settings', label: 'Settings', Component: SettingsEditor },
    { id: 'publish', label: 'Publish', Component: PublishPanel },
] as const;

export default function AdminPanel() {
    const [tab, setTab] = useState<(typeof TABS)[number]['id']>('experiences');

    return (
        <div className="mx-auto w-full max-w-6xl px-6 pb-20 pt-10 lg:pt-14" data-lenis-prevent>
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold">Portfolio Admin</h1>
                    <p className="mt-1 text-sm text-gray-500">
                        Local only — edits are written to the repo&apos;s JSON files.{' '}
                        <button
                            type="button"
                            className="font-medium text-[#7C4DFF] hover:underline"
                            onClick={async () => {
                                await fetch('/api/admin/login', { method: 'DELETE' });
                                window.location.reload();
                            }}
                        >
                            Sign out
                        </button>
                    </p>
                </div>
                <nav className="flex gap-1 rounded-xl border border-gray-200 p-1 dark:border-white/10">
                    {TABS.map((t) => (
                        <button
                            key={t.id}
                            type="button"
                            onClick={() => setTab(t.id)}
                            className={cn(
                                'rounded-lg px-4 py-2 text-sm font-medium transition',
                                tab === t.id ? 'bg-[#7C4DFF] text-white' : 'text-gray-500 hover:text-[#7C4DFF]'
                            )}
                        >
                            {t.label}
                        </button>
                    ))}
                </nav>
            </div>

            {/* Keep every tab mounted so unsaved edits survive tab switches. */}
            {TABS.map(({ id, Component }) => (
                <div key={id} hidden={tab !== id}>
                    <Component />
                </div>
            ))}
        </div>
    );
}
