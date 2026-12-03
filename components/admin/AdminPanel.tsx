'use client';

import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { HiPlus, HiTrash, HiArrowUp, HiArrowDown, HiSave, HiUpload } from 'react-icons/hi';
import CompanyLogo from '@/components/CompanyLogo';
import { cn } from '@/lib/utils';
import { SKILL_ICONS, SKILL_ICON_KEYS } from '@/lib/skill-icons';
import type { AppDownload, AppEntry, AppText, CollectionName, CursorType, Experience, Project, SiteSettings, SkillGroup } from '@/lib/portfolio-types';
import { DEFAULT_BRAND_COLOR } from '@/lib/portfolio-types';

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

type UploadFolder = 'logos' | 'projects' | 'apps' | 'app-files';

async function uploadImage(file: File, folder: UploadFolder, name: string) {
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
    'w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20 dark:border-white/10 dark:bg-white/5';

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
                variant === 'primary' && 'bg-brand text-white hover:bg-brand-hover',
                variant === 'ghost' && 'border border-gray-300 hover:border-brand hover:text-brand dark:border-white/10',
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
    folder: 'logos' | 'projects' | 'apps';
    name: string;
    preview: React.ReactNode;
}) {
    const [busy, setBusy] = useState(false);
    return (
        <Field label={label} hint="Upload a file (saved to /public) or paste a path / URL.">
            <div className="flex items-center gap-3">
                {preview}
                <input className={inputCls} value={value} onChange={(e) => onChange(e.target.value)} placeholder={`/${folder}/example.png`} />
                <span className={cn('relative inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-gray-300 px-3 py-2 text-sm hover:border-brand hover:text-brand dark:border-white/10', busy && 'opacity-50')}>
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
                                    ? 'border-brand bg-brand/10'
                                    : 'border-gray-200 hover:border-brand/50 dark:border-white/10'
                            )}
                        >
                            {renderRow(item)}
                        </button>
                        <div className="flex flex-col">
                            <button type="button" aria-label="Move up" className="p-1 text-gray-400 hover:text-brand disabled:opacity-20" disabled={i === 0} onClick={() => onMove(i, i - 1)}><HiArrowUp /></button>
                            <button type="button" aria-label="Move down" className="p-1 text-gray-400 hover:text-brand disabled:opacity-20" disabled={i === items.length - 1} onClick={() => onMove(i, i + 1)}><HiArrowDown /></button>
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

/* -------------------------------------------------------------------- apps */

const APP_FILE_ACCEPT = '.apk,.aab,.ipa,.zip,.exe,.msi,.dmg,.appimage,.deb';
const PLATFORM_OPTIONS = ['', 'android', 'windows', 'ios', 'macos', 'linux', 'web'];

/** Upload button that stores a file and hands back its public path. */
function UploadButton({ label, accept, folder, name, onUploaded }: {
    label: string;
    accept: string;
    folder: UploadFolder;
    name: string;
    onUploaded: (path: string) => void;
}) {
    const [busy, setBusy] = useState(false);
    return (
        <span className={cn('relative inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-gray-300 px-3 py-1.5 text-sm hover:border-brand hover:text-brand dark:border-white/10', busy && 'opacity-50')}>
            <HiUpload /> {busy ? 'Uploading…' : label}
            <input
                type="file"
                accept={accept}
                className="absolute inset-0 cursor-pointer opacity-0"
                disabled={busy}
                onChange={async (e) => {
                    const file = e.target.files?.[0];
                    e.target.value = '';
                    if (!file) return;
                    setBusy(true);
                    try {
                        onUploaded(await uploadImage(file, folder, `${name}-${file.name.replace(/\.[^.]+$/, '')}`));
                        toast.success('Uploaded — remember to save');
                    } catch (err) {
                        toast.error((err as Error).message);
                    } finally {
                        setBusy(false);
                    }
                }}
            />
        </span>
    );
}

