import { Memory } from "@/lib/types";

export function MemoryCard({ memory }: { memory: Memory }) {
  return (
    <article className="rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm">
      <p className="text-[10px] uppercase tracking-[0.28em] text-pink-200/70">{memory.memoryDate}</p>
      <h3 className="mt-3 font-serif text-2xl text-white">{memory.title}</h3>
      <p className="mt-3 leading-7 text-white/65">{memory.description}</p>
      <div className="mt-4 flex flex-wrap gap-2 text-xs text-white/55">
        {memory.tags.map((tag) => (
          <span key={tag.id} className="rounded-full border border-white/10 px-3 py-1">
            {tag.label}
          </span>
        ))}
      </div>
    </article>
  );
}
