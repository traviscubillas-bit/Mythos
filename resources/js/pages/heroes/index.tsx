import { Head } from '@inertiajs/react';
import EntryGrid from '@/components/mythos/entry-grid';
import SectionIntro from '@/components/mythos/section-intro';
import MythosLayout from '@/layouts/mythos-layout';
import type { Entry, Paginated } from '@/types/mythos';

type Props = {
    entries: Paginated<Entry>;
    search?: string;
};

export default function HeroesIndex({ entries, search = '' }: Props) {
    return (
        <MythosLayout>
            <Head title="Heroes" />

            <SectionIntro
                title="Heroes"
                subtitle="Champions of myth and legend"
                text="Discover the heroes whose stories have endured across generations."
            />

            <EntryGrid
                entries={entries}
                search={search}
                searchBasePath="/heroes"
                searchable
                searchPlaceholder="Search heroes"
            />
        </MythosLayout>
    );
}
