"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { BIRTHDAY_SCENE_DURATION_MS } from "@/lib/birthday-settings";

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
  const [durationMs, setDurationMs] = useState(0);

  useEffect(() => {
    let active = true;
    let timer: number | undefined;

    async function beginSequence() {
      let nextMemories: BirthdayMemory[] = [];
      try {
        const response = await fetch("/api/cinematic/scenes", { cache: "no-store" });
        if (response.status === 401) {
          router.replace("/");
          return;
        }
        if (response.ok) {
          const data = await response.json() as unknown;
          if (data && typeof data === "object") {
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
            nextMemories = [...photoMemories, ...messageMemories];
          }
        }
      } catch {
        nextMemories = [];
      }

      if (!active) return;
      setMemories(nextMemories);
      const sceneCount = Math.max(nextMemories.length, wishes.length);
      const sequenceDuration = sceneCount * BIRTHDAY_SCENE_DURATION_MS;
      setDurationMs(sequenceDuration);
      const startedAt = Date.now();
      timer = window.setInterval(() => {
        const nextElapsed = Math.min(Date.now() - startedAt, sequenceDuration);
        setElapsed(nextElapsed);
        if (nextElapsed >= sequenceDuration) {
          if (timer !== undefined) window.clearInterval(timer);
          router.replace("/story");
        }
      }, 80);
    }

    void beginSequence();

    return () => {
      active = false;
      if (timer !== undefined) window.clearInterval(timer);
    };
  }, [router]);

  const progress = durationMs ? Math.min(elapsed / durationMs, 1) : 0;
  const wishIndex = Math.floor(elapsed / BIRTHDAY_SCENE_DURATION_MS) % wishes.length;
  const memoryIndex = memories.length
    ? Math.min(Math.floor(elapsed / BIRTHDAY_SCENE_DURATION_MS), memories.length - 1)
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
        <p className="birthday-film__brand">INFINITY <span>∞</span></p>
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
