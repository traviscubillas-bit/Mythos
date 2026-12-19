type Props = {
    title: string;
    subtitle: string;
    text: string;
};

export default function SectionIntro({ title, subtitle, text }: Props) {
    return (
        <section className="mb-10">
            <p className="label-caps text-archive-gold">{subtitle}</p>

            <h1 className="mt-3 heading-caps text-5xl text-archive-parchment md:text-6xl">
                {title}
            </h1>

            <p className="mt-5 max-w-2xl font-sans text-base leading-7 text-archive-parchment/80">
                {text}
            </p>
        </section>
    );
}
