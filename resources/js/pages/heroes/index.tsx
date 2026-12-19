
import { Head } from '@inertiajs/react';
import EntryGrid from '@/components/mythos/entry-grid';
import SectionIntro from '@/components/mythos/section-intro';
import MythosLayout from '@/layouts/mythos-layout';
import type { Entry } from '@/types/mythos';

type Props = {
    entries: Entry[];
};

export default function HeroesIndex({ entries }: Props) {
    return (
        <MythosLayout>
            <Head title="Heroes" />

            <SectionIntro
                title="Heroes"
                subtitle="Champions of myth and legend"
                text="Discover the heroes whose stories have endured across generations."
            />

            <EntryGrid
                entries={entries ?? []}
                searchable
                searchPlaceholder="Search heroes"
            />
        </MythosLayout>
    );
}
