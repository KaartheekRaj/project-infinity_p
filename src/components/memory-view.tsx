import { groupedMemories, memories, people, personRelationships } from "@/lib/mock-data";
import { Memory } from "@/lib/types";
import { SectionHero } from "./section-hero";
import { TimelineSection } from "./timeline-section";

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
    sectionTitle: "Letters and open when",
  },
} satisfies Record<string, { eyebrow: string; title: string; description: string; memories: Memory[]; sectionTitle: string }>;

type MemoryViewKey = keyof typeof views | "people";

function relationshipLabel(personId: string, edge: (typeof personRelationships)[number]) {
  const isSource = edge.fromPersonId === personId;
  const inverse: Record<string, string> = {
    parent_of: "child of",
    child_of: "parent of",
    grandparent_of: "grandchild of",
    spouse_of: "spouse of",
    sibling_of: "sibling of",
    cousin_of: "cousin of",
    friend_of: "friend of",
    partner_of: "partner of",
    pet_of: "owner of",
    custom: "connected to",
  };
  const relation = isSource ? edge.relationType.replaceAll("_", " ") : inverse[edge.relationType] || "connected to";
  return relation;
}

function PeopleView() {
  const personById = new Map(people.map((person) => [person.id, person]));
  const sharedPeople = people.filter((person) => person.visibility === "shared");

  return (
    <section className="mt-12" aria-labelledby="people-title">
      <div className="mb-7">
        <p className="text-[10px] uppercase tracking-[0.3em] text-pink-200/55">The people around us</p>
        <h2 id="people-title" className="mt-2 font-serif text-3xl text-white">People Universe</h2>
        <p className="mt-2 max-w-xl text-sm leading-6 text-white/55">The people connected to this story, and the relationships that bring them together.</p>
      </div>

      {sharedPeople.length ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {sharedPeople.map((person) => {
            const connections = personRelationships
              .filter((edge) => edge.fromPersonId === person.id || edge.toPersonId === person.id)
              .map((edge) => {
                const otherId = edge.fromPersonId === person.id ? edge.toPersonId : edge.fromPersonId;
                const other = personById.get(otherId);
                if (!other || other.visibility !== "shared") return null;
                return {
                  id: edge.id,
                  name: other.preferredName || other.fullName,
                  relation: relationshipLabel(person.id, edge),
                };
              })
              .filter((connection): connection is { id: string; name: string; relation: string } => connection !== null);

            return (
              <article key={person.id} className="rounded-3xl border border-white/10 bg-white/[0.04] p-6">
                <p className="text-[10px] uppercase tracking-[0.24em] text-pink-100/50">{person.relationType || person.personKind || "Person"}</p>
                <h3 className="mt-2 font-serif text-2xl text-white">{person.preferredName || person.fullName}</h3>
                {person.bio ? <p className="mt-3 text-sm leading-6 text-white/60">{person.bio}</p> : null}
                {connections.length ? (
                  <ul className="mt-5 flex flex-wrap gap-2">
                    {connections.map((connection) => (
                      <li key={connection.id} className="rounded-full border border-white/10 px-3 py-1.5 text-xs text-white/60">
                        {connection.relation} · {connection.name}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </article>
            );
          })}
        </div>
      ) : (
        <p className="rounded-3xl border border-dashed border-white/15 p-6 text-white/55">No shared people have been added yet.</p>
      )}
    </section>
  );
}

export function MemoryView({ view }: { view: MemoryViewKey }) {
  if (view === "people") {
    return (
      <main className="min-h-screen bg-[#05030b] px-6 py-16 text-[#f8eef6]">
        <div className="mx-auto max-w-5xl">
          <SectionHero eyebrow="Connected lives" title="People" description="A gentle map of the people who are part of your memories." />
          <PeopleView />
        </div>
      </main>
    );
  }

  const content = views[view];

  return (
    <main className="min-h-screen bg-[#05030b] px-6 py-16 text-[#f8eef6]">
      <div className="mx-auto max-w-5xl">
        <SectionHero eyebrow={content.eyebrow} title={content.title} description={content.description} />
        <TimelineSection title={content.sectionTitle} memories={content.memories} />
      </div>
    </main>
  );
}
