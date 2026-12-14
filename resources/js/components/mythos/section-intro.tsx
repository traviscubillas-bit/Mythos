type Props = {
    title: string;
    subtitle: string;
    text: string;
};

export default function SectionIntro({ title, subtitle, text }: Props) {
    return (
        <section className="mb-10">
            <p className="text-sm tracking-widest text-archive-bronze uppercase">
                {subtitle}
            </p>
            <h1 className="mt-2 font-serif-display text-4xl text-archive-gold">
                {title}
            </h1>
            <p className="mt-4 max-w-2xl">{text}</p>
        </section>
    );
}
