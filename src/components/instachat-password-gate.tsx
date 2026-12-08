"use client";

import dynamic from "next/dynamic";
import { FormEvent, useEffect, useState } from "react";
import styles from "./instachat-password-gate.module.css";

const PrivateChatArchive = dynamic(() => import("@/components/private-chat-archive"), { ssr: false });

export default function InstaChatPasswordGate() {
  const [ready, setReady] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/instachat/session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
      body: JSON.stringify({ action: "lock" }),
    }).then((response) => {
      if (!active) return;
      setReady(true);
      if (!response.ok) setError("Please unlock the main site first, then return to InstaChat.");
    }).catch(() => {
      if (!active) return;
      setReady(true);
      setError("Could not secure this archive right now. Refresh and try again.");
    });
    return () => { active = false; };
  }, []);

  async function unlock(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || !password) return;
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/instachat/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
        body: JSON.stringify({ action: "unlock", password }),
      });
      const result = await response.json() as { error?: string };
      if (!response.ok) throw new Error(result.error || "Could not unlock InstaChat.");
      setPassword("");
      setUnlocked(true);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not unlock InstaChat.");
    } finally {
      setBusy(false);
    }
  }

  async function lock() {
    setBusy(true);
    try {
      await fetch("/api/instachat/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
        body: JSON.stringify({ action: "lock" }),
      });
    } finally {
      setUnlocked(false);
      setBusy(false);
    }
  }

  if (unlocked) {
    return <div className={styles.unlocked}><button className={styles.lockButton} type="button" onClick={lock} disabled={busy}>Lock InstaChat</button><PrivateChatArchive /></div>;
  }

  return (
    <main className={styles.page}>
      <section className={styles.card} aria-labelledby="instachat-gate-title">
        <span className={styles.mark} aria-hidden="true">♡</span>
        <p className={styles.eyebrow}>A PRIVATE CHAPTER</p>
        <h1 id="instachat-gate-title">InstaChat</h1>
        <p className={styles.copy}>Enter the separate password to open your conversation archive. The archive locks again whenever you open this tab.</p>
        {!ready ? <p className={styles.status} role="status">Securing the archive…</p> : (
          <form className={styles.form} onSubmit={unlock}>
            <label htmlFor="instachat-password">InstaChat password</label>
            <input id="instachat-password" type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" required disabled={busy || Boolean(error && error.startsWith("Please unlock"))} />
            {error ? <p className={styles.error} role="alert">{error}</p> : null}
            <button className={styles.submit} type="submit" disabled={busy || !password}>{busy ? "Opening privately…" : "Open InstaChat"}</button>
          </form>
        )}
        <p className={styles.privacy}>Private messages and media stay behind this extra lock.</p>
      </section>
    </main>
  );
}
