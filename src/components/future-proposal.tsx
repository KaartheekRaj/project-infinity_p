"use client";

import { FormEvent, useEffect, useState } from "react";
import styles from "./future-proposal.module.css";

const proposalTranslations = [
  { language: "English", phrase: "Will you marry me?" },
  { language: "Kannada", phrase: "ನನ್ನನ್ನು ಮದುವೆಯಾಗುತ್ತೀಯಾ?" },
  { language: "Hindi", phrase: "क्या तुम मुझसे शादी करोगी?" },
  { language: "Telugu", phrase: "నన్ను పెళ్లి చేసుకుంటావా?" },
  { language: "Tamil", phrase: "என்னைத் திருமணம் செய்து கொள்வாயா?" },
  { language: "Malayalam", phrase: "എന്നെ വിവാഹം കഴിക്കുമോ?" },
  { language: "Bengali", phrase: "তুমি কি আমাকে বিয়ে করবে?" },
  { language: "Marathi", phrase: "तू माझ्याशी लग्न करशील का?" },
  { language: "Gujarati", phrase: "શું તું મારી સાથે લગ્ન કરીશ?" },
  { language: "Punjabi", phrase: "ਕੀ ਤੂੰ ਮੇਰੇ ਨਾਲ ਵਿਆਹ ਕਰੇਂਗੀ?" },
  { language: "Urdu", phrase: "کیا تم مجھ سے شادی کرو گی؟" },
  { language: "Odia", phrase: "ତୁମେ ମୋତେ ବିବାହ କରିବ କି?" },
  { language: "Spanish", phrase: "¿Te casarías conmigo?" },
  { language: "French", phrase: "Veux-tu m'épouser ?" },
  { language: "German", phrase: "Willst du mich heiraten?" },
  { language: "Italian", phrase: "Vuoi sposarmi?" },
  { language: "Portuguese", phrase: "Queres casar comigo?" },
  { language: "Dutch", phrase: "Wil je met me trouwen?" },
  { language: "Russian", phrase: "Ты выйдешь за меня?" },
  { language: "Japanese", phrase: "結婚してくれますか？" },
  { language: "Korean", phrase: "나와 결혼해 줄래요?" },
  { language: "Chinese", phrase: "你愿意嫁给我吗？" },
  { language: "Arabic", phrase: "هل تقبلين الزواج بي؟" },
  { language: "Turkish", phrase: "Benimle evlenir misin?" },
  { language: "Greek", phrase: "Θα με παντρευτείς;" },
  { language: "Nepali", phrase: "के तिमी मसँग विवाह गर्छौ?" },
  { language: "Indonesian", phrase: "Maukah kamu menikah denganku?" },
  { language: "Swahili", phrase: "Je, utakubali kunioa?" },
  { language: "Thai", phrase: "แต่งงานกับผมนะครับ?" },
  { language: "Vietnamese", phrase: "Em sẽ cưới anh nhé?" },
] as const;

type ProposalStage = "gate" | "ask" | "yes" | "time" | null;
type SavedProposalResponse = { choice: "yes" | "time"; respondedAt: string };

