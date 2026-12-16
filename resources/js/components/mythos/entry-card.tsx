
import { Link } from '@inertiajs/react';
import type { Entry } from '@/types/mythos';

export default function EntryCard({ entry }: { entry: Entry }) {
    return (
        <Link
            href={`/entries/${entry.id}`}
            className="group block overflow-hidden rounded-xl border border-archive-bronze/60 bg-archive-panel transition-all duration-300 hover:-translate-y-1 hover:border-archive-gold hover:shadow-lg hover:shadow-black/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-archive-gold"
        >
            {/* Image */}
            <div className="relative h-56 overflow-hidden bg-archive-night">
                {entry.image ? (
                    <img
                        src={entry.image}
                        alt={entry.name}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                ) : (
                    <div className="flex h-full items-center justify-center">
                        <span className="font-serif-display text-5xl text-archive-bronze/50">
                            {entry.name.charAt(0)}
                        </span>
                    </div>
                )}

                {/* Dark image overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-archive-night/80 via-transparent to-transparent" />

                {/* Category label */}
                <span className="absolute bottom-3 left-3 rounded border border-archive-gold/40 bg-archive-night/80 px-3 py-1 text-xs uppercase tracking-wider text-archive-gold">
                    {entry.category}
                </span>
            </div>

            {/* Entry information */}
            <div className="p-5">
                <div className="flex items-center justify-between gap-2">
                    <h3 className="font-serif-display text-xl text-archive-gold transition-colors group-hover:text-archive-parchment">
                        {entry.name}
                    </h3>

                    <span className="text-archive-bronze transition-transform group-hover:translate-x-1">
                        →
                    </span>
                </div>

                {entry.culture && (
                    <p className="mt-2 text-xs uppercase tracking-wider text-archive-bronze">
                        {entry.culture}
                    </p>
                )}

                <p className="mt-3 line-clamp-3 text-sm leading-6 text-archive-parchment/80">
                    {entry.description ?? 'No description available yet.'}
                </p>

                <p className="mt-5 text-xs font-semibold uppercase tracking-widest text-archive-gold">
                    Discover Legend
                </p>
            </div>
        </Link>
    );
}