"use client";

import Link from "next/link";
import { useState } from "react";

const concepts = [
  {
    id: "story", label: "Story", href: "/story", number: "01", eyebrow: "The opening sequence",
    title: "A real-message timeline of how we began",
    description: "The Story tab now opens with a cinematic welcome and follows the real milestones, with selected Instagram messages in their original words.",
    shape: "Cinematic timeline + real chat moments",
    experience: "She can move from the October 2025 meeting, to the first hello on July 21, 2026, and the September 2 call when she said yes. The longer archive stays in InstaChat.",
    youAdd: ["A memory or caption she wants corrected", "A photo she is comfortable featuring", "A favorite chapter to revisit"],
    optional: "A short soundtrack or voice note can be added later, only if it feels personal and comfortable.",
    scene: "story",
  },
  {
    id: "birthday", label: "Birthday Opening", href: "/birthday-opening", number: "02", eyebrow: "December 4 · after the password",
    title: "Her birthday begins with a little film",
    description: "On her birthday, after a successful login, the regular opening becomes a birthday greeting. The current birthday page runs for 13 seconds, then continues to Story.",
    shape: "Date-gated birthday film · India time",
    experience: "A celebratory wish appears first, followed by one chosen photo or message, soft confetti, and a clear way to continue. This preview is a mock; the actual birthday route stays date-locked.",
    youAdd: ["A birthday wish written in your own voice", "The one photo or memory you want featured", "Whether the 13-second pace feels right"],
    optional: "A short voice greeting or a tiny birthday recap. We can make it skippable and keep the message warm, without putting pressure on her.",
    scene: "birthday",
  },
  {
    id: "her-life", label: "Her Life", href: "/her-life", number: "03", eyebrow: "Her story, on its own terms",
    title: "Her photos, framed with care",
    description: "Her Life now uses selected images she shared in your Instagram chat, presented as a scrapbook without guessing the stories behind them.",
    shape: "Private photo scrapbook",
    experience: "A childhood glimpse, dance-stage frames, and a portrait sit in a keepsake gallery. Each image shows when she shared it; the captions leave room for her own meaning.",
    youAdd: ["Her own captions, if she wants to add them", "Any photo she prefers to hide or replace", "A favorite memory in her own words"],
    optional: "The pictures load through the private session-protected media route; they are not copied into the public site folder.",
    scene: "her-life",
  },
  {
    id: "my-life", label: "My Life", href: "/my-life", number: "04", eyebrow: "Your voice in the story",
    title: "A sincere note from your point of view",
    description: "My Life is now a first-person keepsake about the moments you have shared and the kind of care you want to keep showing.",
    shape: "Personal letter + quiet margin notes",
    experience: "She reads about your first meeting, your first conversation, and the September 2 call—with the details you gave, not an invented biography.",
    youAdd: ["Anything you want to say more in your own voice", "A line she once told you that stayed with you", "A voice recording later, if you choose"],
    optional: "The current note is text-only and can be edited whenever you want it to sound more like you.",
    scene: "my-life",
  },
  {
    id: "our-story", label: "Our Story", href: "/our-story", number: "05", eyebrow: "Two perspectives, one timeline",
    title: "The real milestones, kept in order",
    description: "Our Story shows the meeting on October 7, 2025, the first conversation on July 21, 2026, and the call on September 2, 2026.",
    shape: "Relationship timeline",
    experience: "Each entry uses the dates and details you shared. The call is described as a remembered milestone—not as a copied Instagram transcript.",
    youAdd: ["A photo for a milestone, if you both like", "Her version of a moment, only if she wants", "A correction whenever a detail changes"],
    optional: "Keep private chat excerpts in Story or InstaChat rather than duplicating long messages everywhere.",
    scene: "our-story",
  },
  {
    id: "conversations", label: "InstaChat", href: "/conversations", number: "06", eyebrow: "The unedited archive",
    title: "Keep the archive real; add ways to revisit it",
    description: "This is already your full message archive. Keep it separate from the cinematic highlights so the archive stays searchable and original.",
    shape: "Private timeline + optional highlights",
    experience: "She can browse by date, search messages, see the original emoji and attached photos, and jump between meaningful weeks.",
    youAdd: ["New Instagram JSON exports", "Matching media folders", "Optional bookmarks for a few favorite exchanges"],
    optional: "A small ‘favorite moments’ filter that points back to original dates instead of copying chat text into other pages.",
    scene: "conversations",
  },
  {
    id: "letters", label: "Letters", href: "/letters", number: "07", eyebrow: "A note for a real moment",
    title: "Letters that open with care",
    description: "Make each letter feel like a personal envelope with a clear reason to open it. Keep the words sincere and short enough to feel like you.",
    shape: "Open-when letter drawer",
    experience: "She picks an envelope by mood or occasion, sees a handwritten-style note, and can return to the unopened collection later.",
    youAdd: ["A birthday letter", "A note for a hard day", "A thank-you for something specific"],
    optional: "A photo or voice recording inside selected letters. Avoid timers or pressure to open every note.",
    scene: "letters",
  },
  {
    id: "future", label: "Future", href: "/future", number: "08", eyebrow: "Possibilities to choose together",
    title: "A gentle wish garden, with no pressure",
    description: "Future now offers small, open-ended ideas rather than presenting unconfirmed plans as promises.",
    shape: "Interactive wishes to choose together",
    experience: "Tap a little day out, a tradition, or a someday list to reveal a note. Nothing is marked as planned until both of you choose it.",
    youAdd: ["A wish you both want to keep", "A real place or activity when you decide", "A memory after you do something together"],
    optional: "The current selection is only an on-page preview; no wish is sent or saved to a shared account.",
    scene: "future",
  },
  {
    id: "people", label: "People", href: "/people", number: "09", eyebrow: "The circle around the memories",
    title: "A constellation that keeps people private",
    description: "People now shows only the two partners at the center of this gift; unconfirmed relatives and friends are not invented or listed.",
    shape: "Two-person constellation",
    experience: "A small visual marks the relationship beginning on September 2, 2026, and leaves room to add others only when both of you are comfortable.",
    youAdd: ["Names or nicknames with mutual agreement", "A person connected to a real memory", "Only details they are comfortable sharing"],
    optional: "No family or friend names are displayed until you choose to add them.",
    scene: "people",
  },
] as const;

