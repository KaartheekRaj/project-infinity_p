"use client";

import Image from "next/image";
import { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";

type ChatMessage = {
  id: string;
  sender: string;
  isYou: boolean;
  timestamp: number;
  dateKey: string;
  text: string;
  reactions: { emoji: string; actor: string; isYou: boolean }[];
  media: { id: string; url: string; alt: string }[];
  hasUnavailableMedia: boolean;
};

type ChatResponse = {
  messages: ChatMessage[];
  total: number;
  nextOffset: number;
  earliest: string | null;
  latest: string | null;
  months: string[];
  error?: string;
};

type ImportResult = {
  files: number;
  validMessages: number;
  newMessages: number;
  duplicateMessages: number;
  totalMessages?: number;
  latest?: string | null;
};

const pageSize = 80;
const timezone = "Asia/Kolkata";
const backgroundNames = [
  { className: "instachat-namefall--one", text: "Poojitha", lang: "en" },
  { className: "instachat-namefall--two", text: "ಪೂಜಿತಾ", lang: "kn" },
  { className: "instachat-namefall--three", text: "पूजिता", lang: "hi" },
  { className: "instachat-namefall--four", text: "பூஜிதா", lang: "ta" },
  { className: "instachat-namefall--five", text: "Kaartheek", lang: "en" },
  { className: "instachat-namefall--six", text: "పూజిత", lang: "te" },
  { className: "instachat-namefall--seven", text: "પૂજિતા", lang: "gu" },
  { className: "instachat-namefall--eight", text: "ಕಾರ್ತೀக்", lang: "kn" },
  { className: "instachat-namefall--nine", text: "கார்த்திக்", lang: "ta" },
  { className: "instachat-namefall--ten", text: "कार्तिक", lang: "hi" },
  { className: "instachat-namefall--eleven", text: "కార్తీక్", lang: "te" },
  { className: "instachat-namefall--twelve", text: "કાર્તિક", lang: "gu" },
];

async function fetchChatPage(
  offset: number,
  query: string,
  month: string,
  newest = false,
  dateFrom = "",
  dateTo = "",
) {
  const params = new URLSearchParams({ offset: String(offset), limit: String(pageSize) });
  if (query) params.set("q", query);
  if (month) params.set("month", month);
  if (newest) params.set("edge", "newest");
  if (dateFrom) params.set("from", dateFrom);
  if (dateTo) params.set("to", dateTo);
  const response = await fetch(`/api/private/chats?${params.toString()}`, { cache: "no-store" });
  const result = (await response.json()) as ChatResponse;
  if (!response.ok) throw new Error(result.error || "The conversations could not be loaded.");
  return result;
}

function formatDay(dateKey: string) {
  const date = new Date(`${dateKey}T12:00:00+05:30`);
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: timezone,
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

function formatTime(timestamp: number) {
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: timezone,
    hour: "numeric",
    minute: "2-digit",
  }).format(timestamp);
}

function formatRange(earliest: string | null, latest: string | null) {
  if (!earliest || !latest) return "Your private archive";
  const monthDay = new Intl.DateTimeFormat("en-IN", { timeZone: timezone, day: "numeric", month: "short" });
  const year = new Intl.DateTimeFormat("en-IN", { timeZone: timezone, year: "numeric" });
  const first = new Date(`${earliest}T12:00:00+05:30`);
  const last = new Date(`${latest}T12:00:00+05:30`);
  return `${monthDay.format(first)} – ${monthDay.format(last)}, ${year.format(last)}`;
}

function formatMonth(month: string) {
  const date = new Date(`${month}-01T12:00:00+05:30`);
  return new Intl.DateTimeFormat("en-IN", { timeZone: timezone, month: "long", year: "numeric" }).format(date);
}

