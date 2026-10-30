import { Memory } from "@/lib/types";
import { MemoryCard } from "./memory-card";

function formatYear(year: string) {
  return year === "unknown" ? "Undated memories" : year;
}

export function TimelineSection({ title, memories }: { title: string; memories: Memory[] }) {
  const published = memories.filter((memory) => memory.status === "published").slice();
  published.sort((a, b) => a.memoryDate.localeCompare(b.memoryDate));

  const byYear = new Map<string, Memory[]>();
  published.forEach((memory) => {
    const year = memory.memoryDate.slice(0, 4);
    const key = /^\d{4}$/.test(year) ? year : "unknown";
    const yearMemories = byYear.get(key) || [];
    yearMemories.push(memory);
    byYear.set(key, yearMemories);
  });

  const years = [...byYear.keys()].sort((a, b) => {
    if (a === "unknown") return 1;
    if (b === "unknown") return -1;
    return Number(a) - Number(b);
  });

  return (
    <section className="mt-12" aria-labelledby="timeline-title">
      <div className="mb-7 flex items-end justify-between gap-4">
        <div>
          <p className="text-[10px] uppercase tracking-[0.3em] text-pink-200/55">Collected moments</p>
          <h2 id="timeline-title" className="mt-2 font-serif text-3xl text-white">{title}</h2>
        </div>
        <p className="text-sm text-white/45">{published.length} {published.length === 1 ? "memory" : "memories"}</p>
      </div>

      {years.length ? (
        <div className="space-y-10">
          {years.map((year) => (
            <section key={year} className="grid gap-4 md:grid-cols-[5rem_minmax(0,1fr)]" aria-label={formatYear(year)}>
              <h3 className="pt-1 font-serif text-xl text-pink-100/70">{formatYear(year)}</h3>
              <div className="relative grid gap-4 border-l border-pink-100/15 pl-5">
                {byYear.get(year)?.map((memory) => <MemoryCard key={memory.id} memory={memory} />)}
              </div>
            </section>
          ))}
        </div>
      ) : (
        <div className="rounded-3xl border border-dashed border-white/15 bg-white/[0.03] px-6 py-8">
          <p className="font-serif text-xl text-white/85">This chapter is still waiting for its memories.</p>
          <p className="mt-2 max-w-xl text-sm leading-6 text-white/50">When a published memory belongs here, it will appear in date order. Nothing has been added to this part of the story yet.</p>
        </div>
      )}
    </section>
  );
}
