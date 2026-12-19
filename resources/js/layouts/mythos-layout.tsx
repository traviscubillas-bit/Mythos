import { Link, router, usePage } from '@inertiajs/react';
import type { MouseEvent, ReactNode } from 'react';
import {
    canPlayLoginTransition,
    playLoginTransition,
} from '@/lib/login-transition';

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

    // On the homepage, entering login (directly or through Collection) uses
    // the same doorframe transition before the destination is visited.
    const visitWithLoginTransition = (e: MouseEvent, destination: string) => {
        if (
            e.metaKey ||
            e.ctrlKey ||
            e.shiftKey ||
            e.altKey ||
            e.button !== 0
        ) {
            return; // let the browser open it in a new tab/window
        }

        e.preventDefault();

        if (url === '/' && canPlayLoginTransition()) {
            void playLoginTransition().then(() => router.visit(destination));
        } else {
            router.visit(destination);
        }
    };

    const linkStyle = (href: string) =>
        `border-b pb-1 transition-colors duration-200 ${
            url.startsWith(href)
                ? 'border-archive-coral text-archive-parchment'
                : 'border-transparent text-archive-parchment/80 hover:text-archive-gold'
        }`;

    return (
        <div className="min-h-screen overflow-x-clip bg-archive-night text-archive-parchment">
            <header className="sticky top-0 z-50 border-b border-archive-bronze/40 bg-archive-night/95 backdrop-blur">
                <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-5">
                    {/* Mythos Logo */}
                    <Link
                        href="/"
                        className="font-serif-display text-xl font-medium tracking-[0.25em] text-archive-gold uppercase transition-colors duration-200 hover:text-archive-parchment"
                    >
                        Mythos
                    </Link>

                    {/* Navigation */}
                    <nav className="grid w-full grid-cols-2 justify-items-center gap-x-4 gap-y-4 font-sans text-sm tracking-wide sm:flex sm:w-auto sm:flex-wrap sm:items-center sm:justify-end sm:gap-8">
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
                            onClick={
                                authUser
                                    ? undefined
                                    : (e) =>
                                          visitWithLoginTransition(
                                              e,
                                              '/collection',
                                          )
                            }
                            className={linkStyle('/collection')}
                        >
                            My Collection
                        </Link>

                        {/* Authentication Navigation */}
                        {!authUser ? (
                            <a
                                href="/login"
                                onClick={(e) =>
                                    visitWithLoginTransition(e, '/login')
                                }
                                className="border border-archive-bronze px-4 py-2 text-xs text-archive-gold transition-colors duration-200 hover:border-archive-gold hover:bg-archive-gold hover:text-archive-night"
                            >
                                Log in
                            </a>
                        ) : (
                            <>
                                <span className="text-xs text-archive-parchment/60">
                                    {authUser.name}
                                </span>

                                <button
                                    type="button"
                                    onClick={() => router.post('/logout')}
                                    className="border border-archive-bronze px-4 py-2 text-xs text-archive-gold transition-colors duration-200 hover:border-archive-gold hover:bg-archive-gold hover:text-archive-night"
                                >
                                    Logout
                                </button>
                            </>
                        )}
                    </nav>
                </div>
            </header>

            <main className="mx-auto max-w-7xl px-6 py-8">{children}</main>
        </div>
    );
}
