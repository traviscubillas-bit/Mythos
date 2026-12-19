import { Head, Link } from '@inertiajs/react';
import MythosLayout from '@/layouts/mythos-layout';

const categories = [
    {
        href: '/creatures',
        title: 'Creatures',
        tagline: 'Beings Beyond the Ordinary',
        text: 'Dragons, phoenixes, griffins, and mermaids from stories around the world.',
        image: '/images/creatures/dragon.png',
        label: 'Explore Creatures',
    },
    {
        href: '/deities',
        title: 'Gods and Goddesses',
        tagline: 'The Divine and the Powerful',
        text: 'Zeus, Athena, Odin, Ra, and the deities who ruled the old worlds.',
        image: '/images/deities/zeus.png',
        label: 'Discover the Divine',
    },
    {
        href: '/heroes',
        title: 'Heroes',
        tagline: 'Legends That Shaped Stories',
        text: 'Hercules, Perseus, Gilgamesh, King Arthur, and other legendary figures.',
        image: '/images/heroes/gilgamesh.png',
        label: 'Meet the Heroes',
    },
];

const featured = [
    {
        href: '/creatures',
        name: 'Dragon',
        category: 'Creatures',
        culture: 'Many cultures',
        text: 'A powerful serpent-like beast that appears in legends across the world.',
        image: '/images/creatures/dragon.png',
    },
    {
        href: '/deities',
        name: 'Athena',
        category: 'Gods and Goddesses',
        culture: 'Greek',
        text: 'The goddess of wisdom and strategy in Greek mythology.',
        image: null,
    },
    {
        href: '/heroes',
        name: 'Gilgamesh',
        category: 'Heroes',
        culture: 'Mesopotamian',
        text: 'A legendary king whose adventures are told in one of the oldest known stories.',
        image: '/images/heroes/gilgamesh.png',
    },
];

