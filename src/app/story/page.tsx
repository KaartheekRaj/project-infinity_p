import Link from "next/link";

export default function StoryPage() {
  return (
    <main className="story-page-shell">
      <section className="story-page-card">
        <p className="story-page-eyebrow">A universe built for Bangaram</p>
        <h1 className="story-page-title">The story we haven&apos;t finished yet.</h1>
        <p className="story-page-copy">
          Some gifts are opened once. This one is meant to be lived, revisited,
          and filled with everything that matters.
        </p>
        <Link className="story-recap-link" href="/opening">
          <span className="story-recap-link__icon" aria-hidden="true">↻</span>
          <span>
            <strong>Replay our recap</strong>
            <small>Relive those little moments together</small>
          </span>
          <span className="story-recap-link__arrow" aria-hidden="true">↗</span>
        </Link>
      </section>
    </main>
  );
}
