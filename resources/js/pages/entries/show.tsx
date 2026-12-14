import { Head } from '@inertiajs/react';
import MythosLayout from '@/layouts/mythos-layout';
import type { Entry } from '@/types/mythos';

export default function EntryShow({ entry }: { entry: Entry }) {
    return (
        <MythosLayout>
            <Head title={entry.name} />
            <article className="rounded-lg border border-archive-bronze bg-archive-panel p-6">
                <h1 className="font-serif-display text-3xl text-archive-gold">
                    {entry.name}
                </h1>
                {entry.culture && (
                    <p className="mt-2 text-sm text-archive-bronze">
                        {entry.culture}
                    </p>
                )}
                <p className="mt-4 text-archive-parchment">
                    {entry.description ?? 'No description available yet.'}
                </p>
            </article>
        </MythosLayout>
    );
}