export default function PrivateChatArchive() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [searchText, setSearchText] = useState("");
  const [appliedQuery, setAppliedQuery] = useState("");
  const [searchVersion, setSearchVersion] = useState(0);
  const [nextOffset, setNextOffset] = useState(0);
  const [total, setTotal] = useState(0);
  const [earliest, setEarliest] = useState<string | null>(null);
  const [latest, setLatest] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(true);
  const [months, setMonths] = useState<string[]>([]);
  const [selectedMonth, setSelectedMonth] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [appliedDateFrom, setAppliedDateFrom] = useState("");
  const [appliedDateTo, setAppliedDateTo] = useState("");
  const [dateFilterError, setDateFilterError] = useState("");
  const [loadNewest, setLoadNewest] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [importPreview, setImportPreview] = useState<ImportResult | null>(null);
  const [importMessage, setImportMessage] = useState("");
  const [importError, setImportError] = useState("");
  const [importBusy, setImportBusy] = useState<"preview" | "import" | null>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const newestMessageRef = useRef<HTMLElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const loadingRef = useRef(false);

  const loadPage = useCallback(async (offset: number, append: boolean) => {
    if (loadingRef.current) return;
    loadingRef.current = true;

    try {
      const result = await fetchChatPage(offset, appliedQuery, selectedMonth, false, appliedDateFrom, appliedDateTo);
      setMessages((current) => append ? [...current, ...result.messages] : result.messages);
      setNextOffset(result.nextOffset);
      setTotal(result.total);
      setEarliest(result.earliest);
      setLatest(result.latest);
      setMonths(result.months);
      setHasMore(result.nextOffset < result.total);
    } catch (caught) {
      setHasMore(false);
      setError(caught instanceof Error ? caught.message : "The conversations could not be loaded.");
    } finally {
      loadingRef.current = false;
      setLoading(false);
    }
  }, [appliedDateFrom, appliedDateTo, appliedQuery, selectedMonth]);

  useEffect(() => {
    let active = true;
    loadingRef.current = true;

    async function loadFirstPage() {
      try {
        const result = await fetchChatPage(0, appliedQuery, selectedMonth, loadNewest, appliedDateFrom, appliedDateTo);
        if (!active) return;
        setMessages(result.messages);
        setNextOffset(result.nextOffset);
        setTotal(result.total);
        setEarliest(result.earliest);
        setLatest(result.latest);
        setMonths(result.months);
        setHasMore(result.nextOffset < result.total);
        setError("");
      } catch (caught) {
        if (!active) return;
        setHasMore(false);
        setError(caught instanceof Error ? caught.message : "The conversations could not be loaded.");
      } finally {
        if (active) {
          loadingRef.current = false;
          setLoading(false);
        }
      }
    }

    void loadFirstPage();
    return () => {
      active = false;
      loadingRef.current = false;
    };
  }, [appliedDateFrom, appliedDateTo, appliedQuery, loadNewest, searchVersion, selectedMonth]);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || !hasMore || loading) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setLoading(true);
          setError("");
          void loadPage(nextOffset, true);
        }
      },
      { rootMargin: "700px 0px" },
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [hasMore, loading, loadPage, nextOffset]);

  const rangeLabel = useMemo(() => formatRange(earliest, latest), [earliest, latest]);

  useEffect(() => {
    if (loadNewest && !loading && messages.length) {
      newestMessageRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
    }
  }, [loadNewest, loading, messages.length]);

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setHasMore(true);
    setError("");
    setAppliedQuery(searchText.trim());
    setSelectedMonth("");
    setDateFrom("");
    setDateTo("");
    setAppliedDateFrom("");
    setAppliedDateTo("");
    setDateFilterError("");
    setLoadNewest(false);
    setSearchVersion((version) => version + 1);
  }

  function submitDateRange(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (dateFrom && dateTo && dateFrom > dateTo) {
      setDateFilterError("The start date must be on or before the end date.");
      return;
    }
    setDateFilterError("");
    setSelectedMonth("");
    setAppliedDateFrom(dateFrom);
    setAppliedDateTo(dateTo);
    setLoadNewest(false);
    setLoading(true);
    setHasMore(true);
    setError("");
    setSearchVersion((version) => version + 1);
  }

  function clearDateRange() {
    setDateFrom("");
    setDateTo("");
    setAppliedDateFrom("");
    setAppliedDateTo("");
    setDateFilterError("");
    setLoadNewest(false);
    setLoading(true);
    setHasMore(true);
    setError("");
    setSearchVersion((version) => version + 1);
  }

  async function submitImport(action: "preview" | "import") {
    if (!selectedFiles.length || importBusy) return;
    setImportBusy(action);
    setImportError("");
    setImportMessage("");
    try {
      const formData = new FormData();
      formData.set("action", action);
      selectedFiles.forEach((file) => formData.append("files", file));
      const response = await fetch("/api/private/chats/import", { method: "POST", body: formData });
      const result = await response.json() as ImportResult & { error?: string };
      if (!response.ok) throw new Error(result.error || "The export could not be processed.");
      setImportPreview(result);
      if (action === "import") {
        setImportMessage(`Imported ${result.files} ${result.files === 1 ? "file" : "files"}. ${result.newMessages.toLocaleString()} new messages added; ${result.duplicateMessages.toLocaleString()} duplicates were already in the archive.`);
        setSelectedFiles([]);
        if (fileInputRef.current) fileInputRef.current.value = "";
        setSearchText("");
        setAppliedQuery("");
        setSelectedMonth("");
        setDateFrom("");
        setDateTo("");
        setAppliedDateFrom("");
        setAppliedDateTo("");
        setDateFilterError("");
        setLoadNewest(true);
        setLoading(true);
        setHasMore(false);
        setError("");
        setSearchVersion((version) => version + 1);
      }
    } catch (caught) {
      setImportError(caught instanceof Error ? caught.message : "The export could not be processed.");
    } finally {
      setImportBusy(null);
    }
  }

  function jumpToNewest() {
    setSearchText("");
    setAppliedQuery("");
    setSelectedMonth("");
    setDateFrom("");
    setDateTo("");
    setAppliedDateFrom("");
    setAppliedDateTo("");
    setDateFilterError("");
    setLoadNewest(true);
    setLoading(true);
    setHasMore(false);
    setError("");
    setSearchVersion((version) => version + 1);
  }

  return (
    <main className="instachat-page">
      <div className="instachat-sky" aria-hidden="true">
        <div className="instachat-sky__glow" />
        <div className="instachat-sky__stars" />
        <div className="instachat-aurora instachat-aurora--left" />
        <div className="instachat-aurora instachat-aurora--right" />
        <div className="instachat-sky__halo" />
        {Array.from({ length: 12 }, (_, index) => (
          <span key={index} className={`instachat-heart instachat-heart--${[
            "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve",
          ][index]}`}>
            {index % 2 === 0 ? "\u2661" : "\u2665"}
          </span>
        ))}
        {backgroundNames.map((name) => (
          <span key={name.className} lang={name.lang} className={`instachat-namefall ${name.className}`}>
            {name.text}
          </span>
        ))}
      </div>

      <div className="instachat-content">
        <header className="instachat-intro">
          <p className="instachat-eyebrow"><span aria-hidden="true">∞</span> OUR LITTLE UNIVERSE</p>
          <h1>InstaChat</h1>
          <p className="instachat-subtitle">Every message has a place in the story we keep.</p>
          <div className="instachat-orbit" aria-hidden="true"><span>♡</span></div>
        </header>

        <section className="instachat-archive" aria-labelledby="instachat-archive-title" aria-busy={loading}>
          <div className="instachat-archive__topline">
            <div>
              <p className="instachat-section-kicker">A growing archive</p>
              <h2 id="instachat-archive-title">Our conversations</h2>
              <p className="instachat-range">{rangeLabel}</p>
            </div>
            <span className="instachat-status"><i aria-hidden="true" /> PRIVATE ARCHIVE</span>
          </div>

          <form className="instachat-tools" onSubmit={submitSearch} role="search">
            <label className="instachat-search">
              <span aria-hidden="true">⌕</span>
              <input
                className="instachat-search__input"
                type="search"
                value={searchText}
                onChange={(event) => setSearchText(event.target.value)}
                placeholder="Search a message or date"
                aria-label="Search conversations"
                disabled={loading}
              />
            </label>
            <button className="instachat-filter" type="submit" disabled={loading}>Search <span aria-hidden="true">↗</span></button>
          </form>

          <div className="instachat-navigation" aria-label="Archive navigation">
            <label className="instachat-month-picker">
              <span>Browse by month</span>
              <select
                value={selectedMonth}
                onChange={(event) => {
                  setLoading(true);
                  setHasMore(true);
                  setError("");
                  setLoadNewest(false);
                  setSelectedMonth(event.target.value);
                  setDateFrom("");
                  setDateTo("");
                  setAppliedDateFrom("");
                  setAppliedDateTo("");
                  setDateFilterError("");
                }}
                disabled={loading || months.length === 0}
                aria-label="Browse conversations by month"
              >
                <option value="">All months</option>
                {months.map((month) => <option value={month} key={month}>{formatMonth(month)}</option>)}
              </select>
            </label>
            <button className="instachat-jump-newest" type="button" onClick={jumpToNewest} disabled={loading || !total}>
              Jump to newest <span aria-hidden="true">↓</span>
            </button>
          </div>

          <form className="instachat-date-filter" onSubmit={submitDateRange} aria-label="Filter chats by date range">
            <label>
              <span>From</span>
              <input type="date" value={dateFrom} max={dateTo || undefined} onChange={(event) => { setDateFrom(event.target.value); setDateFilterError(""); }} />
            </label>
            <span className="instachat-date-filter__separator" aria-hidden="true">to</span>
            <label>
              <span>To</span>
              <input type="date" value={dateTo} min={dateFrom || undefined} onChange={(event) => { setDateTo(event.target.value); setDateFilterError(""); }} />
            </label>
            <button className="instachat-date-filter__apply" type="submit" disabled={loading}>Show dates</button>
            {appliedDateFrom || appliedDateTo ? (
              <button className="instachat-date-filter__clear" type="button" onClick={clearDateRange} disabled={loading}>Clear dates</button>
            ) : null}
            {dateFilterError ? <p className="instachat-date-filter__error" role="alert">{dateFilterError}</p> : null}
          </form>
          {appliedDateFrom || appliedDateTo ? (
            <p className="instachat-date-filter__summary" role="status">
              Showing {total.toLocaleString()} {total === 1 ? "message" : "messages"} from {appliedDateFrom || "the beginning"} to {appliedDateTo || "the latest date"}.
            </p>
          ) : null}

          <section className="instachat-import" aria-labelledby="instachat-import-title">
            <div className="instachat-import__copy">
              <p className="instachat-section-kicker">Add this week’s chapter</p>
              <h3 id="instachat-import-title">Import Instagram chats</h3>
              <p>Choose one or more <code>message_*.json</code> files from your latest Instagram export. Your private files stay on this app’s server.</p>
            </div>
            <div className="instachat-import__controls">
              <label className="instachat-file-picker">
                <span>{selectedFiles.length ? `${selectedFiles.length} JSON ${selectedFiles.length === 1 ? "file" : "files"} selected` : "Choose JSON exports"}</span>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".json,application/json"
                  multiple
                  onChange={(event) => {
                    setSelectedFiles(Array.from(event.currentTarget.files ?? []));
                    setImportPreview(null);
                    setImportMessage("");
                    setImportError("");
                  }}
                  aria-label="Choose Instagram message JSON exports"
                />
              </label>
              <button type="button" className="instachat-import__button" disabled={!selectedFiles.length || importBusy !== null} onClick={() => void submitImport("preview")}>
                {importBusy === "preview" ? "Checking…" : "Preview changes"}
              </button>
            </div>
            {importPreview ? (
              <div className="instachat-import__preview" role="status" aria-live="polite">
                <span><b>{importPreview.newMessages.toLocaleString()}</b> new</span>
                <span><b>{importPreview.duplicateMessages.toLocaleString()}</b> duplicates</span>
                <span><b>{importPreview.validMessages.toLocaleString()}</b> messages checked</span>
                {selectedFiles.length ? (
                  <button type="button" className="instachat-import__confirm" disabled={importBusy !== null} onClick={() => void submitImport("import")}>
                    {importBusy === "import" ? "Importing…" : "Import and refresh"}
                  </button>
                ) : null}
              </div>
            ) : null}
            {importMessage ? <p className="instachat-import__result" role="status">{importMessage}</p> : null}
            {importError ? <p className="instachat-import__error" role="alert">{importError}</p> : null}
          </section>

          <p className="instachat-note">
            {total.toLocaleString()} {total === 1 ? "message" : "messages"} {appliedQuery ? `matched “${appliedQuery}”.` : "in your export, shown from the beginning."} New JSON exports are merged automatically when placed in the same private export folder.
          </p>

          <div className="instachat-timeline" aria-label="Conversation timeline">
            {messages.map((message, index) => {
              const previous = messages[index - 1];
              const startsDay = !previous || previous.dateKey !== message.dateKey;
              return (
                <div key={message.id}>
                  {startsDay ? <div className="instachat-date"><span /> {formatDay(message.dateKey)} <span /></div> : null}
                  <article ref={index === messages.length - 1 ? newestMessageRef : null} className={`instachat-message ${message.isYou ? "instachat-message--you" : "instachat-message--her"}`}>
                    <span className="instachat-message__sender">{message.isYou ? "YOU" : message.sender}</span>
                    {message.text !== "Attachment or content not included in this export." || !message.media.length ? (
                      <p>{message.text}</p>
                    ) : null}
                    {message.media.length ? (
                      <div className="instachat-message__media" aria-label="Photos shared in this message">
                        {message.media.map((media) => (
                          <figure className="instachat-message__photo" key={media.id}>
                            <Image src={media.url} alt={media.alt} width={1200} height={900} unoptimized sizes="(max-width: 600px) 80vw, 460px" />
                          </figure>
                        ))}
                      </div>
                    ) : null}
                    {message.hasUnavailableMedia ? (
                      <p className="instachat-message__missing-media">Some photo files were not included with this export.</p>
                    ) : null}
                    {message.reactions.length ? (
                      <ul className="instachat-reactions" aria-label="Message reactions">
                        {message.reactions.map((reaction, reactionIndex) => (
                          <li
                            key={`${message.id}-${reaction.actor}-${reaction.emoji}-${reactionIndex}`}
                            className="instachat-reaction"
                            title={`${reaction.isYou ? "You" : reaction.actor} reacted`}
                            aria-label={`${reaction.isYou ? "You" : reaction.actor} reacted ${reaction.emoji}`}
                          >
                            <span className="instachat-reaction__emoji">{reaction.emoji}</span>
                            <span>{reaction.isYou ? "You" : reaction.actor}</span>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                    <time dateTime={new Date(message.timestamp).toISOString()}>{formatTime(message.timestamp)}</time>
                  </article>
                </div>
              );
            })}

            {error ? (
              <div className="instachat-load-state" role="alert">
                <p>{error}</p>
                <button type="button" onClick={() => { setLoading(true); setError(""); void loadPage(nextOffset, messages.length > 0); }}>Try again</button>
              </div>
            ) : null}
            {!loading && !error && messages.length === 0 ? (
              <p className="instachat-empty">{appliedQuery ? "No messages matched that search." : "No messages were found in the private export."}</p>
            ) : null}
            {loading ? <p className="instachat-loading" role="status">Gathering the next little chapter…</p> : null}
            {hasMore && !error ? <div ref={sentinelRef} className="instachat-sentinel" aria-hidden="true" /> : null}
            {!hasMore && messages.length > 0 && !error ? (
              <div className="instachat-future-note">
                <span aria-hidden="true">✧</span>
                <p>You’ve reached the end of the conversations in this export.</p>
              </div>
            ) : null}
          </div>
        </section>

        <p className="instachat-footer"><span aria-hidden="true">♡</span> kept private, close, and in your hands</p>
      </div>
    </main>
  );
}