/** One download: label + URL (+ upload), and the optional card details shown on the app page. */
function DownloadRow({ value, appName, onChange, onRemove }: {
    value: AppDownload;
    appName: string;
    onChange: (v: AppDownload) => void;
    onRemove: () => void;
}) {
    const [open, setOpen] = useState(false);
    const set = (patch: Partial<AppDownload>) => onChange({ ...value, ...patch });
    return (
        <div className="rounded-xl border border-gray-200 p-2 dark:border-white/10">
            <div className="flex flex-wrap items-center gap-2">
                <input className={cn(inputCls, 'w-44 py-1.5')} value={value.label} placeholder="Download for Android" onChange={(e) => set({ label: e.target.value })} />
                <input
                    className={cn(inputCls, 'min-w-48 flex-1 py-1.5')}
                    value={value.url}
                    placeholder="/app-files/app.apk or https://play.google.com/…"
                    onChange={(e) => set({ url: e.target.value })}
                />
                <UploadButton label="Upload file" accept={APP_FILE_ACCEPT} folder="app-files" name={appName} onUploaded={(url) => set({ url, label: value.label || 'Download' })} />
                <button type="button" className="px-2 py-1.5 text-xs text-gray-500 hover:text-brand" onClick={() => setOpen((o) => !o)}>
                    {open ? 'Hide card' : 'Card details'}
                </button>
                <button type="button" aria-label="Remove download" className="p-1.5 text-gray-400 hover:text-red-500" onClick={onRemove}>
                    <HiTrash />
                </button>
            </div>
            {open && (
                <div className="mt-3 grid gap-3 border-t border-gray-200 pt-3 sm:grid-cols-2 dark:border-white/10">
                    <Field label="Platform icon">
                        <select className={inputCls} value={value.platform ?? ''} onChange={(e) => set({ platform: e.target.value || undefined })}>
                            {PLATFORM_OPTIONS.map((p) => <option key={p} value={p}>{p || '(download icon)'}</option>)}
                        </select>
                    </Field>
                    <Field label="Card title"><Text value={value.title ?? ''} onChange={(title) => set({ title })} placeholder="PhoneMic for Android" /></Field>
                    <Field label="Subtitle"><Text value={value.subtitle ?? ''} onChange={(subtitle) => set({ subtitle })} placeholder="The microphone app for your phone" /></Field>
                    <Field label="System"><Text value={value.system ?? ''} onChange={(system) => set({ system })} placeholder="Android 7 or newer" /></Field>
                    <Field label="File"><Text value={value.file ?? ''} onChange={(file) => set({ file })} placeholder="App.apk · 73 KB" /></Field>
                    <Field label="Install"><Text value={value.install ?? ''} onChange={(install) => set({ install })} placeholder="Download, then tap the file." /></Field>
                    <div className="sm:col-span-2">
                        <Field label="Note (small print under the button)"><Area rows={2} value={value.note ?? ''} onChange={(note) => set({ note })} /></Field>
                    </div>
                </div>
            )}
        </div>
    );
}

/** Editable list of { title, text } entries: setup steps, features, FAQ. */
function TextListField({ label, hint, items, onChange, titlePlaceholder, textPlaceholder, addLabel }: {
    label: string;
    hint?: string;
    items: AppText[];
    onChange: (items: AppText[]) => void;
    titlePlaceholder: string;
    textPlaceholder: string;
    addLabel: string;
}) {
    return (
        <div className="space-y-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">{label}</span>
            {items.map((item, i) => (
                <div key={i} className="flex items-start gap-2 rounded-xl border border-gray-200 p-2 dark:border-white/10">
                    <span className="w-5 pt-2 text-center font-mono text-xs text-gray-400">{i + 1}</span>
                    <div className="flex-1 space-y-2">
                        <input className={cn(inputCls, 'py-1.5 font-medium')} value={item.title} placeholder={titlePlaceholder} onChange={(e) => onChange(items.map((x, j) => (j === i ? { ...x, title: e.target.value } : x)))} />
                        <textarea className={cn(inputCls, 'py-1.5')} rows={2} value={item.text} placeholder={textPlaceholder} onChange={(e) => onChange(items.map((x, j) => (j === i ? { ...x, text: e.target.value } : x)))} />
                    </div>
                    <div className="flex flex-col">
                        <button type="button" aria-label="Move up" className="p-1 text-gray-400 hover:text-brand disabled:opacity-20" disabled={i === 0} onClick={() => onChange(move(items, i, i - 1))}><HiArrowUp /></button>
                        <button type="button" aria-label="Move down" className="p-1 text-gray-400 hover:text-brand disabled:opacity-20" disabled={i === items.length - 1} onClick={() => onChange(move(items, i, i + 1))}><HiArrowDown /></button>
                        <button type="button" aria-label="Remove" className="p-1 text-gray-400 hover:text-red-500" onClick={() => onChange(items.filter((_, j) => j !== i))}><HiTrash /></button>
                    </div>
                </div>
            ))}
            <Button onClick={() => onChange([...items, { title: '', text: '' }])}><HiPlus /> {addLabel}</Button>
            {hint && <span className="block text-xs text-gray-400">{hint}</span>}
        </div>
    );
}

