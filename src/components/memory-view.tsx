import { groupedMemories, memories, people } from "@/lib/mock-data";
import { Memory } from "@/lib/types";
import { SectionHero } from "./section-hero";
import { TimelineSection } from "./timeline-section";
import { LettersView } from "./letters-view";
import { FutureView, MyLifeView } from "./personal-views";

const views = {
  "her-life": {
    eyebrow: "Before our story",
    title: "Her Life",
    description: "The people, places, and little moments that made her who she is.",
    memories: groupedMemories.herLife,
    sectionTitle: "Her life, through the years",
  },
  "my-life": {
    eyebrow: "The other half of our story",
    title: "My Life",
    description: "A place for the memories and milestones that shaped my own path.",
    memories: groupedMemories.myLife,
    sectionTitle: "My life, through the years",
  },
  "our-story": {
    eyebrow: "Two paths, one story",
    title: "Our Story",
    description: "From the first hello to all the moments still becoming ours.",
    memories: groupedMemories.ourStory,
    sectionTitle: "The story so far",
  },
  future: {
    eyebrow: "A little later",
    title: "Our Future",
    description: "Letters and keepsakes saved for the days still ahead of us.",
    memories: groupedMemories.future,
    sectionTitle: "Waiting to be opened",
  },
  conversations: {
    eyebrow: "Words we keep",
    title: "Conversations",
    description: "The words, messages, and exchanges that became part of our story.",
    memories: memories.filter((memory) => memory.typeKey === "conversation"),
    sectionTitle: "Conversation memories",
  },
  letters: {
    eyebrow: "Words from the heart",
    title: "Letters",
    description: "Notes for ordinary days, important days, and all the days in between.",
    memories: memories.filter((memory) => memory.typeKey === "letter"),
    sectionTitle: "Letters for every kind of day",
  },
} satisfies Record<string, { eyebrow: string; title: string; description: string; memories: Memory[]; sectionTitle: string }>;

type MemoryViewKey = keyof typeof views | "people";

function PeopleView() {
  const sharedPeople = people.filter((person) => person.visibility === "shared");

  return (
    <section className="people-page" aria-labelledby="people-title">
      <p className="personal-page-eyebrow">PEOPLE · THE CENTER OF THIS LITTLE UNIVERSE</p>
      <h1 id="people-title">Two lives, one constellation.</h1>
      <p className="people-page-intro">A small map of the two people at the heart of this story. More names belong here only when we both want them here.</p>
      <div className="people-constellation">
        <span className="people-constellation-line" aria-hidden="true" />
        {sharedPeople.map((person, index) => (
          <article className={`people-star people-star--${index === 0 ? "her" : "me"}`} key={person.id}>
            <span className="people-star-orb" aria-hidden="true">{index === 0 ? "♡" : "✦"}</span>
            <p>{index === 0 ? "MY FAVORITE UNIVERSE" : "THE ONE WHO LOVES HER"}</p>
            <h2>{person.preferredName || person.fullName}</h2>
          </article>
        ))}
        <div className="people-constellation-center"><span>∞</span><small>OUR STORY<br />BEGAN · 02 SEP 2026</small></div>
      </div>
      <p className="people-page-note">People are more than names on a page. This space stays small, kind, and shared by choice.</p>
    </section>
  );
}

export function MemoryView({ view }: { view: MemoryViewKey }) {
  if (view === "my-life") return <MyLifeView />;
  if (view === "future") return <FutureView />;

  if (view === "people") {
    return (
      <PeopleView />
    );
  }

  if (view === "letters") {
    return <LettersView birthdayLetter={views.letters.memories[0]} />;
  }

  const content = views[view];

  return (
    <main className="memory-page min-h-screen bg-[#05030b] px-6 py-16 text-[#f8eef6]">
      <div className="mx-auto max-w-5xl">
        <SectionHero eyebrow={content.eyebrow} title={content.title} description={content.description} />
        <TimelineSection title={content.sectionTitle} memories={content.memories} />
      </div>
    </main>
  );
}
