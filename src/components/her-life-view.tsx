"use client";

import Image from "next/image";
import { useState } from "react";
import { herLifePhotos } from "@/lib/her-life-photos";
import styles from "./her-life-gallery.module.css";

type HerLifeVideo = { path: string; date: string; title: string };

const photosPerPage = 4;
const pageCount = 12;
const galleryFrames = Array.from({ length: pageCount * photosPerPage }, (_, index) => {
  const photo = herLifePhotos[index];
  return photo
    ? { ...photo, isPlaceholder: false }
    : {
        slot: index + 1,
        path: "",
        date: "PHOTO SLOT",
        label: "Your photo goes here",
        alt: "",
        isPlaceholder: true,
      };
});

function mediaUrl(path: string) {
  return "/api/private/chats/media?path=" + encodeURIComponent(path);
}

export function HerLifeView({ videos }: { videos: readonly HerLifeVideo[] }) {
  const [page, setPage] = useState(0);
  const [activeTab, setActiveTab] = useState<"photos" | "videos">("photos");
  const visiblePhotos = galleryFrames.slice(page * photosPerPage, (page + 1) * photosPerPage);
  const firstSlot = page * photosPerPage + 1;
  const lastSlot = firstSlot + photosPerPage - 1;

  return (
    <main className="her-life-page">
      <div className="her-life-aurora" aria-hidden="true" />
      <header className="her-life-heading">
        <p className="her-life-eyebrow">HER LIFE · BEFORE US, AND ALWAYS HER OWN</p>
        <h1>She was already<br /><em>her own universe.</em></h1>
        <p className="her-life-intro">A little gallery for all the bright moments that make her, her.</p>
        <span className="her-life-stamp">HER<br />OWN<br />STORY</span>
      </header>

      <div className={styles.tabs} role="tablist" aria-label="Her Life collection">
        <button type="button" role="tab" aria-selected={activeTab === "photos"} className={activeTab === "photos" ? styles.activeTab : ""} onClick={() => setActiveTab("photos")}>
          Photos <span>{galleryFrames.length}</span>
        </button>
        <button type="button" role="tab" aria-selected={activeTab === "videos"} className={activeTab === "videos" ? styles.activeTab : ""} onClick={() => setActiveTab("videos")}>
          Videos she shared <span>{videos.length}</span>
        </button>
      </div>

      {activeTab === "photos" ? (
        <>
          <section className={styles.gallery} aria-label={`Her Life photo frames ${firstSlot} to ${lastSlot}`}>
            {visiblePhotos.map((photo, index) => (
              <figure className={`${styles.frame} ${index === 0 ? styles.landscapeFrame : styles.portraitFrame}`} key={photo.slot}>
                <div className={styles.imageFrame}>
                  {photo.isPlaceholder ? (
                    <div className={styles.photoPlaceholder}>
                      <span aria-hidden="true">✧</span>
                      <strong>FRAME {String(photo.slot).padStart(2, "0")}</strong>
                      <small>Add her photo here</small>
                    </div>
                  ) : (
                    <Image
                      src={mediaUrl(photo.path)}
                      alt={photo.alt}
                      fill
                      sizes={index === 0 ? "(max-width: 760px) 92vw, 1160px" : "(max-width: 760px) 44vw, 380px"}
                      unoptimized
                      onLoad={(event) => {
                        const { naturalWidth, naturalHeight } = event.currentTarget;
                        if (naturalWidth > 0 && naturalHeight > 0) {
                          event.currentTarget.parentElement?.style.setProperty("aspect-ratio", `${naturalWidth} / ${naturalHeight}`);
                        }
                      }}
                    />
                  )}
                </div>
                <figcaption className={styles.frameCaption}>
                  <span>{photo.label}</span>
                  <time>{photo.date}</time>
                </figcaption>
              </figure>
            ))}
          </section>

          <nav className={styles.controls} aria-label="Photo gallery pages">
            <button type="button" onClick={() => setPage((current) => Math.max(0, current - 1))} disabled={page === 0}>
              <span aria-hidden="true">←</span> Previous
            </button>
            <span className={styles.count}>FRAMES {String(firstSlot).padStart(2, "0")}–{String(lastSlot).padStart(2, "0")} <i>·</i> PAGE {String(page + 1).padStart(2, "0")} / {String(pageCount).padStart(2, "0")}</span>
            <button type="button" onClick={() => setPage((current) => Math.min(pageCount - 1, current + 1))} disabled={page === pageCount - 1}>
              Next <span aria-hidden="true">→</span>
            </button>
          </nav>
        </>
      ) : (
        <section className={styles.videoGrid} aria-label="Videos she shared">
          {videos.map((video) => (
            <figure className={styles.videoCard} key={video.path}>
              <video controls playsInline preload="metadata" aria-label={video.title}>
                <source src={mediaUrl(video.path)} type="video/mp4" />
                Your browser does not support video playback.
              </video>
              <figcaption>
                <span>{video.title}</span>
                <time>{video.date} · SHARED BY HER</time>
              </figcaption>
            </figure>
          ))}
        </section>
      )}

      <section className={styles.nameBirthday} aria-labelledby="name-birthday-title">
        <div className={styles.nameBirthdayDate} aria-label="December 4, 2007">
          <span className={styles.nameBirthdayDay}>04</span>
          <span className={styles.nameBirthdayMonth}>DECEMBER</span>
          <span className={styles.nameBirthdayYear}>2007</span>
          <span className={styles.nameBirthdayOrnament} aria-hidden="true">∞</span>
        </div>
        <div className={styles.nameBirthdayCopy}>
          <p className={styles.nameBirthdayEyebrow}>THE DAY MY FAVOURITE PERSON ARRIVED</p>
          <h2 id="name-birthday-title">A beautiful name,<br /><em>a day worth celebrating.</em></h2>
          <div className={styles.nameMeaning}>
            <span>HER NAME</span>
            <h3>Poojitha <i lang="sa">पूजिता</i></h3>
            <p>Often linked to the Sanskrit <i>pūjita</i>: honoured, revered, adored.</p>
          </div>
          <p className={styles.nameBirthdayLetter}>
            On December 4, 2007, the world welcomed you. Years later, on July 21, 2026, our first hello found its way into my life. I’m grateful for both beginnings: the day you arrived, and the day our story started with a simple conversation. Your name carries the feeling of someone cherished; to me, its loveliest meaning is the kindness, honesty, and warmth that are unmistakably yours. Happy birthday, Poojitha. I hope you always feel as loved as you make me feel.
          </p>
          <p className={styles.nameBirthdaySignoff}>With all my heart <span aria-hidden="true">♡</span></p>
        </div>
      </section>

      <footer className="her-life-note">
        <p>Real photographs and little moving memories from her own album.</p>
      </footer>
    </main>
  );
}