function SubHeading({ children }: { children: React.ReactNode }) {
    return <h3 className="border-t border-gray-200 pt-6 font-mono text-xs uppercase tracking-[0.25em] text-brand dark:border-white/10">{children}</h3>;
}

function AppsEditor() {
    const { items, setItems, loading, dirty, saving, save } = useCollection<AppEntry>('apps');
    const [selectedId, setSelectedId] = useState('');
    const selected = items.find((a) => a.id === selectedId) ?? items[0];

    const update = (patch: Partial<AppEntry>) =>
        setItems((prev) => prev.map((a) => (a.id === selected?.id ? { ...a, ...patch } : a)));

    const add = () => {
        const id = uniqueId('new-app', items.map((a) => a.id));
        setItems((prev) => [
            { id, name: 'New App', tagline: '', description: '', icon: '', platforms: ['Android'], version: '1.0.0', downloads: [{ label: 'Download APK', url: '' }] },
            ...prev,
        ]);
        setSelectedId(id);
    };

    if (loading) return <p className="text-gray-400">Loading…</p>;

    const stats = selected?.stats ?? [];
    const shots = selected?.screenshots ?? [];

    return (
        <>
            <p className="mb-4 text-sm text-gray-500">
                Whether the Apps page and its sidebar link appear on the site is set in the <strong>Settings</strong> tab.
                {selected && (
                    <>
                        {' '}This app&apos;s page: <code className="text-brand">/apps/{selected.id}</code>
                    </>
                )}
            </p>
            <SaveBar dirty={dirty} saving={saving} onSave={save} onAdd={add} addLabel="Add app" />
            <ListDetail
                items={items}
                selectedId={selected?.id ?? ''}
                onSelect={setSelectedId}
                onMove={(a, b) => setItems((prev) => move(prev, a, b))}
                renderRow={(a) => (
                    <>
                        <CompanyLogo name={a.name} logo={a.icon} size={32} />
                        <span className="min-w-0">
                            <span className="block truncate font-medium">{a.name || 'Untitled'}</span>
                            <span className="block truncate text-xs text-gray-400">{a.platforms.join(', ')}{a.version ? ` · v${a.version}` : ''}</span>
                        </span>
                    </>
                )}
            >
                {selected ? (
                    <div className="space-y-5">
                        {/* ---- Basics */}
                        <div className="grid gap-5 sm:grid-cols-2">
                            <Field label="Name"><Text value={selected.name} onChange={(name) => update({ name })} /></Field>
                            <Field label="Version"><Text value={selected.version} onChange={(version) => update({ version })} placeholder="1.0.0" /></Field>
                        </div>
                        <Field label="Tagline"><Text value={selected.tagline} onChange={(tagline) => update({ tagline })} placeholder="One line about the app" /></Field>
                        <Field label="Purpose" hint="What the app is for. Shown as the main text under the headline.">
                            <Area value={selected.description} onChange={(description) => update({ description })} />
                        </Field>
                        <Field label="Platforms" hint="Comma separated, e.g. Android, Windows, iOS, Web.">
                            <Text value={selected.platforms.join(', ')} onChange={(v) => update({ platforms: v.split(',').map((t) => t.trimStart()) })} />
                        </Field>
                        <ImageField
                            label="App icon"
                            folder="apps"
                            name={selected.name}
                            value={selected.icon}
                            onChange={(icon) => update({ icon })}
                            preview={<CompanyLogo name={selected.name} logo={selected.icon} size={44} />}
                        />

                        {/* ---- Downloads */}
                        <SubHeading>Downloads</SubHeading>
                        <div className="space-y-2">
                            {selected.downloads.map((d, i) => (
                                <DownloadRow
                                    key={i}
                                    value={d}
                                    appName={selected.name}
                                    onChange={(v) => update({ downloads: selected.downloads.map((x, j) => (j === i ? v : x)) })}
                                    onRemove={() => update({ downloads: selected.downloads.filter((_, j) => j !== i) })}
                                />
                            ))}
                            <Button onClick={() => update({ downloads: [...selected.downloads, { label: '', url: '' }] })}>
                                <HiPlus /> Add download
                            </Button>
                            <span className="block text-xs text-gray-400">
                                Upload an installer (APK, EXE, ZIP… up to 95 MB, saved to /public/app-files) or paste a store link.
                                Open <em>Card details</em> to fill in the download card (platform icon, system, file size, install notes).
                            </span>
                        </div>

                        {/* ---- Page design */}
                        <SubHeading>Page design</SubHeading>
                        <div className="grid gap-5 sm:grid-cols-2">
                            <Field label="Accent colour" hint="Buttons, highlights and step numbers on this app's page.">
                                <div className="flex items-center gap-2">
                                    <input type="color" className="h-9 w-12 cursor-pointer rounded border border-gray-300 bg-transparent dark:border-white/10" value={selected.accent || '#7C4DFF'} onChange={(e) => update({ accent: e.target.value })} />
                                    <Text value={selected.accent ?? ''} onChange={(accent) => update({ accent: accent || undefined })} placeholder="#7C4DFF" />
                                </div>
                            </Field>
                            <Field label="Text on accent" hint="Use a dark colour if the accent is light.">
                                <div className="flex items-center gap-2">
                                    <input type="color" className="h-9 w-12 cursor-pointer rounded border border-gray-300 bg-transparent dark:border-white/10" value={selected.accentInk || '#ffffff'} onChange={(e) => update({ accentInk: e.target.value })} />
                                    <Text value={selected.accentInk ?? ''} onChange={(accentInk) => update({ accentInk: accentInk || undefined })} placeholder="#ffffff" />
                                </div>
                            </Field>
                        </div>
                        <Field label="Eyebrow" hint="Small label above the headline."><Text value={selected.eyebrow ?? ''} onChange={(eyebrow) => update({ eyebrow: eyebrow || undefined })} placeholder="Android → Windows over Wi-Fi" /></Field>
                        <Field label="Headline" hint="Wrap words in *stars* to colour them with the accent. Empty = the app name.">
                            <Text value={selected.headline ?? ''} onChange={(headline) => update({ headline: headline || undefined })} placeholder="Your phone is now your *PC microphone*." />
                        </Field>
                        <label className="flex items-center gap-2 text-sm">
                            <input type="checkbox" className="accent-brand" checked={!!selected.heroMeter} onChange={(e) => update({ heroMeter: e.target.checked || undefined })} />
                            Show the animated level meter in the hero card
                        </label>
                        <div className="space-y-2">
                            <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">Hero stats</span>
                            {stats.map((s, i) => (
                                <div key={i} className="flex items-center gap-2">
                                    <input className={cn(inputCls, 'py-1.5')} value={s.label} placeholder="Typical delay" onChange={(e) => update({ stats: stats.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)) })} />
                                    <input className={cn(inputCls, 'py-1.5 font-mono')} value={s.value} placeholder="≈ 48 ms" onChange={(e) => update({ stats: stats.map((x, j) => (j === i ? { ...x, value: e.target.value } : x)) })} />
                                    <button type="button" aria-label="Remove stat" className="p-1.5 text-gray-400 hover:text-red-500" onClick={() => update({ stats: stats.filter((_, j) => j !== i) })}><HiTrash /></button>
                                </div>
                            ))}
                            <Button onClick={() => update({ stats: [...stats, { label: '', value: '' }] })}><HiPlus /> Add stat</Button>
                            <span className="block text-xs text-gray-400">The hero card appears when there are stats or the level meter is on.</span>
                        </div>

                        {/* ---- Sections */}
                        <SubHeading>Sections</SubHeading>
                        <TextListField
                            label="Setup steps"
                            items={selected.steps ?? []}
                            onChange={(steps) => update({ steps })}
                            titlePlaceholder="Install the app"
                            textPlaceholder="What to do in this step"
                            addLabel="Add step"
                        />
                        <TextListField
                            label="Features"
                            items={selected.features ?? []}
                            onChange={(features) => update({ features })}
                            titlePlaceholder="Works offline"
                            textPlaceholder="One or two sentences"
                            addLabel="Add feature"
                        />
                        <div className="space-y-2">
                            <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">Screenshots</span>
                            {shots.map((s, i) => (
                                <div key={i} className="flex flex-wrap items-center gap-2 rounded-xl border border-gray-200 p-2 dark:border-white/10">
                                    {s.src ? <img src={s.src} alt="" className="h-10 w-10 shrink-0 rounded object-cover" /> : <span className="h-10 w-10 shrink-0 rounded bg-gray-200 dark:bg-white/10" />}
                                    <input className={cn(inputCls, 'min-w-40 flex-1 py-1.5')} value={s.src} placeholder="/apps/app/screenshot.png" onChange={(e) => update({ screenshots: shots.map((x, j) => (j === i ? { ...x, src: e.target.value } : x)) })} />
                                    <UploadButton label="Upload" accept="image/*" folder="apps" name={selected.name} onUploaded={(src) => update({ screenshots: shots.map((x, j) => (j === i ? { ...x, src } : x)) })} />
                                    <input className={cn(inputCls, 'min-w-40 flex-1 py-1.5')} value={s.caption} placeholder="Caption" onChange={(e) => update({ screenshots: shots.map((x, j) => (j === i ? { ...x, caption: e.target.value } : x)) })} />
                                    <button type="button" aria-label="Remove screenshot" className="p-1.5 text-gray-400 hover:text-red-500" onClick={() => update({ screenshots: shots.filter((_, j) => j !== i) })}><HiTrash /></button>
                                </div>
                            ))}
                            <Button onClick={() => update({ screenshots: [...shots, { src: '', caption: '' }] })}><HiPlus /> Add screenshot</Button>
                        </div>
                        <TextListField
                            label="Troubleshooting (FAQ)"
                            items={selected.faq ?? []}
                            onChange={(faq) => update({ faq })}
                            titlePlaceholder="The app won't connect"
                            textPlaceholder="The answer"
                            addLabel="Add question"
                        />
                        <Field label="Source code link" hint="A file (upload a .zip as a download above, then copy its path) or a GitHub URL.">
                            <Text value={selected.sourceUrl ?? ''} onChange={(sourceUrl) => update({ sourceUrl: sourceUrl || undefined })} placeholder="https://github.com/… or /app-files/app-source.zip" />
                        </Field>

                        <div className="flex justify-end border-t border-gray-200 pt-5 dark:border-white/10">
                            <Button
                                variant="danger"
                                onClick={() => {
                                    if (!confirm(`Delete ${selected.name}?`)) return;
                                    setItems((prev) => prev.filter((a) => a.id !== selected.id));
                                    setSelectedId('');
                                }}
                            >
                                <HiTrash /> Delete
                            </Button>
                        </div>
                    </div>
                ) : (
                    <p className="text-gray-400">Add an app to get started.</p>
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
                                        <span className="flex h-9 w-9 shrink-0 items-center justify-center text-xl text-brand">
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
                                className="flex items-center justify-center gap-1.5 rounded-xl border border-dashed border-gray-300 p-2 text-sm text-gray-500 hover:border-brand hover:text-brand dark:border-white/10"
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
                <span className="h-4 w-4 rounded-full bg-brand" />
                <span className="h-10 w-10 rounded-full border border-brand bg-brand/30" />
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
                const withDefaults = { ...s, brandColor: s.brandColor || DEFAULT_BRAND_COLOR };
                setSettings(withDefaults);
                setSaved(withDefaults);
            })
            .catch(() => toast.error('Failed to load settings'));
    }, []);

    const dirty =
        !!settings &&
        !!saved &&
        (settings.cursor !== saved.cursor || settings.showApps !== saved.showApps || settings.brandColor !== saved.brandColor);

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
                                selected ? 'border-brand bg-brand/10' : 'border-gray-200 hover:border-brand/50 dark:border-white/10'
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
                After saving, the dev server reloads with the new cursor and colour. Use the Publish tab to put it on the live site.
                Touch devices never show a custom cursor.
            </p>

            <h2 className="pt-6 font-mono text-xs uppercase tracking-[0.25em] text-gray-500">Site colour</h2>
            <BrandColorField value={settings.brandColor} saved={saved?.brandColor} onChange={(brandColor) => setSettings({ ...settings, brandColor })} />

            <h2 className="pt-6 font-mono text-xs uppercase tracking-[0.25em] text-gray-500">Apps page</h2>
            <label className="flex cursor-pointer items-center justify-between gap-6 rounded-2xl border border-gray-200 p-5 dark:border-white/10">
                <span>
                    <span className="flex items-center gap-2 font-semibold">
                        Show &ldquo;My Apps&rdquo; on the site
                        <span className={cn('rounded-full px-2 py-0.5 font-mono text-[11px] font-normal', saved?.showApps ? 'bg-emerald-500/10 text-emerald-500' : 'bg-gray-500/10 text-gray-400')}>
                            {saved?.showApps ? 'visible' : 'hidden'}
                        </span>
                    </span>
                    <span className="mt-1 block text-sm text-gray-500">
                        Adds an &ldquo;Apps&rdquo; link to the sidebar and turns on the /apps page. When off, the link is gone and /apps shows &ldquo;not found&rdquo;.
                    </span>
                </span>
                <button
                    type="button"
                    role="switch"
                    aria-checked={settings.showApps}
                    onClick={() => setSettings({ ...settings, showApps: !settings.showApps })}
                    className={cn('relative h-7 w-12 shrink-0 rounded-full transition-colors', settings.showApps ? 'bg-brand' : 'bg-gray-300 dark:bg-white/15')}
                >
                    <span className={cn('absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all', settings.showApps ? 'left-6' : 'left-1')} />
                </button>
            </label>
        </div>
    );
}

