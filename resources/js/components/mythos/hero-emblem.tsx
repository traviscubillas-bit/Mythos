type Props = {
    className?: string;
    /** Colour of the star and its centre dot. Defaults to archive gold. */
    tint?: string;
};

export default function HeroEmblem({
    className = '',
    tint = '#caa24b',
}: Props) {
    return (
        <svg
            viewBox="0 0 400 500"
            className={className}
            role="img"
            aria-label="Compass emblem with a world serpent ring"
            xmlns="http://www.w3.org/2000/svg"
            data-hero-arch
        >
            {/* Double arched frame */}
            <path
                d="M10 490 V200 A190 190 0 0 1 390 200 V490 Z"
                fill="#12111a"
                fillOpacity="0.75"
                stroke="#75603b"
                strokeWidth="1.5"
            />
            <path
                d="M28 470 V205 A172 172 0 0 1 372 205 V470 Z"
                fill="none"
                stroke="#75603b"
                strokeWidth="1"
                opacity="0.6"
            />

            {/* Thin inner rings */}
            <circle
                cx="200"
                cy="250"
                r="82"
                fill="none"
                stroke="#75603b"
                strokeWidth="1"
            />
            <circle
                cx="200"
                cy="250"
                r="66"
                fill="none"
                stroke="#75603b"
                strokeWidth="1"
                opacity="0.6"
            />

            {/* Serpent ring with tick marks: turns slowly clockwise */}
            <g
                className="emblem-ring"
                data-emblem-ring
                style={{ transformOrigin: '200px 250px' }}
            >
                <circle
                    cx="200"
                    cy="250"
                    r="105"
                    fill="none"
                    stroke="#7ebbab"
                    strokeWidth="16"
                />
                <circle
                    cx="200"
                    cy="250"
                    r="105"
                    fill="none"
                    stroke="#1c1a24"
                    strokeWidth="16"
                    strokeDasharray="2.4 7.6"
                />
                {/* Serpent head */}
                <ellipse
                    cx="220"
                    cy="146"
                    rx="16"
                    ry="10"
                    fill="#7ebbab"
                    transform="rotate(14 220 146)"
                />
                <circle cx="224" cy="144" r="2" fill="#1c1a24" />
            </g>

            {/* Eight-point star: turns the other way, and takes the hall colour on hover */}
            <g
                className="emblem-star"
                data-emblem-star
                style={{ transformOrigin: '200px 250px' }}
            >
                <path
                    className="transition-[stroke] duration-500"
                    d="M200 170 L210 240 L280 250 L210 260 L200 330 L190 260 L120 250 L190 240 Z"
                    fill="none"
                    stroke={tint}
                    strokeWidth="1.5"
                    strokeLinejoin="round"
                />
                <path
                    className="transition-[stroke] duration-500"
                    d="M200 200 L207 243 L250 250 L207 257 L200 300 L193 257 L150 250 L193 243 Z"
                    fill="none"
                    stroke={tint}
                    strokeWidth="1.2"
                    strokeLinejoin="round"
                    transform="rotate(45 200 250)"
                />
            </g>
            <circle
                className="transition-[fill] duration-500"
                cx="200"
                cy="250"
                r="7"
                fill={tint}
            />
        </svg>
    );
}
