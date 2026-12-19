/**
 * Home -> Login transition.
 *
 * The animation itself lives in resources/css/app.css and is switched on by
 * the `mythos-leaving` class on <html>. This file only measures where the
 * hero doorframe is, sets the class, and tells the caller when to navigate.
 */

const LEAVING = 'mythos-leaving';
const ARRIVING = 'mythos-arriving';
const DURATION_MS = 1150;

function prefersReducedMotion(): boolean {
    return (
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
}

/** True when the hero doorframe is on screen and motion is allowed. */
export function canPlayLoginTransition(): boolean {
    if (typeof document === 'undefined' || prefersReducedMotion()) {
        return false;
    }

    return (
        document.querySelector('[data-hero-arch]') !== null &&
        !document.documentElement.classList.contains(LEAVING)
    );
}

/** Centres and zooms the doorframe; resolves when it is time to navigate. */
export function playLoginTransition(): Promise<void> {
    const arch = document.querySelector<SVGElement>('[data-hero-arch]');

    if (arch) {
        const rect = arch.getBoundingClientRect();
        const dx = window.innerWidth / 2 - (rect.left + rect.width / 2);
        const dy = window.innerHeight / 2 - (rect.top + rect.height / 2);

        arch.style.setProperty('--dx', `${Math.round(dx)}px`);
        arch.style.setProperty('--dy', `${Math.round(dy)}px`);
    }

    document.documentElement.classList.add(LEAVING);

    return new Promise((resolve) => window.setTimeout(resolve, DURATION_MS));
}

/**
 * Called when the login page mounts. If we came from the home transition,
 * swap "leaving" for "arriving" so the login emblem zooms out into place.
 */
export function playLoginArrival(): void {
    const root = document.documentElement;

    if (!root.classList.contains(LEAVING)) {
        return;
    }

    root.classList.remove(LEAVING);
    root.classList.add(ARRIVING);

    window.setTimeout(() => root.classList.remove(ARRIVING), 1100);
}
