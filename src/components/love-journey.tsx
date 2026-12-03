"use client";

import { useEffect, useState, type CSSProperties } from "react";
import styles from "./love-journey.module.css";

type LoveJourneyProps = {
  onComplete: () => void;
};

const moments = [
  { date: "7 October 2025", title: "The day our paths met", note: "We met at our dance master's birthday—a first moment in the story that would grow between us.", icon: "✦" },
  { date: "21 July 2026", title: "Our first conversation", note: "A conversation that opened a new chapter for us.", icon: "✉" },
  { date: "2 September 2026", title: "The call when you said yes", note: "You asked what mattered, I answered carefully, and you accepted my feelings. That call became our beginning.", icon: "♡" },
];

const steps = ["birthday", "gift", "letter", "roses", "moments", "balloons"] as const;
type Step = (typeof steps)[number];

const heartBurst = [
  { x: "-44px", y: "-60px", delay: "0ms", size: "17px" },
  { x: "-15px", y: "-78px", delay: "55ms", size: "13px" },
  { x: "24px", y: "-66px", delay: "100ms", size: "19px" },
  { x: "53px", y: "-40px", delay: "35ms", size: "14px" },
  { x: "-58px", y: "-12px", delay: "120ms", size: "15px" },
  { x: "60px", y: "8px", delay: "75ms", size: "18px" },
  { x: "-38px", y: "34px", delay: "90ms", size: "12px" },
  { x: "34px", y: "42px", delay: "25ms", size: "16px" },
  { x: "-8px", y: "58px", delay: "140ms", size: "14px" },
  { x: "8px", y: "-42px", delay: "65ms", size: "12px" },
];

function heartParticleStyle(particle: (typeof heartBurst)[number]) {
  return {
    "--heart-x": particle.x,
    "--heart-y": particle.y,
    "--heart-delay": particle.delay,
    "--heart-size": particle.size,
  } as CSSProperties;
}