type Concept = (typeof concepts)[number];

function Scene({ concept }: { concept: Concept }) {
  switch (concept.scene) {
    case "story":
      return <div className="idea-scene idea-scene--story"><div className="story-scene__stars" /><span className="story-scene__brand">PROJECT INFINITY <i>∞</i></span><span className="story-scene__moon" /><p className="story-scene__label">FROM ONE HELLO TO OUR YES</p><strong>One hello.<br />A whole story.</strong><div className="story-scene__chapters"><span>07 OCT 2025</span><span>21 JUL 2026</span><span>02 SEP 2026</span></div><span className="story-scene__cta">Follow our timeline&nbsp; ↗</span></div>;
    case "birthday":
      return <div className="idea-scene idea-scene--birthday"><div className="birthday-preview__confetti" aria-hidden="true">✦　·　✧　　✦　·　✧　　✦　·　✧</div><span className="birthday-preview__brand">PROJECT INFINITY <i>∞</i></span><span className="birthday-preview__crown">✦</span><span className="birthday-preview__eyebrow">TODAY IS YOURS · DECEMBER 4</span><strong className="birthday-preview__title">Happy birthday,<br /><em>my favourite person.</em></strong><p className="birthday-preview__wish">Today, the universe gets to celebrate you.</p><div className="birthday-preview__memory"><span>YOUR CHOSEN PHOTO<br />OR A SHORT MEMORY</span></div><p className="birthday-preview__signature">A new chapter begins with you <i>∞</i></p><div className="birthday-preview__progress"><i /></div><span className="birthday-preview__continue">Continue to our story ↗</span></div>;
    case "her-life":
      return <div className="idea-scene idea-scene--scrapbook"><div className="scrapbook__paper"><span className="scrapbook__tag">HER PHOTOS · SHARED PRIVATELY</span><div className="scrapbook__photo"><span>HER SHARED<br />PHOTO</span></div><div className="scrapbook__sticker">✦</div><strong>Her story, in her own light.</strong><p>Childhood · dance · her own moments</p><div className="scrapbook__tabs"><i>01</i><i>02</i><i>03</i><i>04</i></div></div></div>;
    case "my-life":
      return <div className="idea-scene idea-scene--journal"><div className="journal__book"><span>NOTE NO. 01</span><strong>What I hope<br />you always know</strong><p>“Your questions deserved honest answers. I’ll always be grateful for the call that became our beginning.”</p><div className="journal__signature">— from me, with love</div><i>♡ &nbsp; Read my note</i></div></div>;
    case "our-story":
      return <div className="idea-scene idea-scene--timeline"><span className="timeline-scene__title">THE STORY SO FAR</span><div className="timeline-scene__rail"><article><i>07 OCT 2025</i><b>The day we met</b><span>At our dance master’s birthday</span></article><article><i>21 JUL 2026</i><b>First conversation</b><span>A simple “Hi” opened the door</span></article><article><i>02 SEP 2026</i><b>The call when she said yes</b><span>Her questions, his careful answers</span></article></div><div className="timeline-scene__photo">A REAL MEMORY FRAME</div></div>;
    case "conversations":
      return <div className="idea-scene idea-scene--chat"><div className="chat-scene__top"><i>‹</i><span><b>OUR ARCHIVE</b><small>Choose a day to revisit</small></span><i>⌕</i></div><div className="chat-scene__date">21 JULY 2026 · FIRST CHAT</div><div className="chat-scene__bubble chat-scene__bubble--you">Hi <small>10:59 pm</small></div><div className="chat-scene__bubble chat-scene__bubble--her">Hi <small>11:22 pm</small></div><div className="chat-scene__tools"><span>⌕ Search</span><span>♡ Favorites</span><span>↥ New export</span></div></div>;
    case "letters":
      return <div className="idea-scene idea-scene--letters"><span className="letter-scene__title">CHOOSE A LITTLE NOTE</span><div className="letter-scene__envelopes"><article><i>01</i><b>Open when<br />you miss me</b><span>SEALED WITH LOVE</span></article><article><i>02</i><b>Open on<br />your birthday</b><span>DECEMBER 4</span></article><article><i>03</i><b>Open when<br />you need a smile</b><span>JUST BECAUSE</span></article></div></div>;
    case "future":
      return <div className="idea-scene idea-scene--future"><span className="future-scene__heading">SOMEDAY, IF WE BOTH WANT</span><div className="future-scene__garden"><span className="garden-dot garden-dot--one">✦<small>A little day out</small></span><span className="garden-dot garden-dot--two">✧<small>A tradition of our own</small></span><span className="garden-dot garden-dot--three">✦<small>Our someday list</small></span><span className="garden-path" /></div><span className="future-scene__foot">A wish can change. The memory stays.</span></div>;
    case "people":
      return <div className="idea-scene idea-scene--people"><span className="people-scene__heading">TWO PEOPLE · ONE CONSTELLATION</span><svg className="people-scene__lines" viewBox="0 0 400 300" aria-hidden="true"><path d="M200 150 95 70M200 150 310 60" /></svg><div className="people-node people-node--center"><b>YOU TWO</b><small>since 02 Sep 2026</small></div><div className="people-node people-node--one">Bangaram</div><div className="people-node people-node--two">Me</div><span className="people-scene__privacy">ONLY ADD OTHERS BY MUTUAL CHOICE</span></div>;
  }
}

