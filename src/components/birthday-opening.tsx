"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { BIRTHDAY_OPENING_DURATION_MS } from "@/lib/birthday-settings";

type BirthdayMemory = {
  id: string;
  text?: string;
  image?: string;
  caption?: string;
};

const wishes = [
  "Today, the universe gets to celebrate you.",
  "Every little memory feels brighter because you are in it.",
  "May this new year bring you all the soft, beautiful things you deserve.",
];

export default function BirthdayOpening() {
  const router = useRouter();
  const [memories, setMemories] = useState<BirthdayMemory[]>([]);
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    let active = true;
    const startedAt = Date.now();
    const timer = window.setInterval(() => {
      const next = Math.min(Date.now() - startedAt, BIRTHDAY_OPENING_DURATION_MS);
      setElapsed(next);
      if (next >= BIRTHDAY_OPENING_DURATION_MS) {
        window.clearInterval(timer);
        router.replace("/story");
      }
    }, 80);

    void fetch("/api/cinematic/scenes", { cache: "no-store" })
      .then(async (response) => {
        if (response.status === 401) {
          router.replace("/");
          return null;
        }
        if (!response.ok) return null;
        return response.json() as Promise<unknown>;
      })
      .then((data) => {
        if (!active || !data || typeof data !== "object") return;
        const value = data as { photos?: unknown; messages?: unknown };
        const photos = Array.isArray(value.photos) ? value.photos : [];
        const messages = Array.isArray(value.messages) ? value.messages : [];
        const photoMemories = photos.flatMap((photo, index): BirthdayMemory[] => {
          if (!photo || typeof photo !== "object") return [];
          const item = photo as { id?: unknown; image?: unknown; caption?: unknown };
          if (typeof item.image !== "string") return [];
          return [{
            id: typeof item.id === "string" ? item.id : `photo-${index}`,
            image: item.image,
            caption: typeof item.caption === "string" ? item.caption : "A little piece of us",
          }];
        });
        const messageMemories = messages.flatMap((message, index): BirthdayMemory[] => {
          if (!message || typeof message !== "object") return [];
          const item = message as { id?: unknown; text?: unknown };
          if (typeof item.text !== "string") return [];
          return [{
            id: typeof item.id === "string" ? item.id : `message-${index}`,
            text: item.text,
          }];
        });
        setMemories([...photoMemories, ...messageMemories]);
      })
      .catch(() => undefined);

    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [router]);

  const progress = Math.min(elapsed / BIRTHDAY_OPENING_DURATION_MS, 1);
  const wishIndex = Math.min(Math.floor(elapsed / 4_000), wishes.length - 1);
  const memoryIndex = memories.length
    ? Math.min(Math.floor((elapsed / BIRTHDAY_OPENING_DURATION_MS) * memories.length), memories.length - 1)
    : -1;
  const currentMemory = memoryIndex >= 0 ? memories[memoryIndex] : null;

  return (
    <main className="birthday-film" aria-label="Birthday celebration opening">
      <div className="birthday-film__stars" aria-hidden="true" />
      <div className="birthday-film__glow" aria-hidden="true" />
      <div className="birthday-film__confetti" aria-hidden="true">
        {Array.from({ length: 24 }, (_, index) => <i key={index} />)}
      </div>
      <div className="birthday-film__content">
        <p className="birthday-film__brand">PROJECT INFINITY <span>∞</span></p>
        <div className="birthday-film__crown" aria-hidden="true">✦</div>
        <p className="birthday-film__eyebrow">TODAY IS YOURS</p>
        <h1>Happy birthday,<br /><em>my favourite person.</em></h1>
        <p className="birthday-film__wish" key={wishIndex}>{wishes[wishIndex]}</p>

        <div className="birthday-film__memory" aria-live="polite">
          {currentMemory?.image ? (
            <figure key={currentMemory.id} className="birthday-film__photo">
              <Image src={currentMemory.image} alt={currentMemory.caption ?? "A shared memory"} fill sizes="(max-width: 640px) 76vw, 360px" unoptimized />
              <figcaption>{currentMemory.caption}</figcaption>
            </figure>
          ) : currentMemory?.text ? (
            <blockquote key={currentMemory.id} className="birthday-film__message">“{currentMemory.text}”</blockquote>
          ) : (
            <div className="birthday-film__memory-placeholder" aria-hidden="true">♡</div>
          )}
        </div>

        <p className="birthday-film__signature">A new chapter begins with you <span>∞</span></p>
        <div className="birthday-film__progress" aria-hidden="true"><span style={{ transform: `scaleX(${progress})` }} /></div>
        <button className="birthday-film__skip" onClick={() => router.replace("/story")}>Continue to our story <span aria-hidden="true">↗</span></button>
      </div>
    </main>
  );
}