export default function FutureProposal() {
  const [stage, setStage] = useState<ProposalStage>(null);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [translationIndex, setTranslationIndex] = useState(0);
  const [responseError, setResponseError] = useState("");
  const [savedResponse, setSavedResponse] = useState<SavedProposalResponse | null>(null);
  const [responseStatus, setResponseStatus] = useState("");
  const [checkingResponse, setCheckingResponse] = useState(false);

  useEffect(() => {
    if (stage !== "ask") return;
    const timer = window.setInterval(() => {
      setTranslationIndex((current) => (current + 1) % proposalTranslations.length);
    }, 2200);
    return () => window.clearInterval(timer);
  }, [stage]);

  useEffect(() => {
    if (!stage) return;
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape" && !busy) closeProposal();
    }
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [stage, busy]);

  function closeProposal() {
    setStage(null);
    setPassword("");
    setError("");
  }

  async function unlockProposal(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!password || busy) return;
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
        body: JSON.stringify({ password }),
      });
      const result = await response.json() as { error?: string };
      if (!response.ok) throw new Error(result.error || "That key could not open this note.");
      setPassword("");
      setStage("ask");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "The note could not be opened. Try again.");
    } finally {
      setBusy(false);
    }
  }

  async function submitAnswer(choice: "yes" | "time") {
    if (busy) return;
    setBusy(true);
    setResponseError("");
    try {
      const response = await fetch("/api/future/response", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
        body: JSON.stringify({ choice }),
      });
      const result = await response.json() as { error?: string; response?: SavedProposalResponse };
      if (!response.ok || !result.response) throw new Error(result.error || "Your choice could not be saved. Please try again.");
      setSavedResponse(result.response);
      setStage(choice);
    } catch (caught) {
      setResponseError(caught instanceof Error ? caught.message : "Your choice could not be saved. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function checkSavedResponse() {
    setCheckingResponse(true);
    setResponseStatus("");
    try {
      const response = await fetch("/api/future/response", { cache: "no-store" });
      const result = await response.json() as { error?: string; response?: SavedProposalResponse | null };
      if (!response.ok) throw new Error(result.error || "The saved response could not be checked.");
      setSavedResponse(result.response ?? null);
      setResponseStatus(result.response ? "A response is saved below." : "No response has been saved yet.");
    } catch (caught) {
      setResponseStatus(caught instanceof Error ? caught.message : "The saved response could not be checked.");
    } finally {
      setCheckingResponse(false);
    }
  }

  const translation = proposalTranslations[translationIndex];

  return (
    <>
      <button className={styles.entryButton} type="button" onClick={() => setStage("gate")}>
        <span className={styles.entryHeart} aria-hidden="true">♡</span>
        <span><strong>A question from my heart</strong><small>Open only when you feel ready</small></span>
        <span className={styles.entryArrow} aria-hidden="true">↗</span>
      </button>
      <div className={styles.responseCheck}>
        <button className={styles.checkButton} type="button" onClick={checkSavedResponse} disabled={checkingResponse}>
          {checkingResponse ? "Checking…" : "Check saved response"}
        </button>
        <p className={styles.responseDisclosure}>Choices are saved privately so you can check them here later. No message is sent automatically; a later choice replaces the earlier one.</p>
        {responseStatus ? <p className={styles.savedStatus} role="status">{responseStatus}</p> : null}
        {savedResponse ? (
          <p className={styles.savedStatus}>
            {savedResponse.choice === "yes" ? "Yes, with all my heart" : "I need time to think"} · {new Date(savedResponse.respondedAt).toLocaleString()}
          </p>
        ) : null}
      </div>

      {stage ? (
        <div className={styles.backdrop} role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget && !busy) closeProposal();
        }}>
          <section className={styles.dialog} role="dialog" aria-modal="true" aria-labelledby="proposal-title">
            <button className={styles.closeButton} type="button" onClick={closeProposal} aria-label="Close proposal">×</button>
            {stage === "gate" ? (
              <form className={styles.gate} onSubmit={unlockProposal}>
                <span className={styles.eyebrow}>A PRIVATE LITTLE SURPRISE</span>
                <h2 id="proposal-title">One more little key</h2>
                <p>Enter the same secret key that opens our universe.</p>
                <label className={styles.passwordLabel}>
                  <span>Secret key</span>
                  <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" required />
                </label>
                {error ? <p className={styles.error} role="alert">{error}</p> : null}
                <button className={styles.primaryButton} type="submit" disabled={busy || !password}>
                  {busy ? "Opening your note…" : "Open my question"}
                </button>
              </form>
            ) : stage === "ask" ? (
              <div className={styles.proposal}>
                <span className={styles.eyebrow}>NO RUSH · JUST A QUESTION FROM MY HEART</span>
                <div className={styles.ringScene} aria-hidden="true">
                  <span className={styles.ringGlow} />
                  <svg className={styles.ring} viewBox="0 0 160 160" fill="none">
                    <ellipse cx="80" cy="104" rx="42" ry="18" stroke="currentColor" strokeWidth="9" />
                    <path d="M51 91 61 60h38l10 31M61 60l19-26 19 26M61 60l19 31 19-31" stroke="currentColor" strokeWidth="7" strokeLinejoin="round" />
                    <path d="m80 34 8 12-8 14-8-14 8-12Z" fill="#fff4ff" stroke="currentColor" strokeWidth="3" />
                    <path d="m31 48 3 8 8 3-8 3-3 8-3-8-8-3 8-3 3-8ZM128 38l2 6 6 2-6 2-2 6-2-6-6-2 6-2 2-6Z" fill="#f1c97e" />
                  </svg>
                </div>
                <h2 id="proposal-title">Will you marry me?</h2>
                <p className={styles.translation} aria-live="off" key={translation.language}>
                  <span>{translation.language}</span>{translation.phrase}
                </p>
                <p className={styles.gentleNote}>Only if and when it feels right for you. There is no pressure and no deadline.</p>
                <p className={styles.responseDisclosure}>Your choice is saved privately for later checking on this page. Nothing is sent to anyone automatically, and you can change your choice anytime.</p>
                <div className={styles.answerButtons}>
                  <button className={styles.primaryButton} type="button" onClick={() => submitAnswer("yes")} disabled={busy}>{busy ? "Saving privately…" : "Yes, with all my heart"}</button>
                  <button className={styles.secondaryButton} type="button" onClick={() => submitAnswer("time")} disabled={busy}>{busy ? "Saving privately…" : "I need time to think"}</button>
                </div>
                {responseError ? <p className={styles.error} role="alert">{responseError}</p> : null}
                <span className={styles.languageCount}>A little question, in {proposalTranslations.length} languages</span>
              </div>
            ) : (
              <div className={styles.response}>
                <span className={styles.responseHeart} aria-hidden="true">{stage === "yes" ? "♡" : "✧"}</span>
                <h2 id="proposal-title">{stage === "yes" ? "I’ll treasure your yes." : "Take all the time you need."}</h2>
                <p>{stage === "yes" ? "Thank you for sharing your answer. We can talk about our hopes, our families, and the future together, whenever you feel ready." : "This question comes with no deadline. Your feelings matter most, and we can talk whenever you want."}</p>
                <p className={styles.responseDisclosure}>Your choice was saved privately on this website. No automatic notification was sent.</p>
                <button className={styles.secondaryButton} type="button" onClick={closeProposal}>Close this little moment</button>
              </div>
            )}
          </section>
        </div>
      ) : null}
    </>
  );
}
