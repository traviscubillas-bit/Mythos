import type { ReactNode } from 'react';

/**
 * Illustration that fades in behind a card on hover.
 *
 * Usage: the parent must be `group relative isolate overflow-hidden`.
 * These are drawn placeholders. When an entry has a real image (for example
 * from Wikidata), render that image here instead and keep these as the
 * fallback for entries without one.
 */
export type HoverArtKind =
    | 'creature'
    | 'deity'
    | 'hero'
    | 'gilgamesh'
    | 'dragon'
    | 'athena';

const SHADE = {
    vertical: 'linear-gradient(rgba(18,17,26,0.05) 35%, rgba(18,17,26,0.9))',
    horizontal:
        'linear-gradient(90deg, rgba(18,17,26,0.93) 15%, rgba(18,17,26,0.4))',
    full: 'linear-gradient(rgba(18,17,26,0.35), rgba(18,17,26,0.85))',
};

type Art = {
    viewBox: string;
    shade: string;
    art: ReactNode;
};

const arts: Record<HoverArtKind, Art> = {
    /* Hall panels (portrait) */
    creature: {
        viewBox: '0 0 300 500',
        shade: SHADE.vertical,
        art: (
            <>
                <rect width="300" height="500" fill="#17302c" />
                <circle cx="200" cy="170" r="74" fill="#2a4d45" />
                <g fill="#7fbbaa">
                    <circle cx="40" cy="60" r="2" />
                    <circle cx="110" cy="110" r="1.5" />
                    <circle cx="260" cy="50" r="2" />
                    <circle cx="70" cy="200" r="1.5" />
                </g>
                <path
                    d="M0 400 L80 320 L150 370 L240 280 L300 350 V500 H0 Z"
                    fill="#0f1a19"
                />
                <path
                    d="M-10 360 C60 270 100 400 160 320 C220 240 150 170 220 150 C262 138 284 180 252 202"
                    fill="none"
                    stroke="#7fbbaa"
                    strokeWidth="16"
                    strokeLinecap="round"
                />
                <path d="M244 190 L290 172 L272 208 Z" fill="#7fbbaa" />
                <path
                    d="M238 164 L226 136 M254 160 L250 130"
                    stroke="#7fbbaa"
                    strokeWidth="5"
                    strokeLinecap="round"
                />
                <circle cx="268" cy="184" r="3" fill="#17302c" />
            </>
        ),
    },
    deity: {
        viewBox: '0 0 300 500',
        shade: SHADE.vertical,
        art: (
            <>
                <rect width="300" height="500" fill="#222741" />
                <circle cx="150" cy="200" r="62" fill="#a7b5e6" opacity="0.9" />
                <g
                    transform="translate(150 200)"
                    stroke="#a7b5e6"
                    strokeWidth="5"
                    strokeLinecap="round"
                >
                    <path d="M88 0H150 M-88 0H-150 M0 88V150 M0 -88V-150 M62 62L106 106 M-62 62L-106 106 M62 -62L106 -106 M-62 -62L-106 -106" />
                </g>
                <path
                    d="M36 372 L150 322 L264 372 Z"
                    fill="#1a1e35"
                    stroke="#8a9bd6"
                    strokeWidth="2"
                />
                <rect x="30" y="372" width="240" height="10" fill="#2c3354" />
                <g fill="#2c3354">
                    <rect x="46" y="384" width="20" height="116" />
                    <rect x="92" y="384" width="20" height="116" />
                    <rect x="138" y="384" width="20" height="116" />
                    <rect x="184" y="384" width="20" height="116" />
                    <rect x="230" y="384" width="20" height="116" />
                </g>
            </>
        ),
    },
    hero: {
        viewBox: '0 0 300 500',
        shade: SHADE.vertical,
        art: (
            <>
                <rect width="300" height="500" fill="#38221f" />
                <circle
                    cx="150"
                    cy="340"
                    r="100"
                    fill="#c8705e"
                    opacity="0.85"
                />
                <path
                    d="M0 410 L70 350 L130 390 L200 330 L300 400 V500 H0 Z"
                    fill="#1b1113"
                />
                <path
                    d="M150 40 L162 74 L158 340 H142 L138 74 Z"
                    fill="#e8d7b5"
                />
                <rect x="112" y="340" width="76" height="10" fill="#c9a24b" />
                <rect x="145" y="350" width="10" height="44" fill="#8f3f30" />
                <circle cx="150" cy="402" r="9" fill="#c9a24b" />
            </>
        ),
    },

    /* Featured parchment card (landscape) */
    gilgamesh: {
        viewBox: '0 0 600 420',
        shade: SHADE.full,
        art: (
            <>
                <rect width="600" height="420" fill="#3a2420" />
                <circle cx="470" cy="90" r="44" fill="#e8d7b5" opacity="0.9" />
                <circle cx="490" cy="80" r="40" fill="#3a2420" />
                <g fill="#e8d7b5">
                    <circle cx="80" cy="60" r="2" />
                    <circle cx="200" cy="110" r="1.5" />
                    <circle cx="330" cy="50" r="2" />
                    <circle cx="560" cy="170" r="1.5" />
                </g>
                <path
                    d="M0 330 L60 280 L110 330 Z M490 330 L550 270 L600 330 Z"
                    fill="#2b3d33"
                />
                <g fill="#6b3329" stroke="#c9a24b" strokeWidth="1.5">
                    <rect x="170" y="300" width="260" height="46" />
                    <rect x="200" y="258" width="200" height="42" />
                    <rect x="230" y="218" width="140" height="40" />
                    <rect x="262" y="182" width="76" height="36" />
                </g>
                <path d="M0 346 H600 V420 H0 Z" fill="#1a1012" />
                <path
                    d="M0 346 V332 H20 V346 M40 346 V332 H60 V346 M80 346 V332 H100 V346 M120 346 V332 H140 V346 M460 346 V332 H480 V346 M500 346 V332 H520 V346 M540 346 V332 H560 V346 M580 346 V332 H600 V346"
                    fill="#1a1012"
                />
            </>
        ),
    },

    /* Supporting rows (wide) */
    dragon: {
        viewBox: '0 0 600 240',
        shade: SHADE.horizontal,
        art: (
            <>
                <rect width="600" height="240" fill="#17302c" />
                <circle cx="470" cy="80" r="52" fill="#2a4d45" />
                <path
                    d="M610 210 C540 120 490 250 420 170 C360 100 330 150 300 100"
                    fill="none"
                    stroke="#7fbbaa"
                    strokeWidth="18"
                    strokeLinecap="round"
                />
                <path d="M296 104 L262 70 L322 82 Z" fill="#7fbbaa" />
                <path
                    d="M440 168 C430 120 470 110 500 120 C480 140 470 160 440 168 Z"
                    fill="#5e9c8b"
                />
                <circle cx="302" cy="92" r="3" fill="#17302c" />
            </>
        ),
    },
    athena: {
        viewBox: '0 0 600 240',
        shade: SHADE.horizontal,
        art: (
            <>
                <rect width="600" height="240" fill="#222741" />
                <circle cx="380" cy="70" r="40" fill="#a7b5e6" opacity="0.85" />
                <ellipse
                    cx="480"
                    cy="150"
                    rx="60"
                    ry="80"
                    fill="#2e3560"
                    stroke="#a7b5e6"
                    strokeWidth="2"
                />
                <path
                    d="M420 130 C400 170 420 210 450 220 M540 130 C560 170 540 210 510 220"
                    fill="none"
                    stroke="#8a9bd6"
                    strokeWidth="3"
                />
                <circle
                    cx="458"
                    cy="118"
                    r="17"
                    fill="#12111a"
                    stroke="#a7b5e6"
                    strokeWidth="2"
                />
                <circle
                    cx="502"
                    cy="118"
                    r="17"
                    fill="#12111a"
                    stroke="#a7b5e6"
                    strokeWidth="2"
                />
                <circle cx="458" cy="118" r="6" fill="#a7b5e6" />
                <circle cx="502" cy="118" r="6" fill="#a7b5e6" />
                <path d="M472 134 L480 150 L488 134 Z" fill="#c9a24b" />
                <path
                    d="M230 220 C300 190 330 150 360 120"
                    fill="none"
                    stroke="#7fbbaa"
                    strokeWidth="3"
                />
                <g fill="#7fbbaa">
                    <ellipse
                        cx="290"
                        cy="190"
                        rx="14"
                        ry="6"
                        transform="rotate(-30 290 190)"
                    />
                    <ellipse
                        cx="320"
                        cy="160"
                        rx="14"
                        ry="6"
                        transform="rotate(-50 320 160)"
                    />
                    <ellipse
                        cx="345"
                        cy="136"
                        rx="12"
                        ry="5"
                        transform="rotate(-60 345 136)"
                    />
                </g>
            </>
        ),
    },
};

export default function HoverArt({ kind }: { kind: HoverArtKind }) {
    const { viewBox, shade, art } = arts[kind];

    return (
        <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 scale-110 opacity-0 group-hover:scale-100 group-hover:opacity-100 group-focus-visible:scale-100 group-focus-visible:opacity-100 motion-reduce:scale-100 motion-reduce:transition-opacity"
            style={{
                transitionProperty: 'opacity, transform',
                transitionDuration: '700ms, 1400ms',
                transitionTimingFunction:
                    'ease, cubic-bezier(0.2, 0.7, 0.2, 1)',
            }}
        >
            <svg
                viewBox={viewBox}
                preserveAspectRatio="xMidYMid slice"
                className="block h-full w-full"
            >
                {art}
            </svg>

            <div className="absolute inset-0" style={{ background: shade }} />
        </div>
    );
}
