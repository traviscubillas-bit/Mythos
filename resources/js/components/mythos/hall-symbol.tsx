export type HallKind = 'creature' | 'deity' | 'hero';

export const hallColor: Record<HallKind, string> = {
    creature: '#7ebbab',
    deity: '#a7b5e6',
    hero: '#e08b78',
};

type Props = {
    kind: HallKind;
    className?: string;
};

export default function HallSymbol({ kind, className = '' }: Props) {
    const color = hallColor[kind];

    return (
        <svg
            viewBox="0 0 100 100"
            className={className}
            fill="none"
            stroke={color}
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
        >
            {kind === 'creature' && (
                <>
                    <path d="M62 24 C26 12 20 42 48 50 C76 58 72 84 30 82" />
                    <circle cx="66" cy="24" r="7" fill={color} stroke="none" />
                    <path d="M73 22 L84 18 M73 26 L84 30" strokeWidth="2" />
                </>
            )}

            {kind === 'deity' && (
                <>
                    <circle cx="50" cy="50" r="17" />
                    <circle cx="50" cy="50" r="9" fill={color} stroke="none" />
                    <path d="M50 8 V24 M50 76 V92 M8 50 H24 M76 50 H92" />
                    <path d="M20 20 L30 30 M70 70 L80 80 M80 20 L70 30 M30 70 L20 80" />
                </>
            )}

            {kind === 'hero' && (
                <>
                    <path d="M50 8 L92 50 L50 92 L8 50 Z" />
                    <circle cx="50" cy="50" r="22" />
                    <path d="M35 35 L65 65 M65 35 L35 65" />
                </>
            )}
        </svg>
    );
}
