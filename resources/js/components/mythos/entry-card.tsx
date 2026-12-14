import { Link } from '@inertiajs/react';
import type { Entry } from '@/types/mythos';

export default function EntryCard({ entry }: { entry: Entry }) {
    return (
        <Link
            href={`/${entry.category}/${entry.id}`}
            className="block overflow-hidden rounded-lg border border-archive-bronze bg-archive-panel transition hover:border-archive-gold"
        >
            <div className="flex h-48 items-center justify-center bg-archive-night">
                {entry.image ? (
                    <img
                        src={entry.image}
                        alt={entry.name}
                        className="h-full w-full object-cover"
                    />
                ) : (
                    <span className="text-sm text-archive-bronze">
                        No image available
                    </span>
                )}
            </div>
            <div className="p-4">
                <h3 className="font-serif-display text-lg text-archive-gold">
                    {entry.name}
                </h3>
                {entry.culture && (
                    <p className="text-xs text-archive-bronze">
                        {entry.culture}
                    </p>
                )}
                <p className="mt-2 line-clamp-3 text-sm text-archive-parchment">
                    {entry.description ?? 'No description available yet.'}
                </p>
            </div>
        </Link>
    );
}