/* ------------------------------------------------------------ site colour */

const BRAND_PRESETS = [
    { name: 'Violet', hex: '#7C4DFF' },
    { name: 'Blue', hex: '#2563EB' },
    { name: 'Cyan', hex: '#0891B2' },
    { name: 'Teal', hex: '#0D9488' },
    { name: 'Green', hex: '#16A34A' },
    { name: 'Orange', hex: '#EA580C' },
    { name: 'Red', hex: '#DC2626' },
    { name: 'Pink', hex: '#DB2777' },
];

/** WCAG contrast ratio of white text on a #rrggbb colour. */
function whiteContrast(hex: string) {
    const [r, g, b] = [1, 3, 5].map((i) => {
        const c = parseInt(hex.slice(i, i + 2), 16) / 255;
        return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    });
    const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    return 1.05 / (lum + 0.05);
}

function BrandColorField({ value, saved, onChange }: { value: string; saved?: string; onChange: (hex: string) => void }) {
    const [draft, setDraft] = useState(value);
    useEffect(() => setDraft(value), [value]);
    const valid = /^#[0-9a-f]{6}$/i.test(draft);
    const contrast = valid ? whiteContrast(draft) : 0;

    const commit = (hex: string) => {
        setDraft(hex);
        if (/^#[0-9a-f]{6}$/i.test(hex)) onChange(hex.toUpperCase());
    };

    return (
        <div className="space-y-4 rounded-2xl border border-gray-200 p-5 dark:border-white/10">
            <p className="text-sm text-gray-500">
                The accent used across the whole site: buttons, links, the sidebar menu, highlights, the cursor and the background grid.
                Apps with their own accent (like PhoneMic) keep theirs.
            </p>
            <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Preset colours">
                {BRAND_PRESETS.map((p) => {
                    const active = value.toUpperCase() === p.hex;
                    return (
                        <button
                            key={p.hex}
                            type="button"
                            role="radio"
                            aria-checked={active}
                            title={`${p.name} ${p.hex}`}
                            onClick={() => commit(p.hex)}
                            className={cn(
                                'flex items-center gap-2 rounded-full border py-1 pl-1 pr-3 text-sm transition',
                                active ? 'border-gray-900 dark:border-white' : 'border-gray-200 hover:border-gray-400 dark:border-white/10'
                            )}
                        >
                            <span className="h-6 w-6 rounded-full" style={{ backgroundColor: p.hex }} />
                            {p.name}
                        </button>
                    );
                })}
            </div>
            <div className="flex flex-wrap items-center gap-3">
                <input
                    type="color"
                    aria-label="Custom colour"
                    className="h-10 w-14 cursor-pointer rounded border border-gray-300 bg-transparent dark:border-white/10"
                    value={valid ? draft : value}
                    onChange={(e) => commit(e.target.value)}
                />
                <input className={cn(inputCls, 'w-32 font-mono')} value={draft} onChange={(e) => commit(e.target.value.trim())} placeholder="#7C4DFF" />
                {saved && saved.toUpperCase() !== value.toUpperCase() && (
                    <button type="button" className="text-xs text-gray-500 underline underline-offset-2" onClick={() => commit(saved)}>
                        Undo (back to {saved})
                    </button>
                )}
                {value.toUpperCase() !== DEFAULT_BRAND_COLOR && (
                    <button type="button" className="text-xs text-gray-500 underline underline-offset-2" onClick={() => commit(DEFAULT_BRAND_COLOR)}>
                        Reset to default
                    </button>
                )}
            </div>
            {!valid && <p className="text-xs text-red-500">Use a 6-digit hex colour, e.g. #7C4DFF.</p>}

            {/* Live preview with the chosen colour only (the rest of the admin keeps the saved one until you save). */}
            <div className="flex flex-wrap items-center gap-3 rounded-xl bg-gray-100 p-4 dark:bg-white/5" style={{ ['--brand' as string]: valid ? draft : value }}>
                <span className="rounded-full bg-brand px-5 py-2 text-sm font-semibold text-white shadow-lg shadow-brand/30">Hire me</span>
                <span className="rounded-full bg-brand/10 px-3 py-1 font-mono text-xs text-brand">React Native</span>
                <span className="text-sm font-semibold text-brand">Selected work.</span>
                <span className="h-2 w-2 rounded-full bg-brand" />
            </div>
            {valid && contrast < 3 && (
                <p className="text-xs text-amber-500">
                    This colour is light, so white text on buttons may be hard to read (contrast {contrast.toFixed(1)}:1). A darker shade works better.
                </p>
            )}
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
                <code className="text-brand">{status?.branch ?? '…'}</code>. Other work in progress is left alone.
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
                <input type="checkbox" checked={push} onChange={(e) => setPush(e.target.checked)} className="accent-brand" />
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
    { id: 'apps', label: 'Apps', Component: AppsEditor },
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
                            className="font-medium text-brand hover:underline"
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
                                tab === t.id ? 'bg-brand text-white' : 'text-gray-500 hover:text-brand'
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
