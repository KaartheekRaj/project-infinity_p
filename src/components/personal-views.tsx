"use client";

import { useState } from "react";
import FutureProposal from "./future-proposal";

const wishes = [
  { id: "little-day", symbol: "☼", title: "A little day out", line: "Pick a new place together, whenever the time feels right.", note: "No big plan needed—just a day that becomes ours." },
  { id: "tradition", symbol: "✧", title: "A tradition only we know", line: "A song, a tiny ritual, or a birthday note we bring back each year.", note: "We get to invent this one together." },
  { id: "someday", symbol: "∞", title: "A someday list", line: "Things to try, places to see, and ordinary moments to keep.", note: "A wish is an invitation, never a promise or a deadline." },
];

export function MyLifeView() {
  return (
    <main className="personal-page my-life-page">
      <div className="personal-page-orbit" aria-hidden="true">∞</div>
      <section className="my-life-letter">
        <p className="personal-page-eyebrow">MY LIFE · A NOTE IN MY OWN VOICE</p>
        <h1>What I hope<br /><em>you always know.</em></h1>
        <p className="my-life-opening">I remember the day we met, and the first little “Hi” that followed. I didn’t know then how much those moments would matter to me.</p>
        <div className="my-life-entry">
          <span>02 SEPTEMBER 2026 · THE CALL</span>
          <p>When I finally told you how I felt, you asked the questions that mattered. I wanted to answer each one carefully and honestly, because your trust deserved that. When you felt sure and said yes, that call became a beginning I’ll always be grateful for.</p>
        </div>
        <div className="my-life-entry my-life-entry--soft">
          <span>A REMINDER I KEEP</span>
          <p>You once told me that patience, respect for your thoughts, and the little check-ins mattered to you. I keep that close—not as a compliment to collect, but as a reminder to keep showing care in the small things.</p>
        </div>
        <p className="my-life-signoff">With all my heart, <b>— me ♡</b></p>
      </section>
      <aside className="my-life-margin-note"><span>NOTE NO. 01</span><p>Not a perfect story.<br />Just my honest one.</p><i aria-hidden="true">✦</i></aside>
    </main>
  );
}

export function FutureView() {
  const [openWish, setOpenWish] = useState<string | null>(null);
  const selectedWish = wishes.find((wish) => wish.id === openWish);

  return (
    <main className="personal-page future-page">
      <header className="future-heading">
        <p className="personal-page-eyebrow">FUTURE · POSSIBILITIES, NOT PROMISES</p>
        <h1>Room for all<br /><em>the days ahead.</em></h1>
        <p>Nothing here is already decided. These are little invitations for us to choose together, in our own time.</p>
      </header>
      <section className="wish-garden" aria-label="Ideas for future memories">
        <div className="wish-garden-stem" aria-hidden="true" />
        {wishes.map((wish, index) => (
          <button className={`wish-card wish-card--${index + 1}${openWish === wish.id ? " is-open" : ""}`} key={wish.id} onClick={() => setOpenWish(openWish === wish.id ? null : wish.id)} aria-expanded={openWish === wish.id}>
            <span className="wish-card-symbol" aria-hidden="true">{wish.symbol}</span>
            <span className="wish-card-copy"><strong>{wish.title}</strong><small>{wish.line}</small></span>
            <span className="wish-card-arrow" aria-hidden="true">{openWish === wish.id ? "−" : "+"}</span>
          </button>
        ))}
      </section>
      <div className={`wish-note${selectedWish ? " is-visible" : ""}`} aria-live="polite">
        {selectedWish ? <><span>♡ A NOTE FOR THIS WISH</span><p>{selectedWish.note}</p></> : <><span>CHOOSE A LITTLE WISH</span><p>Tap a card to open it.</p></>}
      </div>
      <FutureProposal />
      <p className="future-footnote">The best plans are the ones we both choose. <span aria-hidden="true">∞</span></p>
    </main>
  );
}
