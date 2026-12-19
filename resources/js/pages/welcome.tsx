import { Head, Link, usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';
import HeroEmblem from '@/components/mythos/hero-emblem';
import HallSymbol, { hallColor } from '@/components/mythos/hall-symbol';
import type { HallKind } from '@/components/mythos/hall-symbol';
import HoverArt from '@/components/mythos/hover-art';
import StarChart from '@/components/mythos/star-chart';
import MythosLayout from '@/layouts/mythos-layout';

const halls: {
    href: string;
    title: string;
    text: string;
    kind: HallKind;
}[] = [
    {
        href: '/creatures',
        title: 'Creatures',
        text: 'Dragons, phoenixes, griffins and mermaids',
        kind: 'creature',
    },
    {
        href: '/deities',
        title: 'Gods and Goddesses',
        text: 'Zeus, Athena, Odin, Ra and the old powers',
        kind: 'deity',
    },
    {
        href: '/heroes',
        title: 'Heroes',
        text: 'Hercules, Perseus, Gilgamesh and King Arthur',
        kind: 'hero',
    },
];

const featured = {
    href: '/heroes',
    name: 'Gilgamesh',
    kind: 'hero' as HallKind,
    label: 'Hero · Mesopotamian',
    text: 'A legendary king whose adventures are told in one of the oldest known stories.',
};

const supporting: {
    href: string;
    name: string;
    kind: HallKind;
    art: 'dragon' | 'athena';
    label: string;
    text: string;
}[] = [
    {
        href: '/creatures',
        name: 'Dragon',
        kind: 'creature',
        art: 'dragon',
        label: 'Creature · Many cultures',
        text: 'A powerful serpent-like beast that appears in legends across the world.',
    },
    {
        href: '/deities',
        name: 'Athena',
        kind: 'deity',
        art: 'athena',
        label: 'Goddess · Greek',
        text: 'The goddess of wisdom and strategy in Greek mythology.',
    },
];

/** Full-width band with a hairline on top, content kept in the page width. */
function Band({
    children,
    id,
    first = false,
    background,
}: {
    children: ReactNode;
    id?: string;
    first?: boolean;
    background?: ReactNode;
}) {
    const bandClassName = [
        'relative',
        'left-1/2',
        'w-screen',
        '-translate-x-1/2',
        'scroll-mt-16',
        first ? '' : 'border-t border-archive-bronze/30',
    ]
        .filter(Boolean)
        .join(' ');

    return (
        <section id={id} className={bandClassName}>
            {background}

            <div className="relative mx-auto max-w-7xl px-6 py-16 sm:py-20">
                {children}
            </div>
        </section>
    );
}

export default function Welcome() {
    const { props } = usePage();
    const authUser = (
        props as typeof props & {
            auth?: { user?: { id: number; name: string } | null };
        }
    ).auth?.user;

    return (
        <MythosLayout>
            <Head title="Mythos | The Mythology Archive" />

            <div className="-my-8">
                {/* HERO */}
                <Band first background={<StarChart />}>
                    <div className="grid items-center gap-12 lg:grid-cols-2">
                        <div>
                            <p className="label-caps text-archive-gold">
                                A mythology archive
                            </p>

                            <h1 className="mt-6 font-serif-display text-5xl leading-[1.05] text-archive-parchment sm:text-6xl lg:text-7xl">
                                Where Legends Live Forever.
                            </h1>

                            <p className="mt-6 max-w-lg font-sans text-sm leading-7 text-archive-parchment/85 sm:text-base">
                                Discover the gods, creatures, and heroes woven
                                into the stories of ancient civilizations.
                                Explore the myths that shaped cultures and
                                continue to inspire generations.
                            </p>

                            <div className="mt-8 flex flex-wrap items-center gap-6">
                                <a
                                    href="#halls"
                                    className="bg-archive-gold px-6 py-3 font-sans text-xs font-semibold text-archive-night transition hover:bg-archive-parchment"
                                >
                                    Browse the archive
                                </a>

                                <Link
                                    href="/heroes"
                                    className="border-b border-archive-bronze pb-1 font-sans text-xs text-archive-gold transition hover:border-archive-gold"
                                >
                                    Meet Gilgamesh
                                </Link>
                            </div>
                        </div>

                        <div className="flex flex-col items-center">
                            <HeroEmblem className="w-full max-w-sm" />

                            <p className="mt-4 font-serif-display text-sm text-archive-parchment/70 italic">
                                The world serpent, a shape found in many
                                traditions
                            </p>
                        </div>
                    </div>
                </Band>

                {/* THREE HALLS */}
                <Band id="halls">
                    <h2 className="heading-caps text-3xl text-archive-parchment">
                        Three halls
                    </h2>

                    <div className="mt-10 grid gap-6 sm:grid-cols-3">
                        {halls.map((hall) => {
                            const color = hallColor[hall.kind];

                            return (
                                <Link
                                    key={hall.href}
                                    href={hall.href}
                                    className="group relative isolate flex min-h-[26rem] flex-col items-center justify-end overflow-hidden arch border px-5 pb-8 text-center transition duration-300 hover:-translate-y-1 hover:shadow-[0_0_24px_rgba(200,166,75,0.12)]"
                                    style={{
                                        borderColor: color + '66',
                                        background:
                                            'linear-gradient(to bottom, ' +
                                            color +
                                            '26, #121117)',
                                    }}
                                >
                                    <HoverArt kind={hall.kind} />

                                    <HallSymbol
                                        kind={hall.kind}
                                        className="mb-8 h-24 w-24 transition duration-300 group-hover:scale-105 group-hover:drop-shadow-[0_0_12px_rgba(200,166,75,0.35)] motion-reduce:transition-none"
                                    />

                                    <h3 className="font-serif-display text-2xl text-archive-parchment">
                                        {hall.title}
                                    </h3>

                                    <p className="mt-2 font-sans text-xs leading-5 text-archive-parchment/75">
                                        {hall.text}
                                    </p>
                                </Link>
                            );
                        })}
                    </div>
                </Band>

                {/* FROM THE ARCHIVE */}
                <Band>
                    <h2 className="heading-caps text-3xl text-archive-parchment">
                        From the archive
                    </h2>

                    <div className="mt-10 grid gap-8 lg:grid-cols-[3fr_2fr]">
                        {/* Featured parchment card */}
                        <Link
                            href={featured.href}
                            className="group relative isolate flex min-h-[22rem] flex-col justify-between overflow-hidden bg-archive-parchment p-8 text-archive-ink transition-colors duration-500 hover:text-archive-ink focus-visible:text-archive-ink"
                        >
                            <HoverArt kind="gilgamesh" />

                            <div>
                                <p className="label-caps text-[#b0553f]">
                                    {featured.label}
                                </p>

                                <span className="mt-4 block font-serif-display text-8xl leading-none text-[#b0553f]">
                                    {featured.name.charAt(0)}
                                </span>
                            </div>

                            <div>
                                <h3 className="font-serif-display text-4xl">
                                    {featured.name}
                                </h3>

                                <p className="mt-2 font-sans text-sm">
                                    {featured.text}
                                </p>
                            </div>
                        </Link>

                        {/* Smaller supporting entries */}
                        <div className="flex flex-col">
                            {supporting.map((item) => (
                                <Link
                                    key={item.name}
                                    href={item.href}
                                    className="group relative isolate -mx-5 overflow-hidden border-t border-archive-bronze/60 px-5 py-6 transition last:border-b"
                                >
                                    <HoverArt kind={item.art} />

                                    <p
                                        className="label-caps"
                                        style={{ color: hallColor[item.kind] }}
                                    >
                                        {item.label}
                                    </p>

                                    <h3 className="mt-2 font-serif-display text-3xl text-archive-parchment transition group-hover:text-archive-gold">
                                        {item.name}
                                    </h3>

                                    <p className="mt-2 font-sans text-sm text-archive-parchment/75">
                                        {item.text}
                                    </p>
                                </Link>
                            ))}
                        </div>
                    </div>
                </Band>

                {/* CLOSING INVITATION */}
                <Band>
                    <div className="mx-auto max-w-2xl text-center">
                        <p className="font-serif-display text-3xl leading-snug text-archive-parchment italic">
                            Keep the stories that stay with you, and write your
                            own notes beside them.
                        </p>

                        <Link
                            href={authUser ? '/collection' : '/register'}
                            className="mt-8 inline-block border border-archive-bronze px-6 py-3 font-sans text-xs text-archive-gold transition hover:border-archive-gold hover:bg-archive-gold hover:text-archive-night"
                        >
                            {authUser
                                ? 'Open your collection'
                                : 'Start a collection'}
                        </Link>
                    </div>
                </Band>
            </div>
        </MythosLayout>
    );
}
