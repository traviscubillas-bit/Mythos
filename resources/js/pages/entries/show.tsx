
import { Head, Link } from '@inertiajs/react';
import MythosLayout from '@/layouts/mythos-layout';
import type { Entry } from '@/types/mythos';

type Props = {
    id: string;
    entry: Entry | null;
};

export default function EntryShow({ id, entry }: Props) {
    if (!entry) {
        return (
            <MythosLayout>
                <Head title="Entry Not Found" />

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
                {/* Back navigation */}
                <Link
                    href={`/${entry.category}`}
                    className="font-sans text-sm tracking-wide text-archive-bronze transition-colors duration-200 hover:text-archive-gold"
                >
                    ← Back to {entry.category}
                </Link>

                {/* Entry heading */}
                <section className="mt-8">
                    <p className="font-sans text-xs font-semibold uppercase tracking-[0.25em] text-archive-bronze">
                        {entry.category}
                    </p>

                    <h1 className="mt-3 font-serif-display text-4xl font-semibold tracking-wide text-archive-gold sm:text-5xl md:text-6xl">
                        {entry.name}
                    </h1>

                    {entry.culture && (
                        <p className="mt-4 font-sans text-sm tracking-wide text-archive-bronze">
                            Origin: {entry.culture}
                        </p>
                    )}
                </section>

                {/* Main image */}
                <section className="mt-8 overflow-hidden rounded-xl border border-archive-bronze bg-archive-panel">
                    {entry.image ? (
                        <img
                            src={entry.image}
                            alt={entry.name}
                            loading="lazy"
                            className="h-64 w-full object-cover sm:h-96"
                            onError={(event) => {
                                event.currentTarget.style.display = 'none';
                            }}
                        />
                    ) : (
                        <div className="flex h-64 items-center justify-center bg-archive-night sm:h-96">
                            <p className="font-sans text-sm text-archive-bronze">
                                No image available
                            </p>
                        </div>
                    )}
                </section>

                {/* Description and information */}
                <section className="mt-12 grid gap-10 md:grid-cols-3">
                    <div className="md:col-span-2">
                        <h2 className="font-serif-display text-2xl font-semibold tracking-wide text-archive-gold sm:text-3xl">
                            About this Legend
                        </h2>

                        <p className="mt-5 font-sans text-base leading-8 text-archive-parchment/90">
                            {entry.description ??
                                'No description is available for this entry yet.'}
                        </p>
                    </div>

                    {/* Entry information */}
                    <aside className="h-fit rounded-lg border border-archive-bronze bg-archive-panel p-6">
                        <h2 className="font-serif-display text-xl font-semibold tracking-wide text-archive-gold">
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
                                    Culture
                                </p>
                                <p className="mt-2 text-archive-parchment">
                                    {entry.culture ?? 'Unknown'}
                                </p>
                            </div>
                        </div>

                        {entry.source_url && (
                            <a
                                href={entry.source_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="mt-7 inline-block font-sans text-sm text-archive-gold underline underline-offset-4 transition-colors hover:text-archive-parchment"
                            >
                                View Original Source →
                            </a>
                        )}
                    </aside>
                </section>
            </div>
        </MythosLayout>
    );
}
