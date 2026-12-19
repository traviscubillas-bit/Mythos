type Props = {
    className?: string;
    /** Color of the tick gaps; set it to the background behind the emblem. */
    tick?: string;
};

export default function CompassEmblem({
    className = '',
    tick = '#201b2a',
}: Props) {
    return (
        <svg
            viewBox="0 0 400 480"
            className={className}
            role="img"
            aria-label="Compass emblem with a serpent ring"
            xmlns="http://www.w3.org/2000/svg"
        >
            {/* Arched frame */}
            <path
                d="M20 460 V210 A180 180 0 0 1 380 210 V460 Z"
                fill="none"
                stroke="#75603b"
                strokeWidth="1.5"
            />

            {/* Serpent ring: turns slowly clockwise */}
            <g
                className="emblem-ring"
                style={{ transformOrigin: '200px 240px' }}
            >
                <circle
                    cx="200"
                    cy="240"
                    r="100"
                    fill="none"
                    stroke="#5fb3a1"
                    strokeWidth="18"
                />
                {/* Tick marks: dark dashes across the thick ring */}
                <circle
                    cx="200"
                    cy="240"
                    r="100"
                    fill="none"
                    stroke={tick}
                    strokeWidth="18"
                    strokeDasharray="2.5 7.2"
                />
                {/* Serpent head */}
                <ellipse cx="200" cy="140" rx="17" ry="11" fill="#5fb3a1" />
            </g>

            {/* Four-point star: turns the other way */}
            <g
                className="emblem-star"
                style={{ transformOrigin: '200px 240px' }}
            >
                <path
                    d="M200 172 L207 233 L266 240 L207 247 L200 308 L193 247 L134 240 L193 233 Z"
                    fill="none"
                    stroke="#caa24b"
                    strokeWidth="1.5"
                    strokeLinejoin="round"
                />
            </g>
            <circle cx="200" cy="240" r="7" fill="#caa24b" />
        </svg>
    );
}
