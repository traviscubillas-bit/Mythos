import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';
import CataloguePlate from '@/components/mythos/catalogue-plate';
import { hallColor } from '@/components/mythos/hall-symbol';
import type { HallKind } from '@/components/mythos/hall-symbol';
import MythosLayout from '@/layouts/mythos-layout';
import type { Entry } from '@/types/mythos';

type Props = {
    id: string;
    entry: Entry | null;
    isSaved: boolean;
};

const kindFor = (category: string): HallKind => {
    if (category.startsWith('deit')) return 'deity';
    if (category.startsWith('hero')) return 'hero';
    return 'creature';
};

const singular: Record<HallKind, string> = {
    creature: 'Creature',
    deity: 'Deity',
    hero: 'Hero',
};

const plural: Record<HallKind, string> = {
    creature: 'Creatures',
    deity: 'Gods and Goddesses',
    hero: 'Heroes',
};

export default function EntryShow({ entry, isSaved }: Props) {
    const [imageError, setImageError] = useState(false);
    const [saving, setSaving] = useState(false);
    const [savedEntryId, setSavedEntryId] = useState<string | null>(null);
    const [saveError, setSaveError] = useState('');
    const isEntrySaved = isSaved || savedEntryId === entry?.id;

    const saveToCollection = () => {
        if (!entry || saving || isEntrySaved) return;

        setSaving(true);
        setSaveError('');

        router.post(
            '/collection',
            {
                wikidata_id: entry.id,
                name: entry.name,
                category: entry.category,
                description: entry.description,
                image_url: entry.image,
                culture: entry.culture,
                source_url: entry.source_url,
            },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setSavedEntryId(entry.id);
                },
                onError: (errors) => {
                    const firstError = Object.values(errors)[0];
                    setSaveError(
                        typeof firstError === 'string'
                            ? firstError
                            : 'Unable to save this legend. Please try again.',
                    );
                },
                onFinish: () => {
                    setSaving(false);
                },
            },
        );
    };

    if (!entry) {
        return (
            <MythosLayout>
                <Head title="Entry Not Found | Mythos" />

                <section className="py-20 text-center">
                    <h1 className="heading-caps text-4xl text-archive-gold">
                        Entry not found
                    </h1>

                    <p className="mt-4 font-sans leading-7 text-archive-parchment">
                        We couldn't find the mythology entry you're looking for.
                    </p>

                    <Link
                        href="/creatures"
                        className="mt-8 inline-block border border-archive-bronze px-6 py-3 font-sans text-sm text-archive-gold transition hover:border-archive-gold hover:bg-archive-gold hover:text-archive-night"
                    >
                        Back to Creatures
                    </Link>
                </section>
            </MythosLayout>
        );
    }

    const kind = kindFor(entry.category);
    const color = hallColor[kind];
    const hasImage = Boolean(entry.image) && !imageError;

    // First sentence as an italic standfirst, only when there is more to read below it.
    const sentences = (entry.description ?? '')
        .split(/(?<=[.!?])\s+/)
        .filter(Boolean);
    const standfirst = sentences.length > 1 ? sentences[0] : null;

    const rows: { label: string; value: string }[] = [
        { label: 'Category', value: singular[kind] },
    ];
    if (entry.culture) rows.push({ label: 'Tradition', value: entry.culture });

    return (
        <MythosLayout>
            <Head title={`${entry.name} | Mythos`} />

            {/* Breadcrumb */}
            <nav
                aria-label="Breadcrumb"
                className="font-sans text-xs text-archive-parchment/70"
            >
                <Link href="/" className="text-archive-gold hover:underline">
                    Archive
                </Link>{' '}
                /{' '}
                <Link
                    href={`/${entry.category}`}
                    className="text-archive-gold hover:underline"
                >
                    {plural[kind]}
                </Link>{' '}
                / {entry.name}
            </nav>

            {/* Cover + information */}
            <section className="mt-8 grid gap-10 pb-16 lg:grid-cols-[minmax(0,26rem)_1fr] lg:gap-16">
                <div>
                    {hasImage ? (
                        <div
                            className="aspect-[4/5] border p-4"
                            style={{ borderColor: `${color}99` }}
                        >
                            <div className="flex h-full items-center justify-center bg-archive-panel">
                                <img
                                    src={entry.image ?? ''}
                                    alt={entry.name}
                                    loading="lazy"
                                    onError={() => setImageError(true)}
                                    className="max-h-full max-w-full object-contain"
                                />
                            </div>
                        </div>
                    ) : (
                        <>
                            <CataloguePlate
                                name={entry.name}
                                kind={kind}
                                tradition={entry.culture}
                            />
                            <p className="mt-3 font-sans text-xs text-archive-parchment/60">
                                Artwork unavailable for this entry.
                            </p>
                        </>
                    )}
                </div>

                <div className="lg:pt-12">
                    <p className="label-caps" style={{ color }}>
                        {singular[kind]}
                        {entry.culture ? ` · ${entry.culture}` : ''}
                    </p>

                    <h1 className="mt-3 heading-caps text-5xl text-archive-gold sm:text-6xl">
                        {entry.name}
                    </h1>

                    {standfirst && (
                        <p className="mt-5 font-serif-display text-2xl leading-snug text-archive-parchment italic sm:text-3xl">
                            {standfirst}
                        </p>
                    )}

                    <div className="mt-8">
                        <button
                            type="button"
                            onClick={saveToCollection}
                            disabled={saving || isEntrySaved}
                            className="bg-archive-gold px-7 py-3.5 font-sans text-sm font-semibold text-archive-night transition hover:bg-archive-parchment disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {saving
                                ? 'Saving...'
                                : isEntrySaved
                                  ? '✓ Saved to collection'
                                  : 'Save to collection'}
                        </button>

                        {isEntrySaved && (
                            <Link
                                href="/collection"
                                className="mt-3 inline-block font-sans text-sm text-archive-gold underline underline-offset-4 transition hover:text-archive-parchment"
                            >
                                View My Collection →
                            </Link>
                        )}

                        {saveError && (
                            <p
                                role="alert"
                                className="mt-3 font-sans text-sm text-red-400"
                            >
                                {saveError}
                            </p>
                        )}
                    </div>

                    <dl className="mt-8 border-t border-archive-bronze font-sans text-sm">
                        {rows.map((row) => (
                            <div
                                key={row.label}
                                className="flex gap-8 border-b border-archive-bronze/40 py-4"
                            >
                                <dt className="w-32 shrink-0 text-archive-gold/80">
                                    {row.label}
                                </dt>
                                <dd className="text-archive-parchment">
                                    {row.value}
                                </dd>
                            </div>
                        ))}
                    </dl>
                </div>
            </section>

            {/* Parchment story section (full width) */}
            <section className="relative left-1/2 -mb-8 w-screen -translate-x-1/2 bg-archive-parchment text-archive-ink">
                <div className="mx-auto grid max-w-7xl gap-12 px-6 py-16 lg:grid-cols-[1fr_22rem]">
                    <div>
                        <h2 className="heading-caps text-3xl">The story</h2>

                        <p className="mt-6 max-w-2xl font-serif-display text-xl leading-9">
                            {entry.description ??
                                'No description is available for this entry yet.'}
                        </p>
                    </div>

                    <aside>
                        <div className="border-t border-archive-bronze pt-5">
                            <h3 className="heading-caps text-xl">Sources</h3>

                            <div className="mt-4 space-y-3 font-sans text-sm">
                                <p>Entry data: Wikidata</p>

                                {entry.source_url && (
                                    <a
                                        href={entry.source_url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-block font-semibold underline underline-offset-4 hover:opacity-70"
                                    >
                                        View original source →
                                    </a>
                                )}
                            </div>
                        </div>
                    </aside>
                </div>
            </section>
        </MythosLayout>
    );
}
