import HallSymbol, { hallColor } from './hall-symbol';
import type { HallKind } from './hall-symbol';

type Props = {
    name: string;
    kind: HallKind;
    tradition?: string | null;
    className?: string;
};

export default function CataloguePlate({
    name,
    kind,
    tradition,
    className = '',
}: Props) {
    const initial = name.trim().charAt(0).toUpperCase();
    const color = hallColor[kind];

    return (
        <div
            className={`aspect-[4/5] border p-4 ${className}`}
            style={{ borderColor: `${color}99` }}
        >
            <div
                className="flex h-full flex-col items-center justify-center gap-6"
                style={{
                    background: `radial-gradient(circle at 50% 35%, ${color}22, #1c1a24 70%)`,
                }}
            >
                <span className="font-serif-display text-[8rem] leading-none text-archive-gold">
                    {initial}
                </span>

                <HallSymbol kind={kind} className="h-14 w-14" />

                {tradition && (
                    <span className="label-caps text-archive-parchment/80">
                        {tradition}
                    </span>
                )}
            </div>
        </div>
    );
}
