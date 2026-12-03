import Link from "next/link";
import { redirect } from "next/navigation";
import { hasPrivateSession } from "@/lib/private-session";

export const dynamic = "force-dynamic";

const chapters = [
  {
    number: "01",
    date: "07 October 2025",
    title: "Before the messages, there was a meeting",
    copy: "We met at our dance master’s birthday. Neither of us knew then how much this small beginning would come to mean.",
    kind: "memory",
    symbol: "✦",
  },
  {
    number: "02",
    date: "21 July 2026 · 10:59 pm",
    title: "One little ‘Hi’ started a new chapter",
    copy: "The first messages were simple. That is what makes them feel so precious now.",
    kind: "chat",
    symbol: "♡",
    messages: [
      { person: "You", time: "10:59 pm", text: "Hi" },
      { person: "You", time: "11:06 pm", text: "Hi pooji" },
      { person: "Her", time: "11:22 pm", text: "Hi" },
    ],
  },
  {
    number: "03",
    date: "02 September 2026",
    title: "The call that became our yes",
    copy: "I finally told you how I felt. You asked the questions that mattered, and I answered each one carefully and honestly. When you felt convinced and accepted my feelings, that call became the beginning of us.",
    kind: "turning-point",
    symbol: "∞",
    messages: [
      { person: "Her", time: "11:06 pm", text: "Hii at last couldn't hold up to Monday alvaa" },
      { person: "You", time: "11:09 pm", text: "Nange hold madake aglila msg madbeku anthaa ansthithu" },
    ],
  },
];

export default async function StoryPage() {
  if (!(await hasPrivateSession())) redirect("/");

  return (
    <main className="story-film-page">
      <div className="story-film-glow story-film-glow--one" aria-hidden="true" />
      <div className="story-film-glow story-film-glow--two" aria-hidden="true" />

      <section className="story-film-hero" aria-labelledby="story-film-title">
        <p className="story-film-kicker"><span>PROJECT INFINITY</span><i aria-hidden="true">∞</i></p>
        <p className="story-film-overline">A little timeline, made of real moments</p>
        <h1 id="story-film-title">From one <em>hello</em><br />to my favorite story.</h1>
        <p className="story-film-intro">Some beginnings are quiet. This one became my whole universe.</p>
        <a className="story-film-scroll" href="#chapters">Follow our little timeline <span aria-hidden="true">↓</span></a>
        <div className="story-film-orbit" aria-hidden="true"><span>♡</span><i>✦</i></div>
      </section>

      <section className="story-film-chapters" id="chapters" aria-label="Our story timeline">
        <header className="story-film-section-heading">
          <p className="story-film-overline">The chapters that brought us here</p>
          <h2>Our story, in its own words.</h2>
          <p>Real dates, real messages, and one moment I’ll always keep close.</p>
        </header>

        <div className="story-film-rail">
          {chapters.map((chapter) => (
            <article className={`story-chapter story-chapter--${chapter.kind}`} key={chapter.number}>
              <div className="story-chapter-marker" aria-hidden="true">{chapter.symbol}</div>
              <div className="story-chapter-card">
                <div className="story-chapter-meta"><span>CHAPTER {chapter.number}</span><time>{chapter.date}</time></div>
                <h3>{chapter.title}</h3>
                <p className="story-chapter-copy">{chapter.copy}</p>
                {chapter.messages ? (
                  <div className="story-chat-card" aria-label="Selected messages from our Instagram chat">
                    <p className="story-chat-label">A little piece from our Instagram chat</p>
                    {chapter.messages.map((message, index) => (
                      <div className={`story-chat-line${message.person === "Her" ? " story-chat-line--her" : " story-chat-line--you"}`} key={`${chapter.number}-${index}`}>
                        <span className="story-chat-person">{message.person}<time>{message.time}</time></span>
                        <p>{message.text}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="story-meeting-note"><span aria-hidden="true">✧</span><p>Our first in-person hello · Dance master’s birthday</p></div>
                )}
              </div>
            </article>
          ))}
        </div>

        <footer className="story-film-finale">
          <span className="story-finale-heart" aria-hidden="true">♡</span>
          <p>And somehow, my favorite part is that</p>
          <h2>we’re still writing it.</h2>
          <div className="story-finale-links">
            <Link href="/conversations">Open our InstaChat memories <span aria-hidden="true">↗</span></Link>
            <Link href="/opening">Replay the opening <span aria-hidden="true">↗</span></Link>
          </div>
        </footer>
      </section>
    </main>
  );
}
