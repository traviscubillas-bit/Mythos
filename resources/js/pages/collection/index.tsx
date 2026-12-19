
import { Head, Link } from '@inertiajs/react';
import MythosLayout from '@/layouts/mythos-layout';
import type { Favorite } from '@/types/mythos';

type Props = {
    favorites: Favorite[];
};

export default function CollectionIndex({ favorites = [] }: Props) {
    return (
        <MythosLayout>
            <Head title="My Collection | Mythos" />

            <div className="py-8 sm:py-12">
                {/* Page Heading */}
                <section className="mb-10">
                    <p className="font-sans text-xs font-semibold uppercase tracking-[0.3em] text-archive-bronze">
                        Your Personal Archive
                    </p>

                    <h1 className="mt-3 font-serif-display text-3xl font-semibold tracking-wide text-archive-gold sm:text-5xl">
                        My Collection
                    </h1>

                    <p className="mt-4 max-w-2xl font-sans text-sm leading-7 text-archive-parchment/70 sm:text-base">
                        A personal archive of the gods, heroes, and creatures
                        whose legends you wish to preserve.
                    </p>

                    <div className="mt-6 h-px w-24 bg-archive-gold/60" />
                </section>

                {/* Collection Count */}
                <div className="mb-8 flex items-center justify-between border-b border-archive-bronze/40 pb-4">
                    <h2 className="font-serif-display text-lg text-archive-parchment">
                        Preserved Legends
                    </h2>

                    <span className="font-sans text-xs uppercase tracking-widest text-archive-bronze">
                        {favorites.length} {favorites.length === 1 ? 'Entry' : 'Entries'}
                    </span>
                </div>

                {/* Empty Collection */}
                {favorites.length === 0 ? (
                    <section className="rounded-xl border border-archive-bronze/50 bg-archive-panel px-6 py-16 text-center sm:px-12">
                        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full border border-archive-gold/40 bg-archive-night">
                            <span className="font-serif-display text-4xl text-archive-gold">
                                M
                            </span>
                        </div>

                        <p className="mt-8 font-sans text-xs font-semibold uppercase tracking-[0.3em] text-archive-bronze">
                            The Archive Awaits
                        </p>

                        <h2 className="mt-3 font-serif-display text-2xl font-semibold text-archive-gold sm:text-3xl">
                            Your Collection Is Empty
                        </h2>

                        <p className="mx-auto mt-4 max-w-md font-sans text-sm leading-7 text-archive-parchment/70">
                            No legends have been preserved yet. Explore the
                            archive and discover the stories of ancient gods,
                            legendary heroes, and mythical creatures.
                        </p>

                        <div className="mt-8 flex flex-wrap justify-center gap-4">
                            <Link
                                href="/creatures"
                                className="rounded-sm border border-archive-gold bg-archive-gold px-6 py-3 font-sans text-sm font-semibold text-archive-night transition hover:bg-archive-parchment hover:border-archive-parchment"
                            >
                                Explore Creatures
                            </Link>

                            <Link
                                href="/deities"
                                className="rounded-sm border border-archive-bronze px-6 py-3 font-sans text-sm font-semibold text-archive-parchment transition hover:border-archive-gold hover:text-archive-gold"
                            >
                                Discover Deities
                            </Link>
                        </div>
                    </section>
                ) : (
                    /* Saved Entries */
                    <section className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {favorites.map((favorite) => (
                            <article
                                key={favorite.favorite_id}
                                className="group overflow-hidden rounded-lg border border-archive-bronze/50 bg-archive-panel transition duration-300 hover:-translate-y-1 hover:border-archive-gold/70"
                            >
                                {/* Artwork */}
                                <Link
                                    href={`/entries/${favorite.wikidata_id}`}
                                    className="block"
                                >
                                    <div className="relative flex aspect-square items-center justify-center overflow-hidden bg-archive-night">
                                        {favorite.image ? (
                                            <img
                                                src={favorite.image}
                                                alt={favorite.name}
                                                loading="lazy"
                                                className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                                            />
                                        ) : (
                                            <span className="font-serif-display text-7xl text-archive-bronze/50">
                                                {favorite.name.charAt(0).toUpperCase()}
                                            </span>
                                        )}

                                        <span className="absolute left-4 top-4 rounded-sm border border-archive-gold/50 bg-archive-night/90 px-3 py-1 font-sans text-[10px] font-semibold uppercase tracking-widest text-archive-gold">
                                            {favorite.category}
                                        </span>
                                    </div>
                                </Link>

                                {/* Card Details */}
                                <div className="p-5">
                                    <Link
                                        href={`/entries/${favorite.wikidata_id}`}
                                        className="font-serif-display text-xl font-semibold text-archive-gold transition hover:text-archive-parchment"
                                    >
                                        {favorite.name}
                                    </Link>

                                    {favorite.culture && (
                                        <p className="mt-2 font-sans text-xs uppercase tracking-widest text-archive-bronze">
                                            {favorite.culture}
                                        </p>
                                    )}

                                    <p className="mt-4 line-clamp-3 font-sans text-sm leading-6 text-archive-parchment/70">
                                        {favorite.description ??
                                            'No description is available for this entry yet.'}
                                    </p>

                                    {/* Personal Note */}
                                    <div className="mt-5 rounded-md border border-archive-bronze/40 bg-archive-night p-4">
                                        <p className="font-sans text-[10px] font-semibold uppercase tracking-widest text-archive-bronze">
                                            Personal Note
                                        </p>

                                        <p className="mt-2 font-sans text-sm leading-6 text-archive-parchment/80">
                                            {favorite.personal_note ||
                                                'No personal note added yet.'}
                                        </p>
                                    </div>

                                    {/* Actions - Visual Only */}
                                    <div className="mt-5 flex items-center justify-between gap-3 border-t border-archive-bronze/40 pt-4">
                                        <Link
                                            href={`/entries/${favorite.wikidata_id}`}
                                            className="font-sans text-xs font-semibold uppercase tracking-wider text-archive-gold transition hover:text-archive-parchment"
                                        >
                                            View Legend →
                                        </Link>

                                        <button
                                            type="button"
                                            disabled
                                            title="Remove will be enabled after backend integration."
                                            className="cursor-not-allowed font-sans text-xs text-red-400/50"
                                        >
                                            Remove
                                        </button>
                                    </div>
                                </div>
                            </article>
                        ))}
                    </section>
                )}
            </div>
        </MythosLayout>
    );
}
