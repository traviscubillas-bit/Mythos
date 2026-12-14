import type { Entry } from '@/types/mythos';
import EntryCard from './entry-card';

type Props = {
    entries: Entry[];
    loading?: boolean;
    error?: string | null;
};

export default function EntryGrid({
    entries,
    loading = false,
    error = null,
}: Props) {
    if (loading) {
        return (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {[1, 2, 3].map((n) => (
                    <div
                        key={n}
                        className="h-72 animate-pulse rounded-lg bg-archive-panel"
                    />
                ))}
            </div>
        );
    }

    if (error) {
        return (
            <p className="rounded-lg border border-archive-bronze p-6 text-center">
                {error}
            </p>
        );
    }

    if (entries.length === 0) {
        return (
            <p className="rounded-lg border border-archive-bronze p-6 text-center">
                No entries found.
            </p>
        );
    }

    return (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {entries.map((entry) => (
                <EntryCard key={entry.id} entry={entry} />
            ))}
        </div>
    );
}
