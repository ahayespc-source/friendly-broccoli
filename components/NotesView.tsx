import type { NotesSection } from "@/lib/schema";

interface NotesViewProps {
  title: string;
  sections: NotesSection[];
}

export default function NotesView({ title, sections }: NotesViewProps) {
  return (
    <div className="mx-auto w-full max-w-3xl">
      <h2 className="mb-8 text-center font-serif text-2xl text-ink">{title}</h2>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        {sections.map((section, index) => (
          <section
            key={section.heading}
            className="rounded-lg border border-line bg-paper-raised p-6"
          >
            <div className="mb-3 flex items-center gap-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent-soft font-serif text-sm text-accent">
                {index + 1}
              </span>
              <h3 className="font-serif text-lg text-ink">{section.heading}</h3>
            </div>
            <ul className="flex flex-col gap-2">
              {section.points.map((point, i) => (
                <li key={i} className="flex gap-2 text-sm leading-relaxed text-ink">
                  <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-accent" aria-hidden />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
