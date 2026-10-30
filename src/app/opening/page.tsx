"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

type RecapPhoto = {
  id: string;
  caption: string;
  layout: "hero" | "upper" | "lower";
  image: string;
};

type RecapMessage = {
  id: string;
  date: string;
  sender: string;
  side: "her" | "you";
  text: string;
  atMs: number;
};

type Recap = {
  durationMs: number;
  dateRange: string;
  title: string;
  photos: RecapPhoto[];
  messages: RecapMessage[];
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function normalizeRecap(value: unknown): Recap | null {
  if (isRecord(value) && Array.isArray(value.photos) && Array.isArray(value.messages)) {
    const photos = value.photos.flatMap((item, index): RecapPhoto[] => {
      if (!isRecord(item) || typeof item.image !== "string") return [];
      const layout = item.layout === "upper" || item.layout === "lower" ? item.layout : "hero";
      return [{
        id: typeof item.id === "string" ? item.id : `photo-${index}`,
        caption: typeof item.caption === "string" ? item.caption : "A memory to keep",
        layout,
        image: item.image,
      }];
    });
    const messages = value.messages.flatMap((item, index): RecapMessage[] => {
      if (!isRecord(item) || typeof item.text !== "string") return [];
      return [{
        id: typeof item.id === "string" ? item.id : `message-${index}`,
        date: typeof item.date === "string" ? item.date : "A FAVOURITE DAY",
        sender: typeof item.sender === "string" ? item.sender : "Us",
        side: item.side === "you" ? "you" : "her",
        text: item.text,
        atMs: typeof item.atMs === "number" ? item.atMs : index * 1_500,
      }];
    });
    const durationMs = typeof value.durationMs === "number" && value.durationMs > 0
      ? value.durationMs
      : 10_000;
    if (photos.length && messages.length) {
      return {
        durationMs,
        dateRange: typeof value.dateRange === "string" ? value.dateRange : "A LITTLE RECAP",
        title: typeof value.title === "string" ? value.title : "A thousand little reasons",
        photos,
        messages,
      };
    }
  }

  // Accept the earlier scenes-array API shape so an already-running dev server
  // can still show its photos and messages while its route code refreshes.
  const legacyScenes = Array.isArray(value)
    ? value
    : isRecord(value) && Array.isArray(value.scenes)
      ? value.scenes
      : [];
  const scenes = legacyScenes.filter(isRecord);
  const photos = scenes.flatMap((item, index): RecapPhoto[] => {
    if (typeof item.image !== "string") return [];
    return [{
      id: typeof item.photo === "string" ? item.photo : `legacy-photo-${index}`,
      caption: typeof item.title === "string" ? item.title : "A memory to keep",
      layout: index === 1 ? "upper" : index === 2 ? "lower" : "hero",
      image: item.image,
    }];
  });
  const messages = scenes.flatMap((item, index): RecapMessage[] => {
    if (typeof item.message !== "string") return [];
    return [{
      id: `legacy-message-${index}`,
      date: typeof item.sender === "string" ? item.sender : `MEMORY ${index + 1}`,
      sender: typeof item.sender === "string" ? item.sender : "Us",
      side: index % 2 === 0 ? "her" : "you",
      text: item.message,
      atMs: index * 2_000,
    }];
  });
  return photos.length && messages.length
    ? { durationMs: 10_000, dateRange: "A LITTLE RECAP", title: "A thousand little reasons", photos, messages }
    : null;
}

export default function OpeningPage() {
  const router = useRouter();
  const [recap, setRecap] = useState<Recap | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [loadError, setLoadError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const activeMessageRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    let timer: number | undefined;
    let mounted = true;

    async function beginRecap() {
      try {
        const response = await fetch("/api/cinematic/scenes", { cache: "no-store" });
        if (response.status === 401) {
          router.replace("/");
          return;
        }
        if (!response.ok) throw new Error("Unable to load the private recap");

        const privateRecap = normalizeRecap(await response.json());
        if (!privateRecap) throw new Error("The recap response is incomplete");
        if (!mounted) return;
        setRecap(privateRecap);

        const startedAt = Date.now();
        timer = window.setInterval(() => {
          const nextElapsed = Math.min(Date.now() - startedAt, privateRecap.durationMs);
          setElapsed(nextElapsed);
          if (nextElapsed >= privateRecap.durationMs) {
            if (timer !== undefined) window.clearInterval(timer);
            router.replace("/story");
          }
        }, 80);
      } catch {
        if (mounted) setLoadError(true);
      }
    }

    void beginRecap();
    return () => {
      mounted = false;
      if (timer !== undefined) window.clearInterval(timer);
    };
  }, [retryCount, router]);

  const progress = recap ? Math.min(elapsed / recap.durationMs, 1) : 0;
  const visibleMessages = recap && Array.isArray(recap.messages)
    ? recap.messages.filter((message) => elapsed >= message.atMs)
    : [];
  const activeMessageId = visibleMessages[visibleMessages.length - 1]?.id;

  useEffect(() => {
    activeMessageRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [activeMessageId]);

  if (loadError) {
    return (
      <main className="recap-film recap-film--error">
        <div className="recap-film__stars" aria-hidden="true" />
        <div className="recap-film__glow recap-film__glow--one" aria-hidden="true" />
        <div className="recap-film__glow recap-film__glow--two" aria-hidden="true" />
        <section className="recap-film__error-card">
          <p className="recap-film__brand">PROJECT INFINITY <span>∞</span></p>
          <p className="recap-film__eyebrow"><span /> A LITTLE PAUSE IN THE STARS</p>
          <h1 className="recap-film__error-title">Our memories are taking a moment.</h1>
          <p className="recap-film__error-copy">The recap could not reach its private photos and messages. Try once more in a moment.</p>
          <div className="recap-film__error-actions">
            <button
              className="recap-film__continue"
              onClick={() => {
                setLoadError(false);
                setElapsed(0);
                setRetryCount((count) => count + 1);
              }}
            >
              Replay our recap <span aria-hidden="true">↻</span>
            </button>
            <button className="recap-film__story-link" onClick={() => router.replace("/story")}>
              Continue to our story <span aria-hidden="true">↗</span>
            </button>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="recap-film" aria-label="A cinematic recap of your story">
      {recap?.photos?.[0] ? (
        <div className="recap-film__backdrop" aria-hidden="true">
          <Image src={recap.photos[0].image} alt="" fill sizes="100vw" unoptimized priority />
        </div>
      ) : null}
      <div className="recap-film__shade" aria-hidden="true" />
      <div className="recap-film__stars" aria-hidden="true" />
      <div className="recap-film__glow recap-film__glow--one" aria-hidden="true" />
      <div className="recap-film__glow recap-film__glow--two" aria-hidden="true" />

      <div className="recap-film__frame">
        <header className="recap-film__header">
          <div className="recap-film__topline">
            <p className="recap-film__brand">PROJECT INFINITY <span>∞</span></p>
            <p className="recap-film__date-range">{recap?.dateRange ?? "A LITTLE RECAP"}</p>
          </div>
          <div className="recap-film__heading">
            <p className="recap-film__eyebrow"><span /> OUR LITTLE LOVE STORY</p>
            <h1>{recap?.title ?? "A thousand little reasons"}</h1>
          </div>
        </header>

        <section className="recap-film__stage">
          <div className="recap-film__gallery" aria-label="A few favourite photographs">
            {recap?.photos?.map((photo, index) => (
              <figure
                key={photo.id}
                className={`recap-photo recap-photo--${photo.layout}`}
                style={{ "--photo-index": index } as React.CSSProperties}
              >
                <Image
                  src={photo.image}
                  alt={photo.caption}
                  fill
                  sizes="(max-width: 720px) 45vw, 34vw"
                  unoptimized
                  priority
                />
                <figcaption><span>∞</span> {photo.caption}</figcaption>
              </figure>
            ))}
            <div className="recap-film__gallery-sparkle" aria-hidden="true">✦</div>
          </div>

          <div className="recap-film__conversation">
            <div className="recap-film__conversation-heading">
              <div>
                <p className="recap-film__eyebrow">LITTLE THINGS YOU SAID</p>
                <h2>Saved in my heart.</h2>
              </div>
              <span className="recap-film__heart" aria-hidden="true">♡</span>
            </div>

            <div className="recap-chat" role="log" aria-live="polite" aria-relevant="additions">
              {recap?.messages?.map((message) => {
                const arrived = elapsed >= message.atMs;
                return (
                  <article
                    key={message.id}
                    ref={activeMessageId === message.id ? activeMessageRef : null}
                    className={`recap-chat__message recap-chat__message--${message.side}${arrived ? " is-arrived" : ""}${activeMessageId === message.id ? " is-current" : ""}`}
                    aria-hidden={!arrived}
                  >
                    <div className="recap-chat__meta">
                      <span>{message.sender}</span>
                      <time>{message.date}</time>
                    </div>
                    <p>{message.text}</p>
                  </article>
                );
              })}
              {!recap ? (
                <div className="recap-chat__loading" aria-label="Loading messages">
                  <i /><i /><i />
                </div>
              ) : null}
            </div>
          </div>
        </section>

        <footer className="recap-film__footer">
          <div className="recap-timeline" aria-label="Memories across two months">
            <span className="recap-timeline__date">JUL</span>
            <div className="recap-timeline__track">
              {recap?.messages?.map((message) => (
                <i
                  key={message.id}
                  className={elapsed >= message.atMs ? "is-lit" : ""}
                  style={{ left: `${(message.atMs / (recap.durationMs || 1)) * 100}%` }}
                />
              ))}
              <span className="recap-timeline__beam" style={{ transform: `scaleX(${progress})` }} />
            </div>
            <span className="recap-timeline__date">SEP</span>
          </div>
          <div className="recap-film__closing-line">
            <span>EVERY LITTLE MOMENT LED TO YOU</span>
            <span>OUR STORY CONTINUES <b>∞</b></span>
          </div>
          <div className="recap-film__progress" aria-hidden="true">
            <span style={{ transform: `scaleX(${progress})` }} />
          </div>
        </footer>
      </div>
    </main>
  );
}
