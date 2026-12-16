
type Props = {
    title: string;
    subtitle: string;
    text: string;
};

export default function SectionIntro({ title, subtitle, text }: Props) {
    return (
        <section className="mb-12">
            <p className="font-sans text-xs font-semibold tracking-[0.25em] text-archive-bronze uppercase">
                {subtitle}
            </p>

            <h1 className="mt-3 font-serif-display text-4xl font-semibold tracking-wide text-archive-gold md:text-5xl">
                {title}
            </h1>

            <p className="mt-5 max-w-2xl font-sans text-base leading-7 text-archive-parchment/80">
                {text}
            </p>
        </section>
    );
}
