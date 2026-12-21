import { Link, router } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import type { Entry, Paginated } from '@/types/mythos';
import EntryCard from './entry-card';
import SearchBar from './search-bar';

type Props = {
    entries: Paginated<Entry>;
    search?: string;
    searchBasePath: string;
    loading?: boolean;
    error?: string | null;
    searchable?: boolean;
    searchPlaceholder?: string;
};

export default function EntryGrid({
    entries,
    search = '',
    searchBasePath,
    loading = false,
    error = null,
    searchable = false,
    searchPlaceholder = 'Search the archive',
}: Props) {
    const [query, setQuery] = useState(search);

    useEffect(() => {
        if (query === search) return;

        const timeout = window.setTimeout(() => {
            router.get(
                searchBasePath,
                { search: query, page: 1 },
                {
                    preserveState: true,
                    preserveScroll: true,
                    replace: true,
                },
            );
        }, 300);

        return () => window.clearTimeout(timeout);
    }, [query, search, searchBasePath]);

    if (loading) {
        return (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {[1, 2, 3].map((n) => (
                    <div
                        key={n}
                        className="h-72 animate-pulse bg-archive-panel"
                    />
                ))}
            </div>
        );
    }

    if (error) {
        return (
            <p className="border border-archive-bronze p-6 text-center">
                {error}
            </p>
        );
    }

    if (entries.data.length === 0 && search === '') {
        return (
            <p className="border border-archive-bronze p-6 text-center">
                No entries found.
            </p>
        );
    }

    return (
        <div>
            {searchable && (
                <div className="mb-10">
                    <SearchBar
                        value={query}
                        onChange={setQuery}
                        placeholder={searchPlaceholder}
                        resultCount={entries.meta.total}
                    />
                </div>
            )}

            {entries.data.length === 0 ? (
                <p className="border border-archive-bronze/60 p-8 text-center font-serif-display text-xl text-archive-parchment/80 italic">
                    Nothing in this hall matches your search.
                </p>
            ) : (
                <>
                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {entries.data.map((entry) => (
                            <EntryCard key={entry.id} entry={entry} />
                        ))}
                    </div>

                    {entries.meta.last_page > 1 && (
                        <nav
                            aria-label="Archive pagination"
                            className="mt-10 flex flex-wrap items-center justify-center gap-2"
                        >
                            {entries.links.prev ? (
                                <Link
                                    href={entries.links.prev}
                                    preserveScroll
                                    className="border border-archive-bronze px-4 py-2 text-sm text-archive-gold transition hover:border-archive-gold"
                                >
                                    Previous
                                </Link>
                            ) : (
                                <span className="border border-archive-bronze/40 px-4 py-2 text-sm text-archive-parchment/40">
                                    Previous
                                </span>
                            )}

                            <span className="px-3 font-sans text-xs tracking-wider text-archive-parchment/70">
                                Page {entries.meta.current_page} of{' '}
                                {entries.meta.last_page}
                            </span>

                            {entries.links.next ? (
                                <Link
                                    href={entries.links.next}
                                    preserveScroll
                                    className="border border-archive-bronze px-4 py-2 text-sm text-archive-gold transition hover:border-archive-gold"
                                >
                                    Next
                                </Link>
                            ) : (
                                <span className="border border-archive-bronze/40 px-4 py-2 text-sm text-archive-parchment/40">
                                    Next
                                </span>
                            )}
                        </nav>
                    )}
                </>
            )}
        </div>
    );
}
