import { Head } from '@inertiajs/react';
import EntryGrid from '@/components/mythos/entry-grid';
import SectionIntro from '@/components/mythos/section-intro';
import MythosLayout from '@/layouts/mythos-layout';
import type { Entry, Paginated } from '@/types/mythos';

type Props = {
    entries: Paginated<Entry>;
    search?: string;
};

export default function CreaturesIndex({ entries, search = '' }: Props) {
    return (
        <MythosLayout>
            <Head title="Creatures" />

            <SectionIntro
                title="Creatures"
                subtitle="Beings Beyond the Ordinary"
                text="Dragons, phoenixes, and other legendary beasts appear in the stories of many cultures."
            />

            <EntryGrid
                entries={entries}
                search={search}
                searchBasePath="/creatures"
                searchable
                searchPlaceholder="Search creatures"
            />
        </MythosLayout>
    );
}
