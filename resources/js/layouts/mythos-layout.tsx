
import { Link, usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';

const links = [
    { href: '/creatures', label: 'Creatures' },
    { href: '/deities', label: 'Gods and Goddesses' },
    { href: '/heroes', label: 'Heroes' },
];

export default function MythosLayout({ children }: { children: ReactNode }) {
    const { url } = usePage();

    return (
        <div className="min-h-screen bg-archive-night text-archive-parchment">
            <header className="sticky top-0 z-50 border-b border-archive-bronze bg-archive-night/95 backdrop-blur">
                <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-5">

                    {/* Mythos Logo */}
                    <Link
                        href="/"
                        className="font-serif-display text-2xl font-semibold tracking-wider text-archive-gold transition-colors duration-200 hover:text-archive-parchment"
                    >
                        Mythos
                    </Link>

                    {/* Navigation */}                    
                    <nav className="grid w-full max-w-sm grid-cols-2 justify-items-center gap-x-4 gap-y-4 font-sans text-sm font-medium tracking-wide sm:flex sm:w-auto sm:max-w-none sm:items-center sm:gap-5">
                        {links.map((link) => {
                            const isActive = url.startsWith(link.href);

                            return (
                                <Link
                                    key={link.href}
                                    href={link.href}
                                    className={`border-b pb-1 transition-colors duration-200 ${
                                        isActive
                                            ? 'border-archive-gold text-archive-gold'
                                            : 'border-transparent text-archive-parchment/80 hover:text-archive-gold'
                                    }`}
                                >
                                    {link.label}
                                </Link>
                            );
                        })}

                        <Link
                            href="/collection"
                            className={`border-b pb-1 font-sans text-sm font-medium tracking-wide transition-colors duration-200 ${
                                url.startsWith('/collection')
                                    ? 'border-archive-gold text-archive-gold'
                                    : 'border-transparent text-archive-parchment/80 hover:text-archive-gold'
                            }`}
                        >
                            My Collection
                        </Link>
                    </nav>

                </div>
            </header>

            <main className="mx-auto max-w-6xl px-4 py-8">
                {children}
            </main>
        </div>
    );
}
