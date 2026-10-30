"use client";

import Link from "next/link";
import { useState } from "react";

const concepts = [
  {
    id: "story", label: "Story", href: "/story", number: "01", eyebrow: "The opening sequence",
    title: "A short film that becomes a map",
    description: "The front door should feel like the first scene of a keepsake film: one beautiful welcome, then clear choices for where to wander.",
    shape: "Cinematic cover + chapter menu",
    experience: "She arrives at a night-sky cover, sees a brief dedication, then chooses a chapter. The recap can be replayed from here.",
    youAdd: ["One dedication in your own words", "A preferred chapter order", "A few cover photos, if you want them"],
    optional: "A 10–15 second soundtrack or voice note; only if it feels personal and comfortable.",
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
    title: "A keepsake portrait, not a biography",
    description: "Give her space as a whole person: childhood, passions, friendships, small wins, and the details she loves about herself.",
    shape: "Editorial scrapbook with eras",
    experience: "She can move through a few chosen life chapters, each with one photo, one short caption, and a detail that makes her smile.",
    youAdd: ["A few moments you know she likes remembering", "Captions that celebrate her, without speaking for her", "The order or eras you want to start with"],
    optional: "Photos or milestones she has shared with you and would be happy to see here. She can add or correct details later.",
    scene: "her-life",
  },
  {
    id: "my-life", label: "My Life", href: "/my-life", number: "04", eyebrow: "Your voice in the story",
    title: "A private letter from you to her",
    description: "This tab can show who you are outside the relationship, so the gift feels like an honest introduction rather than only a collection of couple memories.",
    shape: "First-person journal + voice-note moments",
    experience: "She opens short chapters written in your voice: a turning point, what you value, and what you hope she understands about you.",
    youAdd: ["Three moments that shaped you", "One thing you admire about her", "A note about what you learned together"],
    optional: "A short recorded reading of one chapter, with captions for silent viewing.",
    scene: "my-life",
  },
  {
    id: "our-story", label: "Our Story", href: "/our-story", number: "05", eyebrow: "Two perspectives, one timeline",
    title: "Milestones with both sides of the memory",
    description: "Instead of a plain list, each chapter can hold the date, a photo, what you remember, and an optional note about what she remembers.",
    shape: "Crossing timelines + milestone scenes",
    experience: "She follows a path from first hello to today, opens a milestone, and sees a small scene rather than a wall of text.",
    youAdd: ["Approximate dates are fine", "A sentence about what you remember", "Photos or chat excerpts you specifically choose"],
    optional: "Her own version of each moment, added later if she wants to. Leave unknown dates marked as approximate.",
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
    title: "A wish garden that can grow or change",
    description: "Keep hopes light and mutual. Separate things you dream about from plans you have both agreed to make.",
    shape: "Interactive wish garden + birthday chapter",
    experience: "She can browse places, little experiences, and future notes. A shared item can move from ‘someday’ to ‘planned’ only when you both choose.",
    youAdd: ["Places you would like to visit", "Small activities, not only big promises", "A birthday message for December 4"],
    optional: "A ‘we did this’ memory after a wish happens, so the page celebrates real moments too.",
    scene: "future",
  },
  {
    id: "people", label: "People", href: "/people", number: "09", eyebrow: "The circle around the memories",
    title: "A constellation, with privacy controls",
    description: "Show only the people who matter to the stories. Keep relationships warm and simple, and avoid exposing anyone’s private details.",
    shape: "Small relationship constellation",
    experience: "She taps a person to see a name, a short connection, and memories they are part of, where that person is comfortable being included.",
    youAdd: ["Names or nicknames she is comfortable seeing", "How each person connects to a memory", "A short, kind description"],
    optional: "Let her hide, rename, or remove a person card if she prefers.",
    scene: "people",
  },
] as const;

type Concept = (typeof concepts)[number];

