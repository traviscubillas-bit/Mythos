import { Link } from '@inertiajs/react';
import type { ReactNode } from 'react';

const links = [
    { href: '/creatures', label: 'Creatures' },
    { href: '/deities', label: 'Gods and Goddesses' },
    { href: '/heroes', label: 'Heroes' },
];

export default function MythosLayout({ children }: { children: ReactNode }) {
    return (
        <div className="min-h-screen bg-archive-night text-archive-parchment">
            <header className="border-b border-archive-bronze">
                <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4">
                    <Link
                        href="/"
                        className="font-serif-display text-2xl text-archive-gold"
                    >
                        Mythos
                    </Link>
                    <nav className="flex flex-wrap gap-4 text-sm">
                        {links.map((link) => (
                            <Link
                                key={link.href}
                                href={link.href}
                                className="hover:text-archive-gold"
                            >
                                {link.label}
                            </Link>
                        ))}
                        <Link
                            href="/collection"
                            className="hover:text-archive-gold"
                        >
                            My Collection
                        </Link>
                    </nav>
                </div>
            </header>
            <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
        </div>
    );
}
