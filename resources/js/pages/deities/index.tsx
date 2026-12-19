
import { Head } from '@inertiajs/react';
import EntryGrid from '@/components/mythos/entry-grid';
import SectionIntro from '@/components/mythos/section-intro';
import MythosLayout from '@/layouts/mythos-layout';
import type { Entry } from '@/types/mythos';

type Props = {
    entries: Entry[];
};

export default function DeitiesIndex({ entries }: Props) {
    return (
        <MythosLayout>
            <Head title="Deities" />

            <SectionIntro
                title="Gods and Goddesses"
                subtitle="Divine figures across cultures"
                text="Explore the deities found in mythological traditions."
            />

            <EntryGrid
                entries={entries ?? []}
                searchable
                searchPlaceholder="Search gods and goddesses"
            />
        </MythosLayout>
    );
}
