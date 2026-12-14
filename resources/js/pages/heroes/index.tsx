import { Head } from '@inertiajs/react';
import EntryGrid from '@/components/mythos/entry-grid';
import SectionIntro from '@/components/mythos/section-intro';
import MythosLayout from '@/layouts/mythos-layout';

export default function HeroesIndex() {
    return (
        <MythosLayout>
            <Head title="Heroes" />
            <SectionIntro
                title="Heroes"
                subtitle="Champions of myth and legend"
                text="Discover the heroes whose stories have endured across generations."
            />
            <EntryGrid entries={[]} />
        </MythosLayout>
    );
}
