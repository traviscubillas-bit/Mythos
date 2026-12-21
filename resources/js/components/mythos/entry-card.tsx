import { Link } from '@inertiajs/react';
import { useState } from 'react';
import type { Entry } from '@/types/mythos';
import HallSymbol, { hallColor } from './hall-symbol';
import type { HallKind } from './hall-symbol';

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

export default function EntryCard({ entry }: { entry: Entry }) {
    const [failedImageUrls, setFailedImageUrls] = useState<string[]>([]);

    const kind = kindFor(entry.category);
    const color = hallColor[kind];
    const imageUrl =
        [entry.thumbnail_url, entry.image].find(
            (url): url is string =>
                typeof url === 'string' &&
                url !== '' &&
                !failedImageUrls.includes(url),
        ) ?? null;
    const hasImage = imageUrl !== null;

    return (
        <Link
            href={`/entries/${entry.id}`}
            className="group block overflow-hidden border bg-archive-panel transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-black/30 focus-visible:ring-2 focus-visible:ring-archive-gold focus-visible:outline-none"
            style={{ borderColor: `${color}55` }}
        >
            <div className="relative h-56 overflow-hidden bg-archive-night">
                {hasImage ? (
                    <img
                        src={imageUrl ?? ''}
                        alt={entry.name}
                        loading="lazy"
                        onError={() => {
                            if (imageUrl !== null) {
                                setFailedImageUrls((failed) => [
                                    ...failed,
                                    imageUrl,
                                ]);
                            }
                        }}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                ) : (
                    <div
                        className="flex h-full flex-col items-center justify-center gap-3"
                        style={{
                            background: `radial-gradient(circle at 50% 35%, ${color}22, #1c1a24 70%)`,
                        }}
                    >
                        <span className="font-serif-display text-7xl leading-none text-archive-gold">
                            {entry.name.charAt(0).toUpperCase()}
                        </span>

                        <HallSymbol kind={kind} className="h-8 w-8" />

                        {entry.culture && (
                            <span className="px-4 text-center label-caps text-archive-parchment/70">
                                {entry.culture}
                            </span>
                        )}
                    </div>
                )}

                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-archive-night/70 via-transparent to-transparent" />
            </div>

            <div className="p-5">
                <p className="label-caps" style={{ color }}>
                    {singular[kind]}
                    {entry.culture ? ` · ${entry.culture}` : ''}
                </p>

                <div className="mt-2 flex items-center justify-between gap-2">
                    <h3 className="font-serif-display text-2xl text-archive-parchment transition-colors group-hover:text-archive-gold">
                        {entry.name}
                    </h3>

                    <span className="text-archive-bronze transition-transform group-hover:translate-x-1">
                        →
                    </span>
                </div>

                <p className="mt-3 line-clamp-3 text-sm leading-6 text-archive-parchment/75">
                    {entry.description ?? 'No description available yet.'}
                </p>
            </div>
        </Link>
    );
}
