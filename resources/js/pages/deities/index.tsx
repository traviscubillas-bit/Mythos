import { Head } from '@inertiajs/react';
import EntryGrid from '@/components/mythos/entry-grid';
import SectionIntro from '@/components/mythos/section-intro';
import MythosLayout from '@/layouts/mythos-layout';
import type { Entry, Paginated } from '@/types/mythos';

type Props = {
    entries: Paginated<Entry>;
    search?: string;
};

export default function DeitiesIndex({ entries, search = '' }: Props) {
    return (
        <MythosLayout>
            <Head title="Deities" />

            <SectionIntro
                title="Gods and Goddesses"
                subtitle="Divine figures across cultures"
                text="Explore the deities found in mythological traditions."
            />

            <EntryGrid
                entries={entries}
                search={search}
                searchBasePath="/deities"
                searchable
                searchPlaceholder="Search gods and goddesses"
            />
        </MythosLayout>
    );
}
