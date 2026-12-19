
import { Head, Link } from '@inertiajs/react';
import { useState } from 'react';
import MythosLayout from '@/layouts/mythos-layout';
import type { Entry } from '@/types/mythos';

type Props = {
    id: string;
    entry: Entry | null;
};

export default function EntryShow({ entry }: Props) {
    const [imageError, setImageError] = useState(false);

    if (!entry) {
        return (
            <MythosLayout>
                <Head title="Entry Not Found | Mythos" />

                <section className="py-20 text-center">
                    <h1 className="font-serif-display text-3xl font-semibold text-archive-gold">
                        Entry Not Found
                    </h1>

                    <p className="mt-4 font-sans leading-7 text-archive-parchment">
                        We couldn't find the mythology entry you're looking for.
                    </p>

                    <Link
                        href="/creatures"
                        className="mt-8 inline-block rounded border border-archive-gold px-6 py-3 font-sans text-sm transition hover:bg-archive-gold hover:text-archive-night"
                    >
                        Back to Creatures
                    </Link>
                </section>
            </MythosLayout>
        );
    }

    return (
        <MythosLayout>
            <Head title={`${entry.name} | Mythos`} />

            <div className="py-8 sm:py-12">
                {/* Back Navigation */}
                <Link
                    href={`/${entry.category}`}
                    className="inline-flex items-center gap-2 font-sans text-sm tracking-wide text-archive-bronze transition-colors duration-200 hover:text-archive-gold"
                >
                    <span aria-hidden="true">←</span>
                    Back to {entry.category}
                </Link>

                {/* Entry Heading */}
                <section className="mt-8">
                    <p className="font-sans text-xs font-semibold uppercase tracking-[0.3em] text-archive-bronze">
                        {entry.category}
                    </p>

                    <h1 className="mt-3 font-serif-display text-4xl font-semibold tracking-wide text-archive-gold sm:text-5xl md:text-6xl">
                        {entry.name}
                    </h1>

                    {entry.culture && (
                        <p className="mt-4 font-sans text-sm tracking-wide text-archive-parchment/70">
                            Origin:{' '}
                            <span className="text-archive-gold">
                                {entry.culture}
                            </span>
                        </p>
                    )}
                </section>

                {/* Main Artwork */}
                <section className="mt-8 overflow-hidden rounded-xl border border-archive-bronze/60 bg-archive-panel">
                    <div className="flex min-h-[20rem] items-center justify-center bg-archive-night p-4 sm:min-h-[30rem] sm:p-8">
                        {entry.image && !imageError ? (
                            <img
                                src={entry.image}
                                alt={entry.name}
                                loading="lazy"
                                onError={() => setImageError(true)}
                                className="max-h-[34rem] max-w-full object-contain"
                            />
                        ) : (
                            <div className="flex min-h-[20rem] w-full flex-col items-center justify-center sm:min-h-[30rem]">
                                <span className="font-serif-display text-8xl font-semibold text-archive-bronze/50 sm:text-9xl">
                                    {entry.name.charAt(0).toUpperCase()}
                                </span>

                                <p className="mt-4 font-sans text-xs uppercase tracking-[0.3em] text-archive-bronze/70">
                                    Artwork unavailable
                                </p>
                            </div>
                        )}
                    </div>

                    {/* Save to Collection - Visual Only */}
                    <div className="flex flex-col gap-4 border-t border-archive-bronze/50 p-5 sm:flex-row sm:items-center sm:justify-between sm:px-8">
                        <div>
                            <p className="font-serif-display text-lg text-archive-gold">
                                Preserve this Legend
                            </p>

                            <p className="mt-1 text-xs text-archive-parchment/60">
                                Add this entry to your personal archive.
                            </p>
                        </div>

                        <button
                            type="button"
                            disabled
                            title="Save to Collection will be enabled after backend integration."
                            className="cursor-not-allowed rounded-sm border border-archive-gold/60 bg-archive-gold/10 px-6 py-3 font-sans text-sm font-semibold tracking-wide text-archive-gold/60 opacity-80"
                        >
                            ♡ Save to Collection
                        </button>
                    </div>
                </section>

                {/* Description and Entry Information */}
                <section className="mt-12 grid gap-8 lg:grid-cols-3">
                    {/* Legend Description */}
                    <div className="lg:col-span-2">
                        <div className="mb-5">
                            <p className="font-sans text-xs font-semibold uppercase tracking-[0.25em] text-archive-bronze">
                                The Archive Record
                            </p>

                            <h2 className="mt-2 font-serif-display text-2xl font-semibold tracking-wide text-archive-gold sm:text-3xl">
                                About This Legend
                            </h2>
                        </div>

                        <div className="rounded-lg border border-archive-bronze/40 bg-archive-parchment p-6 shadow-lg sm:p-8">
                            <p className="font-serif-display text-lg font-semibold text-archive-night">
                                {entry.name}
                            </p>

                            <div className="my-4 h-px bg-archive-bronze/40" />

                            <p className="font-sans text-base leading-8 text-archive-night/90">
                                {entry.description ??
                                    'No description is available for this entry yet.'}
                            </p>
                        </div>
                    </div>

                    {/* Entry Information */}
                    <aside className="h-fit rounded-lg border border-archive-bronze/60 bg-archive-panel p-6">
                        <p className="font-sans text-xs font-semibold uppercase tracking-[0.25em] text-archive-bronze">
                            Archive Details
                        </p>

                        <h2 className="mt-2 font-serif-display text-xl font-semibold tracking-wide text-archive-gold">
                            Entry Information
                        </h2>

                        <div className="mt-6 space-y-5 font-sans text-sm">
                            <div>
                                <p className="text-xs font-semibold uppercase tracking-widest text-archive-bronze">
                                    Name
                                </p>

                                <p className="mt-2 text-archive-parchment">
                                    {entry.name}
                                </p>
                            </div>

                            <div>
                                <p className="text-xs font-semibold uppercase tracking-widest text-archive-bronze">
                                    Category
                                </p>

                                <p className="mt-2 capitalize text-archive-parchment">
                                    {entry.category}
                                </p>
                            </div>

                            <div>
                                <p className="text-xs font-semibold uppercase tracking-widest text-archive-bronze">
                                    Culture / Origin
                                </p>

                                <p className="mt-2 text-archive-parchment">
                                    {entry.culture ?? 'Unknown'}
                                </p>
                            </div>
                        </div>

                        {entry.source_url && (
                            <div className="mt-7 border-t border-archive-bronze/40 pt-5">
                                <a
                                    href={entry.source_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="font-sans text-sm text-archive-gold underline underline-offset-4 transition-colors hover:text-archive-parchment"
                                >
                                    View Original Source →
                                </a>
                            </div>
                        )}
                    </aside>
                </section>
            </div>
        </MythosLayout>
    );
}