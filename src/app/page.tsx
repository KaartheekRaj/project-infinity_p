"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { CSSProperties, FormEvent, useCallback, useState } from "react";
import { useUnlock } from "@/components/site-shell";
import { CINEMATIC_INTRO_ENABLED } from "@/lib/cinematic-settings";
import { isConfiguredBirthday } from "@/lib/birthday-settings";
import LoveJourney from "@/components/love-journey";

type FloatingItem = {
  id: number;
  left: string;
  delay: string;
  duration: string;
  drift: string;
  size: string;
  symbol: string;
  opacity: number;
};

const floatingItems: FloatingItem[] = [
  {
    id: 1,
    left: "6%",
    delay: "-2s",
    duration: "13s",
    drift: "-24px",
    size: "10px",
    symbol: "♥",
    opacity: 0.42,
  },
  {
    id: 2,
    left: "14%",
    delay: "-7s",
    duration: "16s",
    drift: "28px",
    size: "8px",
    symbol: "✦",
    opacity: 0.34,
  },
  {
    id: 3,
    left: "23%",
    delay: "-3s",
    duration: "14s",
    drift: "-18px",
    size: "9px",
    symbol: "♥",
    opacity: 0.3,
  },
  {
    id: 4,
    left: "31%",
    delay: "-10s",
    duration: "17s",
    drift: "22px",
    size: "11px",
    symbol: "✦",
    opacity: 0.38,
  },
  {
    id: 5,
    left: "40%",
    delay: "-5s",
    duration: "15s",
    drift: "-30px",
    size: "8px",
    symbol: "♥",
    opacity: 0.27,
  },
  {
    id: 6,
    left: "48%",
    delay: "-12s",
    duration: "18s",
    drift: "24px",
    size: "9px",
    symbol: "✦",
    opacity: 0.41,
  },
  {
    id: 7,
    left: "57%",
    delay: "-4s",
    duration: "12s",
    drift: "-16px",
    size: "10px",
    symbol: "♥",
    opacity: 0.29,
  },
  {
    id: 8,
    left: "66%",
    delay: "-9s",
    duration: "16s",
    drift: "18px",
    size: "8px",
    symbol: "✦",
    opacity: 0.33,
  },
  {
    id: 9,
    left: "74%",
    delay: "-1s",
    duration: "14s",
    drift: "-20px",
    size: "10px",
    symbol: "♥",
    opacity: 0.36,
  },
  {
    id: 10,
    left: "83%",
    delay: "-11s",
    duration: "17s",
    drift: "26px",
    size: "9px",
    symbol: "✦",
    opacity: 0.32,
  },
  {
    id: 11,
    left: "91%",
    delay: "-6s",
    duration: "15s",
    drift: "-14px",
    size: "8px",
    symbol: "♥",
    opacity: 0.28,
  },
];

export default function Home() {
  const [password, setPassword] = useState("");
  const [passwordStatus, setPasswordStatus] = useState<
    "idle" | "wrong" | "correct" | "error"
  >("idle");
  const [passwordError, setPasswordError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const { unlockSite, isUnlocked } = useUnlock();
  const router = useRouter();
  const finishJourney = useCallback(() => setShowPassword(true), []);

  async function unlock(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isSubmitting) return;

    setIsSubmitting(true);
    setPasswordStatus("idle");
    setPasswordError("");
    try {
      const response = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: new FormData(event.currentTarget).get("password") }),
      });

      if (response.ok) {
        setPasswordStatus("correct");
        unlockSite();
        const nextPath = isConfiguredBirthday()
          ? "/birthday-opening"
          : CINEMATIC_INTRO_ENABLED
            ? "/opening"
            : "/story";
        router.replace(nextPath);
        return;
      }
      if (response.status === 401) {
        setPasswordStatus("wrong");
      } else {
        setPasswordStatus("error");
        setPasswordError(
          `The login service returned an error (${response.status}). Please try again.`,
        );
      }
    } catch {
      setPasswordStatus("error");
      setPasswordError(
        "Could not reach the login service. Check your connection and try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  if (!showPassword) {
    return <LoveJourney onComplete={finishJourney} />;
  }

  return (
    <main className="landing-shell">
      <div className="landing-bg" />
      <div className="landing-vignette" />
      <div className="landing-grid" />
      <div className="moon-glow" />
      <div className="aurora aurora-left" />
      <div className="aurora aurora-right" />
      <div className="comet comet-one" />
      <div className="comet comet-two" />

      <div className="particles-layer" aria-hidden="true">
        {floatingItems.map((item) => (
          <span
            key={item.id}
            className="floating-particle"
            style={
              {
                left: item.left,
                animationDelay: item.delay,
                animationDuration: item.duration,
                fontSize: item.size,
                opacity: item.opacity,
                "--drift": item.drift,
              } as CSSProperties
            }
          >
            {item.symbol}
          </span>
        ))}
      </div>

      <div className="hills">
        <div className="hill hill-left" />
        <div className="hill hill-center" />
        <div className="hill hill-right" />
      </div>

      <section className="landing-content">
        <div className="glass-card">
          {!isUnlocked ? (
            <>
              <div className="infinity-badge">∞</div>
              <p className="eyebrow">A midnight journey for Bangaram</p>

              <h1 className="hero-title">
                Some places feel like magic.
                <span>Some people are magic.</span>
              </h1>

              <div className="hero-divider" />

              <p className="hero-copy">
                Beyond these hills and beneath this midnight sky, there is a
                little universe waiting only for you.
              </p>

              <p className="hero-quote">
                “Every beautiful road somehow feels better when it leads to
                you.”
              </p>

              <form onSubmit={unlock} className="unlock-form" autoComplete="off">
                <div className="input-wrap">
                  <span className="input-icon">✦</span>
                  <input
                    id="secret-password"
                    name="password"
                    type="password"
                    value={password}
                    onChange={(event) => {
                      setPassword(event.target.value);
                      setPasswordStatus("idle");
                      setPasswordError("");
                    }}
                    placeholder="Enter the secret key"
                    className="secret-input"
                    required
                    autoComplete="new-password"
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                  />
                </div>

                <button
                  type="submit"
                  className="cta-button"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? "Opening..." : "Open your universe"}
                </button>

                {passwordStatus !== "idle" ? (
                  <p
                    className={`password-feedback ${passwordStatus === "correct" ? "password-feedback-success" : "password-feedback-error"}`}
                    role={passwordStatus === "correct" ? "status" : "alert"}
                    aria-live="polite"
                  >
                    {passwordStatus === "correct"
                      ? "Correct password. Opening your universe..."
                      : passwordStatus === "wrong"
                        ? "That key does not open this universe, Bangaram."
                        : passwordError}
                  </p>
                ) : null}
              </form>

              <p className="footer-note">Private · only for your eyes · ∞</p>
            </>
          ) : (
            <>
              <div className="infinity-badge">∞</div>
              <p className="eyebrow">Welcome, Bangaram</p>
              <h2 className="unlock-title">Your journey begins here.</h2>
              <p className="hero-copy unlocked-copy">
                Under a sky full of little wishes, every memory is waiting for
                you.
              </p>
              <Link
                href={isConfiguredBirthday() ? "/birthday-opening" : CINEMATIC_INTRO_ENABLED ? "/opening" : "/story"}
                className="story-link"
              >
                Enter the story
              </Link>
            </>
          )}
        </div>
      </section>
    </main>
  );
}
