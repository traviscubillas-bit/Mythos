import { Link, router, usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';

const links = [
    { href: '/creatures', label: 'Creatures' },
    { href: '/deities', label: 'Gods and Goddesses' },
    { href: '/heroes', label: 'Heroes' },
];

export default function MythosLayout({ children }: { children: ReactNode }) {
    const { url, props } = usePage();

    // Read the authenticated user from Inertia's shared props.
    const authUser = (
        props as typeof props & {
            auth?: {
                user?: { id: number; name: string } | null;
            };
        }
    ).auth?.user;

    const linkStyle = (href: string) =>
        `border-b pb-1 transition-colors duration-200 ${
            url.startsWith(href)
                ? 'border-archive-gold text-archive-gold'
                : 'border-transparent text-archive-parchment/80 hover:text-archive-gold'
        }`;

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
                    <nav className="grid w-full grid-cols-2 justify-items-center gap-x-4 gap-y-4 font-sans text-sm font-medium tracking-wide sm:flex sm:w-auto sm:flex-wrap sm:items-center sm:justify-end sm:gap-5">
                        {links.map((link) => (
                            <Link
                                key={link.href}
                                href={link.href}
                                className={linkStyle(link.href)}
                            >
                                {link.label}
                            </Link>
                        ))}

                        <Link
                            href="/collection"
                            className={linkStyle('/collection')}
                        >
                            My Collection
                        </Link>

                        {/* Authentication Navigation */}
                        {!authUser ? (
                            <>
                                <Link
                                    href="/login"
                                    className={linkStyle('/login')}
                                >
                                    Login
                                </Link>

                                <Link
                                    href="/register"
                                    className="rounded-sm border border-archive-gold px-4 py-2 text-archive-gold transition-colors duration-200 hover:bg-archive-gold hover:text-archive-night"
                                >
                                    Register
                                </Link>
                            </>
                        ) : (
                            <>
                                <span className="text-xs text-archive-parchment/60">
                                    {authUser.name}
                                </span>

                                
                                <button
                                    type="button"
                                    onClick={() => router.post('/logout')}
                                    className="rounded-sm border border-archive-bronze/60 px-4 py-2 text-archive-parchment/80 transition-colors duration-200 hover:border-archive-gold hover:text-archive-gold"
                                >
                                    Logout
                                </button>

                            </>
                        )}
                    </nav>
                </div>
            </header>

            <main className="mx-auto max-w-6xl px-4 py-8">
                {children}
            </main>
        </div>
    );
}