function Scene({ concept }: { concept: Concept }) {
  switch (concept.scene) {
    case "story":
      return <div className="idea-scene idea-scene--story"><div className="story-scene__stars" /><span className="story-scene__brand">PROJECT INFINITY <i>∞</i></span><span className="story-scene__moon" /><p className="story-scene__label">A LITTLE UNIVERSE, MADE FOR YOU</p><strong>Every chapter<br />leads back to us.</strong><div className="story-scene__chapters"><span>Her life</span><span>My life</span><span>Our story</span></div><span className="story-scene__cta">Begin the journey&nbsp; ↗</span></div>;
    case "birthday":
      return <div className="idea-scene idea-scene--birthday"><div className="birthday-preview__confetti" aria-hidden="true">✦　·　✧　　✦　·　✧　　✦　·　✧</div><span className="birthday-preview__brand">PROJECT INFINITY <i>∞</i></span><span className="birthday-preview__crown">✦</span><span className="birthday-preview__eyebrow">TODAY IS YOURS · DECEMBER 4</span><strong className="birthday-preview__title">Happy birthday,<br /><em>my favourite person.</em></strong><p className="birthday-preview__wish">Today, the universe gets to celebrate you.</p><div className="birthday-preview__memory"><span>YOUR CHOSEN PHOTO<br />OR A SHORT MEMORY</span></div><p className="birthday-preview__signature">A new chapter begins with you <i>∞</i></p><div className="birthday-preview__progress"><i /></div><span className="birthday-preview__continue">Continue to our story ↗</span></div>;
    case "her-life":
      return <div className="idea-scene idea-scene--scrapbook"><div className="scrapbook__paper"><span className="scrapbook__tag">CHAPTER ONE · BEFORE US</span><div className="scrapbook__photo"><span>PHOTO<br />GOES HERE</span></div><div className="scrapbook__sticker">✦</div><strong>The things that make you, you.</strong><p>A favorite place · a small win · a story she loves</p><div className="scrapbook__tabs"><i>01</i><i>02</i><i>03</i><i>04</i></div></div></div>;
    case "my-life":
      return <div className="idea-scene idea-scene--journal"><div className="journal__book"><span>NOTE NO. 01</span><strong>What I want<br />you to know</strong><p>“Before our paths crossed, there were little moments that taught me how to care, how to listen, and how to keep becoming.”</p><div className="journal__signature">— from me, with love</div><i>▶ &nbsp; Hear this page</i></div></div>;
    case "our-story":
      return <div className="idea-scene idea-scene--timeline"><span className="timeline-scene__title">THE STORY SO FAR</span><div className="timeline-scene__rail"><article><i>11 AUG</i><b>First hello</b><span>His memory: “I was nervous…”</span></article><article><i>02 SEP</i><b>First meeting</b><span>One day, two perspectives</span></article><article><i>TO BE ADDED</i><b>A favorite day</b><span>Add your moment here</span></article></div><div className="timeline-scene__photo">A MEMORY FRAME</div></div>;
    case "conversations":
      return <div className="idea-scene idea-scene--chat"><div className="chat-scene__top"><i>‹</i><span><b>OUR ARCHIVE</b><small>Choose a day to revisit</small></span><i>⌕</i></div><div className="chat-scene__date">A DAY YOU PICKED · 2026</div><div className="chat-scene__bubble chat-scene__bubble--her">A little moment from the real archive <small>11:34 pm</small></div><div className="chat-scene__bubble chat-scene__bubble--you">Original words, emoji and photos stay together <small>11:36 pm</small></div><div className="chat-scene__tools"><span>⌕ Search</span><span>♡ Favorites</span><span>↥ New export</span></div></div>;
    case "letters":
      return <div className="idea-scene idea-scene--letters"><span className="letter-scene__title">CHOOSE A LITTLE NOTE</span><div className="letter-scene__envelopes"><article><i>01</i><b>Open when<br />you miss me</b><span>SEALED WITH LOVE</span></article><article><i>02</i><b>Open on<br />your birthday</b><span>DECEMBER 4</span></article><article><i>03</i><b>Open when<br />you need a smile</b><span>JUST BECAUSE</span></article></div></div>;
    case "future":
      return <div className="idea-scene idea-scene--future"><span className="future-scene__heading">SOMEDAY, IF WE BOTH WANT</span><div className="future-scene__garden"><span className="garden-dot garden-dot--one">✦<small>Try a new recipe</small></span><span className="garden-dot garden-dot--two">✧<small>See the sea at sunrise</small></span><span className="garden-dot garden-dot--three">✦<small>December 4 · birthday note</small></span><span className="garden-path" /></div><span className="future-scene__foot">A wish can change. The memory stays.</span></div>;
    case "people":
      return <div className="idea-scene idea-scene--people"><span className="people-scene__heading">PEOPLE WHO MAKE A LIFE</span><svg className="people-scene__lines" viewBox="0 0 400 300" aria-hidden="true"><path d="M200 150 95 70M200 150 310 60M200 150 90 245M200 150 316 238" /></svg><div className="people-node people-node--center"><b>YOU TWO</b><small>shared memories</small></div><div className="people-node people-node--one">Family</div><div className="people-node people-node--two">Friends</div><div className="people-node people-node--three">A favorite person</div><div className="people-node people-node--four">Your circle</div><span className="people-scene__privacy">VISIBLE ONLY AS YOU CHOOSE</span></div>;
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
          <h1>Eight tabs. Eight different ways to remember.</h1>
          <p>This is a deeper draft of what each chapter could feel like, what you can bring to it, and what she might experience. Sample copy only; your real pages and archive stay as they are.</p>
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
        <footer className="ideas-footer"><span>Draft 02 · Made to personalize</span><p>Choose one tab and send a few details from its checklist. We can shape it together before using any private photos or messages.</p></footer>
      </div>
    </main>
  );
}