export default function Welcome() {
    return (
        <MythosLayout>
            <Head title="Mythos | The Mythology Archive" />

            <div className="space-y-20 pb-16 sm:space-y-28">

                {/* HERO SECTION */}
                <section
                    className="relative isolate flex min-h-[520px] items-center justify-center overflow-hidden rounded-b-xl border-b border-archive-bronze/40 bg-archive-night bg-cover bg-center px-6 py-24 text-center sm:min-h-[600px]"
                    style={{
                        backgroundImage:
                            "linear-gradient(rgba(20,18,26,0.72), rgba(20,18,26,0.94)), url('/images/background/ancient-temple.png')",
                    }}
                >
                    <div className="relative z-10 mx-auto max-w-4xl">
                        <p className="font-sans text-xs font-semibold tracking-[0.4em] text-archive-gold uppercase sm:text-sm">
                            An Archive of Ancient Legends
                        </p>

                        <div className="mx-auto mt-6 h-px w-24 bg-archive-gold/70" />

                        <h1 className="mt-8 font-serif-display text-6xl font-bold tracking-[0.12em] text-archive-gold sm:text-7xl md:text-8xl">
                            MYTHOS
                        </h1>

                        <p className="mt-6 font-serif-display text-lg tracking-wide text-archive-parchment sm:text-2xl">
                            Where Legends Live Forever
                        </p>

                        <p className="mx-auto mt-6 max-w-2xl font-sans text-sm leading-8 text-archive-parchment/80 sm:text-base md:text-lg">
                            Step into a world of ancient stories. Discover
                            legendary creatures, powerful gods, and heroes
                            whose tales have echoed across generations.
                        </p>

                        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
                            <a
                                href="#categories"
                                className="border border-archive-gold bg-archive-gold px-8 py-3 font-sans text-xs font-bold tracking-[0.2em] text-archive-night uppercase transition hover:bg-transparent hover:text-archive-gold"
                            >
                                Explore the Archive
                            </a>

                            <Link
                                href="/register"
                                className="border border-archive-bronze/80 bg-archive-night/40 px-8 py-3 font-sans text-xs font-bold tracking-[0.2em] text-archive-parchment uppercase transition hover:border-archive-gold hover:text-archive-gold"
                            >
                                Join the Archive
                            </Link>
                        </div>
                    </div>

                    <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-archive-night to-transparent" />
                </section>

                {/* CATEGORY SECTION */}
                <section id="categories" className="scroll-mt-8">
                    <div className="text-center">
                        <p className="font-sans text-xs font-semibold tracking-[0.3em] text-archive-bronze uppercase">
                            Explore the Unknown
                        </p>

                        <h2 className="mt-3 font-serif-display text-3xl font-semibold tracking-wide text-archive-gold sm:text-4xl">
                            Choose Your Path
                        </h2>

                        <p className="mx-auto mt-4 max-w-2xl font-sans text-sm leading-7 text-archive-parchment/70 sm:text-base">
                            Three realms are waiting. Discover the beings,
                            deities, and legendary heroes of ancient worlds.
                        </p>
                    </div>

                    <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {categories.map((item) => (
                            <Link
                                key={item.href}
                                href={item.href}
                                className="group overflow-hidden border border-archive-bronze/50 bg-archive-panel transition duration-300 hover:-translate-y-1 hover:border-archive-gold hover:shadow-xl hover:shadow-black/30"
                            >
                                <div className="relative aspect-[4/3] overflow-hidden bg-archive-night">
                                    <img
                                        src={item.image}
                                        alt={item.title}
                                        className="h-full w-full object-cover object-[50%_25%] transition duration-700 group-hover:scale-110"
                                    />

                                    <div className="absolute inset-0 bg-gradient-to-t from-archive-night via-archive-night/20 to-transparent" />

                                    <span className="absolute bottom-4 left-5 font-sans text-[10px] font-bold tracking-[0.25em] text-archive-gold uppercase">
                                        Explore the Realm
                                    </span>
                                </div>

                                <div className="p-6">
                                    <p className="font-sans text-[10px] font-semibold tracking-[0.2em] text-archive-bronze uppercase">
                                        {item.tagline}
                                    </p>

                                    <h3 className="mt-3 font-serif-display text-xl font-semibold tracking-wide text-archive-gold transition group-hover:text-archive-parchment sm:text-2xl">
                                        {item.title}
                                    </h3>

                                    <p className="mt-3 font-sans text-sm leading-7 text-archive-parchment/70">
                                        {item.text}
                                    </p>

                                    <div className="mt-6 flex items-center justify-between border-t border-archive-bronze/30 pt-4">
                                        <span className="font-sans text-[10px] font-bold tracking-[0.2em] text-archive-gold uppercase">
                                            {item.label}
                                        </span>

                                        <span className="text-lg text-archive-gold transition group-hover:translate-x-1">
                                            →
                                        </span>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                </section>

                {/* FEATURED ARCHIVE */}
                <section>
                    <div className="flex flex-col justify-between gap-4 border-b border-archive-bronze/40 pb-5 sm:flex-row sm:items-end">
                        <div>
                            <p className="font-sans text-xs font-semibold tracking-[0.3em] text-archive-bronze uppercase">
                                From the Collection
                            </p>

                            <h2 className="mt-3 font-serif-display text-3xl font-semibold tracking-wide text-archive-gold sm:text-4xl">
                                A Glimpse of the Archive
                            </h2>

                            <p className="mt-3 font-sans text-sm text-archive-parchment/70">
                                A few legendary names waiting to be discovered.
                            </p>
                        </div>
                    </div>

                    <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {featured.map((item) => (
                            <Link
                                key={item.name}
                                href={item.href}
                                className="group overflow-hidden border border-archive-bronze/40 bg-archive-panel transition duration-300 hover:border-archive-gold hover:shadow-xl hover:shadow-black/20"
                            >
                                <div className="relative aspect-[5/4] overflow-hidden bg-archive-night">
                                    {item.image ? (
                                        <img
                                            src={item.image}
                                            alt={item.name}
                                            className="h-full w-full object-cover object-[50%_20%] transition duration-700 group-hover:scale-105"
                                        />
                                    ) : (
                                        <div className="flex h-full items-center justify-center bg-gradient-to-br from-archive-panel to-archive-night">
                                            <span className="font-serif-display text-8xl text-archive-bronze/50">
                                                {item.name.charAt(0)}
                                            </span>
                                        </div>
                                    )}

                                    <div className="absolute inset-0 bg-gradient-to-t from-archive-night via-transparent to-transparent" />

                                    <span className="absolute bottom-4 left-5 font-sans text-[10px] font-semibold tracking-[0.2em] text-archive-gold uppercase">
                                        {item.category}
                                    </span>
                                </div>

                                <div className="p-6">
                                    <p className="font-sans text-xs tracking-wide text-archive-bronze">
                                        {item.culture}
                                    </p>

                                    <h3 className="mt-2 font-serif-display text-2xl font-semibold text-archive-gold transition group-hover:text-archive-parchment">
                                        {item.name}
                                    </h3>

                                    <p className="mt-3 font-sans text-sm leading-7 text-archive-parchment/70">
                                        {item.text}
                                    </p>

                                    <p className="mt-5 font-sans text-[10px] font-bold tracking-[0.2em] text-archive-gold uppercase">
                                        Discover Legend →
                                    </p>
                                </div>
                            </Link>
                        ))}
                    </div>
                </section>

                {/* ABOUT SECTION */}
                <section
                    className="relative overflow-hidden border border-archive-bronze/50 bg-cover bg-center"
                    style={{
                        backgroundImage:
                            "linear-gradient(rgba(20,18,26,0.90), rgba(20,18,26,0.94)), url('/images/background/parchment.png')",
                    }}
                >
                    <div className="relative z-10 p-7 sm:p-12">
                        <p className="font-sans text-xs font-semibold tracking-[0.3em] text-archive-bronze uppercase">
                            Preserving the Past
                        </p>

                        <h2 className="mt-4 font-serif-display text-3xl font-semibold tracking-wide text-archive-gold sm:text-4xl">
                            About Mythos
                        </h2>

                        <div className="mt-5 h-px w-20 bg-archive-gold/70" />

                        <p className="mt-6 max-w-3xl font-sans text-sm leading-8 text-archive-parchment/90 sm:text-base">
                            Mythos is a digital mythology archive dedicated to
                            exploring legendary stories from different
                            cultures. Browse entries, discover their origins,
                            read their descriptions, and explore the images
                            available in our growing collection.
                        </p>

                        <p className="mt-4 max-w-3xl font-sans text-sm leading-8 text-archive-parchment/70 sm:text-base">
                            Every legend carries a story worth remembering.
                            Mythos brings these stories together in one place
                            for curious minds and lovers of mythology.
                        </p>
                    </div>
                </section>

                {/* COLLECTION INVITATION */}
                <section className="relative overflow-hidden border border-archive-gold/50 bg-archive-panel px-6 py-14 text-center sm:px-12 sm:py-20">
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-archive-gold/10 via-transparent to-transparent" />

                    <div className="relative z-10 mx-auto max-w-2xl">
                        <p className="font-sans text-xs font-semibold tracking-[0.3em] text-archive-bronze uppercase">
                            Your Journey Begins Here
                        </p>

                        <h2 className="mt-5 font-serif-display text-3xl font-semibold leading-relaxed tracking-wide text-archive-gold sm:text-4xl">
                            Build Your Own Collection of Legends
                        </h2>

                        <p className="mx-auto mt-5 max-w-xl font-sans text-sm leading-8 text-archive-parchment/80 sm:text-base">
                            Save the entries that inspire you, keep personal
                            notes, and create your own archive of mythology.
                        </p>

                        <Link
                            href="/register"
                            className="mt-8 inline-block border border-archive-gold bg-archive-gold px-8 py-3 font-sans text-xs font-bold tracking-[0.2em] text-archive-night uppercase transition hover:bg-transparent hover:text-archive-gold"
                        >
                            Create Your Account
                        </Link>
                    </div>
                </section>

            </div>
        </MythosLayout>
    );
}