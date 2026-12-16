import { Head, Link } from '@inertiajs/react';
import MythosLayout from '@/layouts/mythos-layout';

const categories = [
    {
        href: '/creatures',
        title: 'Creatures',
        tagline: 'Beings Beyond the Ordinary',
        text: 'Dragons, phoenixes, griffins, and mermaids from stories around the world.',
    },
    {
        href: '/deities',
        title: 'Gods and Goddesses',
        tagline: 'The Divine and the Powerful',
        text: 'Zeus, Athena, Odin, Ra, and the deities who ruled the old worlds.',
    },
    {
        href: '/heroes',
        title: 'Heroes',
        tagline: 'Legends That Shaped Stories',
        text: 'Hercules, Perseus, Gilgamesh, King Arthur, and other legendary figures.',
    },
];

const featured = [
    {
        href: '/creatures',
        name: 'Dragon',
        category: 'Creatures',
        culture: 'Many cultures',
        text: 'A powerful serpent-like beast that appears in legends across the world.',
    },
    {
        href: '/deities',
        name: 'Athena',
        category: 'Gods and Goddesses',
        culture: 'Greek',
        text: 'The goddess of wisdom and strategy in Greek mythology.',
    },
    {
        href: '/heroes',
        name: 'Gilgamesh',
        category: 'Heroes',
        culture: 'Mesopotamian',
        text: 'A legendary king whose adventures are told in one of the oldest known stories.',
    },
];

export default function Welcome() {
    return (
        <MythosLayout>
            <Head title="Mythos" />

            <section className="py-12 text-center sm:py-20">
                <p className="font-sans text-xs font-semibold tracking-[0.25em] text-archive-bronze uppercase">
                    Enter the World of Mythos
                </p>
                <h1 className="mt-4 font-serif-display text-5xl font-semibold tracking-wider text-archive-gold sm:text-6xl md:text-7xl">
                    Mythos
                </h1>
                <p className="mx-auto mt-6 max-w-2xl font-sans text-base leading-8 text-archive-parchment/90 sm:text-lg">
                    Myths are the oldest stories people have told. Discover
                    legendary creatures, powerful gods, and heroes from many
                    cultures in one digital archive.
                </p>
                <a
                    href="#categories"
                    className="mt-8 inline-block rounded border border-archive-gold bg-archive-gold px-8 py-3 font-medium text-archive-night transition hover:bg-transparent hover:text-archive-gold"
                >
                    Explore
                </a>
            </section>

            <section id="categories" className="scroll-mt-8 py-12">
                <h2 className="font-serif-display text-2xl font-semibold tracking-wide text-archive-gold sm:text-3xl">
                    Choose Your Path
                </h2>
                <p className="mt-3 max-w-2xl font-sans text-base leading-7 text-archive-parchment/80">
                    Three realms are waiting. Start with the one that calls to
                    you.
                </p>
                <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {categories.map((item) => (
                        <Link
                            key={item.href}
                            href={item.href}
                            className="block rounded-lg border border-archive-bronze bg-archive-panel p-6 transition hover:border-archive-gold"
                        >
                            <p className="font-sans text-xs font-semibold tracking-widest text-archive-bronze uppercase">
                                {item.tagline}
                            </p>
                            <h3 className="mt-3 font-serif-display text-xl font-semibold tracking-wide text-archive-gold sm:text-2xl">
                                {item.title}
                            </h3>
                            <p className="mt-3 font-sans text-sm leading-7 text-archive-parchment/80">
                                {item.text}
                            </p>
                        </Link>
                    ))}
                </div>
            </section>

            <section className="py-12">
                <h2 className="font-serif-display text-2xl font-semibold tracking-wide text-archive-gold sm:text-3xl">
                    A Glimpse of the Archive
                </h2>
                <p className="mt-3 max-w-2xl font-sans text-base leading-7 text-archive-parchment/80">
                    A few names you will meet along the way.
                </p>
                <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {featured.map((item) => (
                        <Link
                            key={item.name}
                            href={item.href}
                            className="block rounded-lg border border-archive-bronze bg-archive-panel p-6 transition hover:border-archive-gold"
                        >
                            <p className="text-xs text-archive-bronze">
                                {item.category} · {item.culture}
                            </p>
                            <h3 className="mt-3 font-serif-display text-xl font-semibold tracking-wide text-archive-gold">
                                {item.name}
                            </h3>
                            <p className="mt-3 font-sans text-sm leading-7 text-archive-parchment/80">
                                {item.text}
                            </p>
                        </Link>
                    ))}
                </div>
            </section>

            <section className="py-12">
                <div className="rounded-lg border border-archive-bronze p-6 sm:p-10">
                    <h2 className="font-serif-display text-2xl font-semibold tracking-wide text-archive-gold sm:text-3xl">
                        About Mythos
                    </h2>
                    <p className="mt-4 max-w-3xl font-sans text-base leading-8 text-archive-parchment/90">
                        Mythos is a digital mythology archive. Browse entries
                        from different cultures, read their descriptions, and
                        see their images when they are available. Create an
                        account to save entries to your own collection and add
                        personal notes.
                    </p>
                </div>
            </section>
        </MythosLayout>
    );
}