export default function TabIdeasPreview() {
  const [activeId, setActiveId] = useState<Concept["id"]>("birthday");
  const active = concepts.find((concept) => concept.id === activeId) ?? concepts[0];

  return (
    <main className="ideas-page">
      <div className="ideas-page__glow" aria-hidden="true" />
      <div className="ideas-wrap">
      <header className="ideas-heading">
          <p className="ideas-kicker">PROJECT INFINITY · CONCEPT ROOM</p>
          <h1>Nine chapters. One story to remember.</h1>
          <p>A guide to the live tabs: what each page now contains, which moments are grounded in your story, and where the private archive stays separate.</p>
          <div className="ideas-progress"><span>{active.number}</span><i /><span>{concepts.length} concepts</span></div>
        </header>

        <div className="ideas-layout">
          <nav className="ideas-tabs" aria-label="Choose a tab concept">
            {concepts.map((concept) => (
              <button key={concept.id} type="button" className={`ideas-tab${active.id === concept.id ? " is-active" : ""}`} onClick={() => setActiveId(concept.id)} aria-pressed={active.id === concept.id}>
                <span>{concept.number}</span>{concept.label}<b aria-hidden="true">↗</b>
              </button>
            ))}
          </nav>

          <section className="ideas-stage" aria-live="polite">
            <Scene concept={active} />
            <div className="ideas-stage__copy">
              <p className="ideas-kicker">{active.eyebrow} <span>— {active.number}</span></p>
              <h2>{active.title}</h2>
              <p className="ideas-stage__description">{active.description}</p>
              <div className="ideas-format"><span>UNIQUE PAGE SHAPE</span><strong>{active.shape}</strong><small>{active.experience}</small></div>
              <div className="ideas-contribution">
                <span className="ideas-samples__label">WHAT YOU CAN GIVE ME FOR THIS TAB</span>
                <ul>{active.youAdd.map((entry) => <li key={entry}>{entry}</li>)}</ul>
              </div>
              <div className="ideas-gift"><span>OPTIONAL DETAIL THAT COULD MAKE IT SPECIAL</span><p>{active.optional}</p></div>
              {active.id === "birthday" ? <p className="ideas-locked-note">Preview only · the real birthday opening is available on December 4 after login.</p> : <Link className="ideas-open-link" href={active.href}>Visit current {active.label}<span aria-hidden="true">↗</span></Link>}
            </div>
          </section>
        </div>

        <section className="ideas-principles" aria-label="Keepsake principles">
          <article><span>01 · KEEP IT TRUE</span><p>Use real dates when known, mark estimates as estimates, and keep your own words in the captions.</p></article>
          <article><span>02 · MAKE IT A GIFT</span><p>Offer memories she can enjoy at her pace. No countdowns, pressure, or promises the two of you have not made together.</p></article>
          <article><span>03 · LET HER SHAPE IT</span><p>Leave room for her to add a memory, correct a detail, or ask for something to be hidden.</p></article>
        </section>
        <footer className="ideas-footer"><span>Live guide · Made for your story</span><p>Real dates stay true, personal memories stay gentle, and the shared photo archive is served only through your private session.</p></footer>
      </div>
    </main>
  );
}
