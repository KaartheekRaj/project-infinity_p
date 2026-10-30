export function SectionHero({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  return (
    <header className="mb-10">
      <p className="text-[11px] uppercase tracking-[0.35em] text-pink-200/75">{eyebrow}</p>
      <h1 className="mt-4 font-serif text-4xl text-white md:text-6xl">{title}</h1>
      <p className="mt-5 max-w-2xl text-base leading-8 text-white/70 md:text-lg">{description}</p>
    </header>
  );
}
