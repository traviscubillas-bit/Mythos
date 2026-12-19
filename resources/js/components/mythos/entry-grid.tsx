import { useMemo, useState } from 'react';
import type { Entry } from '@/types/mythos';
import EntryCard from './entry-card';
import SearchBar from './search-bar';

type Props = {
    entries: Entry[];
    loading?: boolean;
    error?: string | null;
    searchable?: boolean;
    searchPlaceholder?: string;
};

// Lowercase and strip accents so "Hermes" also finds "Hérmes".
const normalize = (text: string) =>
    text
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase();

export default function EntryGrid({
    entries,
    loading = false,
    error = null,
    searchable = false,
    searchPlaceholder = 'Search the archive',
}: Props) {
    const [query, setQuery] = useState('');

    const visibleEntries = useMemo(() => {
        const terms = normalize(query).split(/\s+/).filter(Boolean);

        if (terms.length === 0) return entries;

        return entries.filter((entry) => {
            const haystack = normalize(
                `${entry.name} ${entry.culture ?? ''} ${entry.description ?? ''}`,
            );

            return terms.every((term) => haystack.includes(term));
        });
    }, [entries, query]);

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

    if (entries.length === 0) {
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
                        resultCount={visibleEntries.length}
                    />
                </div>
            )}

            {visibleEntries.length === 0 ? (
                <p className="border border-archive-bronze/60 p-8 text-center font-serif-display text-xl text-archive-parchment/80 italic">
                    Nothing in this hall matches your search.
                </p>
            ) : (
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {visibleEntries.map((entry) => (
                        <EntryCard key={entry.id} entry={entry} />
                    ))}
                </div>
            )}
        </div>
    );
}