export default function LoveJourney({ onComplete }: LoveJourneyProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const [opened, setOpened] = useState(false);
  const [popped, setPopped] = useState<number[]>([]);
  const [isExiting, setIsExiting] = useState(false);
  const [birthdayMessage, setBirthdayMessage] = useState("04 December 2026");
  const step: Step = steps[stepIndex];
  const needsPageScroll = step === "moments" || (step === "letter" && opened);

  const next = () => setStepIndex((current) => Math.min(current + 1, steps.length - 1));
  const pop = (index: number) => setPopped((current) => current.includes(index) ? current : [...current, index]);

  useEffect(() => {
    const birthdayStart = new Date("2026-12-04T00:00:00+05:30").getTime();
    const birthdayEnd = new Date("2026-12-05T00:00:00+05:30").getTime();
    const updateBirthdayMessage = () => {
      const now = Date.now();
      if (now >= birthdayStart && now < birthdayEnd) {
        setBirthdayMessage("It’s your day today · 04 December 2026");
        return;
      }
      if (now >= birthdayEnd) {
        setBirthdayMessage("A beautiful birthday memory · 04 December 2026");
        return;
      }
      const remaining = birthdayStart - now;
      const days = Math.floor(remaining / 86400000);
      const hours = Math.floor((remaining % 86400000) / 3600000);
      setBirthdayMessage(`${days}d · ${hours}h until 04 Dec 2026`);
    };
    updateBirthdayMessage();
    const timer = window.setInterval(updateBirthdayMessage, 60000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (popped.length !== 4) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const exitTimer = window.setTimeout(() => setIsExiting(true), reducedMotion ? 0 : 3_600);
    const completeTimer = window.setTimeout(onComplete, reducedMotion ? 100 : 4_500);
    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(completeTimer);
    };
  }, [popped.length, onComplete]);

  return (
    <main className={`journey-shell${isExiting ? " journey-shell--closing" : ""}${needsPageScroll ? " journey-shell--scrollable" : ""}`} aria-live="polite">
      <div className="journey-glow journey-glow--one" />
      <div className="journey-glow journey-glow--two" />
      <div className="journey-petals" aria-hidden="true">✦　♡　✧　·　♡　✦　·　✧</div>
      <section className={`journey-card${step === "birthday" ? " journey-card--birthday" : ""}${step === "moments" ? " journey-card--moments" : ""}${step === "letter" && opened ? " journey-card--letter-expanded" : ""}`}>
        <div className="journey-progress" aria-label={`Chapter ${stepIndex + 1} of ${steps.length}`}>
          {steps.map((item, index) => <span key={item} className={index <= stepIndex ? "is-active" : ""} />)}
        </div>
        <p className="journey-kicker">A LITTLE SURPRISE, MADE WITH LOVE</p>

        {step === "birthday" && <div className="journey-scene journey-scene--birthday">
          <div className="birthday-copy">
            <p className="journey-script">For my favorite person</p>
            <h1>Happy Birthday,<br /><em>Bangaram</em></h1>
            <p className="journey-copy">A little world of memories, made just for you.<br />Ready to wander through it?</p>
            <p className="journey-birthday-date"><span aria-hidden="true">✦</span>{birthdayMessage}</p>
            <button className="journey-button" onClick={next}>Begin our story <span>→</span></button>
            <p className="birthday-signature">MADE WITH LOVE <span>∞</span></p>
          </div>
          <div className="birthday-art" aria-hidden="true">
            <div className="birthday-art-orbit birthday-art-orbit--outer" />
            <div className="birthday-art-orbit birthday-art-orbit--inner" />
            <div className="birthday-art-glow" />
            <span className="birthday-sparkle birthday-sparkle--one">✦</span>
            <span className="birthday-sparkle birthday-sparkle--two">♡</span>
            <span className="birthday-sparkle birthday-sparkle--three">✧</span>
            <div className="birthday-infinity">∞</div>
            <div className="birthday-bears"><span>🐻</span><span>🐰</span></div>
            <div className="birthday-art-note">A little universe<br />made for you</div>
          </div>
        </div>}

        {step === "gift" && <div className="journey-scene">
          <p className="journey-script">One last thing…</p><h2>There’s a little gift<br />waiting for you</h2>
          <button className={`gift-box ${opened ? "is-open" : ""}`} onClick={() => setOpened(true)} aria-label="Open the gift">🎁</button>
          {opened && <><p className="journey-copy">A whole story, wrapped up just for you.</p><button className="journey-button" onClick={next}>Open your letter <span>→</span></button></>}
          {!opened && <p className="journey-hint">Tap the gift to open it</p>}
        </div>}

        {step === "letter" && <div className="journey-scene">
          <p className="journey-script">A message from my heart</p>
          <button className={`journey-envelope ${opened ? "is-open" : ""}`} onClick={() => setOpened(true)} aria-label="Open the letter"><span>♡</span><i>✉</i></button>
          {opened ? <article className="journey-note"><p>To my favorite person,</p><p>Thank you for making ordinary days feel a little more beautiful. I’m grateful for every conversation, every laugh, and every small moment that became ours.</p><p>Here’s to all the memories still waiting for us.</p><p className="journey-signoff">With all my love, always ♡</p></article> : <p className="journey-hint">Tap the envelope to read your note</p>}
          {opened && <button className="journey-button" onClick={() => { setOpened(false); next(); }}>A bouquet for you <span>→</span></button>}
        </div>}

        {step === "roses" && <div className="journey-scene">
          <p className="journey-script">Your rose bouquet</p><div className="rose-bouquet" aria-hidden="true">💐</div>
          <h2>A little color<br />for your beautiful day</h2>
          <p className="journey-copy">Imagine these roses are yours—today and every day you need a reminder of how loved you are.</p>
          <button className="journey-button" onClick={next}>Keep going <span>→</span></button>
        </div>}

        {step === "moments" && <div className="journey-scene journey-scene--wide">
          <p className="journey-script">Our little timeline</p><h2>A few moments,<br />one favorite story</h2>
          <div className="journey-moments">{moments.map((moment) => <article className="journey-moment" key={moment.date}><span className="journey-moment-icon">{moment.icon}</span><div><time>{moment.date}</time><h3>{moment.title}</h3><p>{moment.note}</p></div></article>)}</div>
          <p className="journey-footnote">These are remembered moments—not copied chat messages.</p>
          <button className="journey-button" onClick={next}>A wish for you <span>→</span></button>
        </div>}

        {step === "balloons" && <div className="journey-scene">
          <p className="journey-script">Make a little wish</p><h2>Pop all four<br />love notes</h2>
          <div className={`journey-balloons ${styles.balloons}`}>
            {["U", "are", "My", "Bangaram"].map((word, index) => (
              <div className={styles.balloonWrap} key={word}>
                <button
                  className={`journey-balloon balloon-${index + 1} ${popped.includes(index) ? "is-popped" : ""}`}
                  onClick={() => pop(index)}
                  aria-label={`Pop balloon ${index + 1}`}
                  disabled={popped.includes(index)}
                >
                  {popped.includes(index) ? word : "♡"}
                </button>
                {popped.includes(index) && (
                  <span className={styles.heartBurst} aria-hidden="true">
                    {heartBurst.map((particle, particleIndex) => (
                      <i key={particleIndex} style={heartParticleStyle(particle)}>♥</i>
                    ))}
                  </span>
                )}
              </div>
            ))}
            {popped.length === 4 && (
              <span className={styles.finalHearts} aria-hidden="true">
                {heartBurst.map((particle, particleIndex) => (
                  <i key={particleIndex} style={heartParticleStyle(particle)}>♥</i>
                ))}
              </span>
            )}
          </div>
          {popped.length === 4 ? <div className="journey-bangaram-reveal"><p>U are my</p><strong>Bangaram <span>♡</span></strong><small>Opening the password page…</small></div> : <p className="journey-copy">{popped.length} of 4 popped · tap each balloon</p>}
        </div>}
        <p className="journey-footer">MADE FOR YOU, WITH ALL MY HEART <span>∞</span></p>
      </section>
    </main>
  );
}
