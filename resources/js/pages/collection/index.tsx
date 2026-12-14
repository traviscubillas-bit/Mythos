import { Head } from '@inertiajs/react';
import EntryGrid from '@/components/mythos/entry-grid';
import SectionIntro from '@/components/mythos/section-intro';
import MythosLayout from '@/layouts/mythos-layout';

export default function CollectionIndex() {
    return (
        <MythosLayout>
            <Head title="My Collection" />
            <SectionIntro
                title="My Collection"
                subtitle="Your saved mythology"
                text="Entries you save will appear here."
            />
            <EntryGrid entries={[]} />
        </MythosLayout>
    );
}
