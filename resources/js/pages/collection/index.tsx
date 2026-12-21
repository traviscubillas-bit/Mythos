import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';
import MythosLayout from '@/layouts/mythos-layout';
import type { Favorite } from '@/types/mythos';

type Props = {
    favorites: Favorite[];
};

export default function CollectionIndex({ favorites }: Props) {
    const [failedImageUrls, setFailedImageUrls] = useState<string[]>([]);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [note, setNote] = useState('');

    const startEditing = (favorite: Favorite) => {
        setEditingId(favorite.favorite_id);
        setNote(favorite.personal_note ?? '');
    };

    const saveNote = (favoriteId: number) => {
        router.patch(
            `/collection/${favoriteId}`,
            { personal_note: note.trim() || null },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setEditingId(null);
                    setNote('');
                },
            },
        );
    };

    const removeFavorite = (favoriteId: number) => {
        if (
            !window.confirm(
                'Are you sure you want to remove this legend from your collection?',
            )
        ) {
            return;
        }

        router.delete(`/collection/${favoriteId}`, {
            preserveScroll: true,
        });
    };

    return (
        <MythosLayout>
            <Head title="My Collection | Mythos" />

            <div className="py-8 sm:py-12">
                <section className="mb-10">
                    <p className="font-sans text-xs font-semibold tracking-[0.3em] text-archive-bronze uppercase">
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

                <div className="mb-8 flex items-center justify-between border-b border-archive-bronze/40 pb-4">
                    <h2 className="font-serif-display text-lg text-archive-parchment">
                        Preserved Legends
                    </h2>

                    <span className="font-sans text-xs tracking-widest text-archive-bronze uppercase">
                        {favorites.length}{' '}
                        {favorites.length === 1 ? 'Entry' : 'Entries'}
                    </span>
                </div>

                {favorites.length === 0 ? (
                    <section className="rounded-xl border border-archive-bronze/50 bg-archive-panel px-6 py-16 text-center sm:px-12">
                        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full border border-archive-gold/40 bg-archive-night">
                            <span className="font-serif-display text-4xl text-archive-gold">
                                M
                            </span>
                        </div>

                        <p className="mt-8 font-sans text-xs font-semibold tracking-[0.3em] text-archive-bronze uppercase">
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
                                className="rounded-sm border border-archive-gold bg-archive-gold px-6 py-3 font-sans text-sm font-semibold text-archive-night transition hover:border-archive-parchment hover:bg-archive-parchment"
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
                    <section className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {favorites.map((favorite) => (
                            <article
                                key={favorite.favorite_id}
                                className="group overflow-hidden rounded-lg border border-archive-bronze/50 bg-archive-panel transition duration-300 hover:-translate-y-1 hover:border-archive-gold/70"
                            >
                                <Link
                                    href={`/entries/${favorite.wikidata_id}`}
                                    className="block"
                                >
                                    <div className="relative flex aspect-square items-center justify-center overflow-hidden bg-archive-night">
                                        {favorite.image &&
                                        !failedImageUrls.includes(
                                            favorite.image,
                                        ) ? (
                                            <img
                                                src={favorite.image}
                                                alt={favorite.name}
                                                loading="lazy"
                                                onError={() => {
                                                    const failedImageUrl =
                                                        favorite.image;

                                                    if (failedImageUrl) {
                                                        setFailedImageUrls(
                                                            (failed) =>
                                                                failed.includes(
                                                                    failedImageUrl,
                                                                )
                                                                    ? failed
                                                                    : [
                                                                          ...failed,
                                                                          failedImageUrl,
                                                                      ],
                                                        );
                                                    }
                                                }}
                                                className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                                            />
                                        ) : (
                                            <span className="font-serif-display text-7xl text-archive-bronze/50">
                                                {favorite.name
                                                    .charAt(0)
                                                    .toUpperCase()}
                                            </span>
                                        )}

                                        <span className="absolute top-4 left-4 rounded-sm border border-archive-gold/50 bg-archive-night/90 px-3 py-1 font-sans text-[10px] font-semibold tracking-widest text-archive-gold uppercase">
                                            {favorite.category}
                                        </span>
                                    </div>
                                </Link>

                                <div className="p-5">
                                    <Link
                                        href={`/entries/${favorite.wikidata_id}`}
                                        className="font-serif-display text-xl font-semibold text-archive-gold transition hover:text-archive-parchment"
                                    >
                                        {favorite.name}
                                    </Link>

                                    {favorite.culture && (
                                        <p className="mt-2 font-sans text-xs tracking-widest text-archive-bronze uppercase">
                                            {favorite.culture}
                                        </p>
                                    )}

                                    <p className="mt-4 line-clamp-3 font-sans text-sm leading-6 text-archive-parchment/70">
                                        {favorite.description ??
                                            'No description is available for this entry yet.'}
                                    </p>

                                    <div className="mt-5 rounded-md border border-archive-bronze/40 bg-archive-night p-4">
                                        <p className="font-sans text-[10px] font-semibold tracking-widest text-archive-bronze uppercase">
                                            Personal Note
                                        </p>

                                        {editingId === favorite.favorite_id ? (
                                            <>
                                                <textarea
                                                    value={note}
                                                    onChange={(event) =>
                                                        setNote(
                                                            event.target.value,
                                                        )
                                                    }
                                                    maxLength={5000}
                                                    rows={4}
                                                    placeholder="Write your personal note..."
                                                    className="mt-3 w-full resize-y rounded-sm border border-archive-bronze/50 bg-archive-panel p-3 font-sans text-sm leading-6 text-archive-parchment outline-none focus:border-archive-gold"
                                                />

                                                <p className="mt-1 text-right font-sans text-xs text-archive-bronze">
                                                    {note.length}/5000
                                                </p>

                                                <div className="mt-3 flex gap-3">
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            saveNote(
                                                                favorite.favorite_id,
                                                            )
                                                        }
                                                        disabled={
                                                            note.length > 5000
                                                        }
                                                        className="rounded-sm border border-archive-gold bg-archive-gold px-4 py-2 font-sans text-xs font-semibold text-archive-night transition hover:bg-archive-parchment disabled:cursor-not-allowed disabled:opacity-50"
                                                    >
                                                        Save Note
                                                    </button>

                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            setEditingId(null);
                                                            setNote('');
                                                        }}
                                                        className="font-sans text-xs text-archive-parchment/60 transition hover:text-archive-parchment"
                                                    >
                                                        Cancel
                                                    </button>
                                                </div>
                                            </>
                                        ) : (
                                            <>
                                                <p className="mt-2 font-sans text-sm leading-6 break-words whitespace-pre-wrap text-archive-parchment/80">
                                                    {favorite.personal_note ||
                                                        'No personal note added yet.'}
                                                </p>

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        startEditing(favorite)
                                                    }
                                                    className="mt-3 font-sans text-xs font-semibold tracking-wider text-archive-gold uppercase transition hover:text-archive-parchment"
                                                >
                                                    {favorite.personal_note
                                                        ? 'Edit Note'
                                                        : 'Add Note'}
                                                </button>
                                            </>
                                        )}
                                    </div>

                                    <div className="mt-5 flex items-center justify-between gap-3 border-t border-archive-bronze/40 pt-4">
                                        <Link
                                            href={`/entries/${favorite.wikidata_id}`}
                                            className="font-sans text-xs font-semibold tracking-wider text-archive-gold uppercase transition hover:text-archive-parchment"
                                        >
                                            View Legend →
                                        </Link>

                                        <button
                                            type="button"
                                            onClick={() =>
                                                removeFavorite(
                                                    favorite.favorite_id,
                                                )
                                            }
                                            className="font-sans text-xs text-red-400 transition hover:text-red-300"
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
