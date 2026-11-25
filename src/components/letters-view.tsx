"use client";

import { useState } from "react";
import type { Memory } from "@/lib/types";

type LetterSummary = Pick<Memory, "title" | "memoryDate" | "description">;

const envelopes = [
  {
    id: "miss-me",
    number: "01",
    title: "Open when you miss me",
    sideNote: "SEALED WITH LOVE",
    status: "A NOTE FOR WHEN YOU MISS ME",
    preview: "Hi, Bangaram. If you opened this because you miss me, take a breath and remember how our story began. We first met at our dance master's birthday on October 7, 2025, and our first conversation on July 21, 2026, brought us closer. I still hold on to that September 2 call—your questions, my honest answers, and your yes. Those moments remind me how grateful I am that we found each other. Until I can be beside you again, carry this with you: you are loved, you matter to me, and you are always in my thoughts.",
    chatExcerpt: [
      { speaker: "Her", date: "22 SEP 2026", text: "Y i luv u andree, ee gen allii time pass madothara luv i didn't need , because of my past life or now I was very scared of relationship may be at that timee , yariguu astu bega connect agila but without knowing myself i got so much connected to u , because the way u respected my thoughts, the trust u gave mee , the luv u showed mee , i thought may be I can't find a more perfect guy than u and whatever i tell u listen patiently, still more are there , example today u were in lot of problem but took time to msg mee that u will not be available today all those small things mattered for mee do muchh and ur giving me thatt" },
      { speaker: "Me", date: "22 SEP 2026", text: "Nan prakara love andre a 2 unknown strangers without knowning any think starts there love without know ning them and after loving to take this love to married life a men or a women they will start changing them self for there love in good manner to make there bonding more stronger, also I need to say a boy also looks his mother in his love when his mother tells the work we won't but when this lover says he does from that time e starts changing him self for both... Still there is more It can't be explained.. Love andre 2heats without expecting a huge expectations where they fell into a dream for there world." },
    ],
    color: "lilac",
  },
  {
    id: "birthday",
    number: "02",
    title: "Open on your birthday",
    sideNote: "04 DECEMBER",
    status: "READY TO OPEN",
    preview: "A birthday wish, a thank-you for our story, and a reminder of how loved you are.",
    chatExcerpt: [],
    color: "rose",
  },
  {
    id: "smile",
    number: "03",
    title: "Open when you need a smile",
    sideNote: "JUST BECAUSE",
    status: "A NOTE JUST FOR YOU",
    preview: "Just a quick note to remind you that you’re my Bangaram. Our story has already given me moments I’ll always smile about—from meeting at our dance master's birthday to the call when you accepted my feelings after asking what mattered. You bring so much happiness into my life, and I hope you give yourself a little of that happiness today. Take a deep breath, find one small thing that makes you smile, and remember I’m cheering for you. I love you, today and always.",
    chatExcerpt: [
      { speaker: "Her", date: "26 OCT 2026", text: "And ur like that with mee thank you for being such aa green flags in my life raa, I am very much blessed to have you nana literally I am in lovee with youu unconditionally raa, please don't ever let all these characters fade away from youu, and I wanted u to be same forever raa, and I know u will be the sameee, pls don't leave me alone and goo raa I can't handle itt already i am heartbroken i know u will not because God has sent u in my life too heal that heart and bring moreeee happiness into my lifeee literally how much ever thanks I tell it won't bee enough but only thing I can sayyy is i will loveeeee youuu soo much forever nana luv u raaa" },
      { speaker: "Me", date: "21 OCT 2026", text: "She is more special bcz she trusted me from her first day of our chats, she is special bcz when I proposed her she asked me about the acceptance of master, parents in this situation I did not even think about it bcz my intentions was only be with her but after some days of love with her me becomeing a some different person which was expecting by my mom that changes was bought by her, she is more special at every day from morning to night she teaches me one or the other wealthy habits. She is more special bcz she thought me how pain full of those 3 days for a girl, she is more special bcz each And every hr she will be thing what if he left me and what if I made some mistake and that could hurt him. Still more is there will send u post my call Ra. (edited)" },
    ],
    color: "pearl",
  },
] as const;

export function LettersView({ birthdayLetter }: { birthdayLetter?: LetterSummary }) {
  const [selectedId, setSelectedId] = useState<(typeof envelopes)[number]["id"]>("birthday");
  const selected = envelopes.find((envelope) => envelope.id === selectedId) ?? envelopes[1];
  const isBirthdayLetter = selected.id === "birthday";

  return (
    <main className="letters-experience">
      <div className="letters-layout">
        <section className="letters-shelf" aria-labelledby="letters-shelf-title">
          <div className="letters-shelf-heading">
            <p className="letters-eyebrow">CHOOSE A LITTLE NOTE</p>
            <h1 id="letters-shelf-title">A few words,<br />saved for you.</h1>
            <p className="letters-intro">Our story keeps the moments.<br />These notes keep the feelings.</p>
          </div>
          <div className="letters-envelope-list" role="group" aria-label="Choose a letter">
            {envelopes.map((envelope) => (
              <button
                key={envelope.id}
                type="button"
                className={`letters-envelope letters-envelope--${envelope.color}${selectedId === envelope.id ? " is-selected" : ""}`}
                onClick={() => setSelectedId(envelope.id)}
                aria-pressed={selectedId === envelope.id}
              >
                <span className="letters-envelope-number">{envelope.number}</span>
                <span className="letters-envelope-title">{envelope.title}</span>
                <span className="letters-envelope-seal" aria-hidden="true">♡</span>
                <span className="letters-envelope-side">{envelope.sideNote}</span>
              </button>
            ))}
          </div>
          <p className="letters-shelf-foot">PICK ONE TO READ <span>✦</span></p>
        </section>

        <section className="letters-reading" aria-live="polite" aria-labelledby="letters-title">
          <p className="letters-eyebrow">A NOTE FOR A REAL MOMENT <span>— {selected.number}</span></p>
          <h2 id="letters-title">Letters that open<br />with care.</h2>
          <p className="letters-reading-intro">For birthdays, quiet evenings, and all the little moments when she deserves to hear what’s in your heart.</p>
          <article className="letters-note-card" key={selected.id}>
            <div className="letters-note-meta">
                <span>{isBirthdayLetter ? birthdayLetter?.memoryDate ?? "04 December 2026" : selected.status}</span>
                <span className="letters-ready">READY TO OPEN</span>
            </div>
            <h3>{isBirthdayLetter ? birthdayLetter?.title ?? selected.title : selected.title}</h3>
            <p>{isBirthdayLetter ? birthdayLetter?.description ?? selected.preview : selected.preview}</p>
            {!isBirthdayLetter && <div className="letters-chat-excerpt">
              <p className="letters-chat-label">LONGER MESSAGES FROM YOUR INSTAGRAM CHATS</p>
              {selected.chatExcerpt.map((message, index) => <div className={`letters-chat-line${message.speaker === "Me" ? " is-me" : ""}`} key={`${selected.id}-${index}`}><span>{message.speaker === "Me" ? "You" : "Her"} · {message.date}</span><p>{message.text}</p></div>)}
            </div>}
          </article>
          <div className="letters-gentle-reminder">
            <span className="letters-reminder-icon">♡</span>
            <p><strong>Keep it yours.</strong><br />A small true detail from your life together will always mean more than a perfect-sounding line.</p>
          </div>
          <p className="letters-signoff">WRITTEN WITH LOVE <span>∞</span></p>
        </section>
      </div>
    </main>
  );
}
