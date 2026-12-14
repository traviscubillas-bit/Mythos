import { Head } from '@inertiajs/react';
import EntryGrid from '@/components/mythos/entry-grid';
import SectionIntro from '@/components/mythos/section-intro';
import MythosLayout from '@/layouts/mythos-layout';

export default function DeitiesIndex() {
    return (
        <MythosLayout>
            <Head title="Deities" />
            <SectionIntro
                title="Gods and Goddesses"
                subtitle="Divine figures across cultures"
                text="Explore the deities found in mythological traditions."
            />
            <EntryGrid entries={[]} />
        </MythosLayout>
    );
}
