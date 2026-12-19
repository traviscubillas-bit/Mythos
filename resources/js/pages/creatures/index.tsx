import { Head } from '@inertiajs/react';
import EntryGrid from '@/components/mythos/entry-grid';
import SectionIntro from '@/components/mythos/section-intro';
import MythosLayout from '@/layouts/mythos-layout';
import type { Entry } from '@/types/mythos';

type Props = {
    entries: Entry[];
};

export default function CreaturesIndex({ entries }: Props) {
    return (
        <MythosLayout>
            <Head title="Creatures" />

            <SectionIntro
                title="Creatures"
                subtitle="Beings Beyond the Ordinary"
                text="Dragons, phoenixes, and other legendary beasts appear in the stories of many cultures."
            />

            <EntryGrid
                entries={entries ?? []}
                searchable
                searchPlaceholder="Search creatures"
            />
        </MythosLayout>
    );
}
