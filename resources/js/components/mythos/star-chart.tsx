/**
 * Faint star-chart drawn behind the homepage hero.
 *
 * It is a placeholder: swap the <svg> for a licensed engraving (for example a
 * public-domain celestial atlas page) when one is chosen. Keep the fades, they
 * protect the headline contrast and blend the bottom edge into the next band.
 */

const constellations = [
    'M110 150 L220 210 L300 160 L390 250 L480 220',
    'M620 640 L720 590 L800 650 L900 610 L960 700',
    'M1180 90 L1260 150 L1340 110 L1400 190',
    'M60 560 L150 620 L140 710 L230 690',
];

const stars: [number, number, number][] = [
    [110, 150, 3],
    [220, 210, 2.5],
    [300, 160, 3.5],
    [390, 250, 2.5],
    [480, 220, 3],
    [620, 640, 3],
    [720, 590, 3.5],
    [800, 650, 2.5],
    [900, 610, 3],
    [960, 700, 2.5],
    [1180, 90, 3],
    [1260, 150, 2.5],
    [1340, 110, 3.5],
    [1400, 190, 3],
    [60, 560, 3],
    [150, 620, 2.5],
    [140, 710, 3],
    [230, 690, 2.5],
    [560, 90, 1.5],
    [700, 300, 1.5],
    [1100, 740, 1.5],
    [1380, 480, 1.5],
    [440, 480, 1.5],
    [860, 60, 1.5],
];

export default function StarChart() {
    return (
        <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
        >
            <svg
                viewBox="0 0 1440 800"
                preserveAspectRatio="xMidYMid slice"
                className="absolute inset-0 h-full w-full"
                fill="none"
                stroke="#8c7440"
            >
                <g opacity="0.32" strokeWidth="1">
                    <circle cx="1050" cy="400" r="260" strokeDasharray="2 6" />
                    <circle cx="1050" cy="400" r="380" />
                    <circle cx="1050" cy="400" r="520" strokeDasharray="10 8" />
                    <circle cx="1050" cy="400" r="680" />
                    <path
                        d="M1050 -300 V1100 M350 400 H1750 M555 -95 L1545 895 M1545 -95 L555 895"
                        strokeDasharray="1 9"
                    />
                    {constellations.map((d) => (
                        <path key={d} d={d} stroke="#b9a06a" />
                    ))}
                </g>

                <g fill="#d9b566" stroke="none" opacity="0.6">
                    {stars.map(([cx, cy, r]) => (
                        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} />
                    ))}
                </g>
            </svg>

            {/* Keep the headline readable and blend into the next band */}
            <div className="absolute inset-0 bg-linear-to-r from-archive-night via-archive-night/55 to-archive-night/0" />
            <div className="absolute inset-x-0 bottom-0 h-36 bg-linear-to-b from-archive-night/0 to-archive-night" />
        </div>
    );
}
