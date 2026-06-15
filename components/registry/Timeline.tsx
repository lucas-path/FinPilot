type Milestone = {
  label: string;
  detail: string;
};

type TimelineProps = {
  milestones: Milestone[];
  variant?: "default" | "minimal" | "emphasis";
};

export default function Timeline({ milestones, variant = "default" }: TimelineProps) {
  const sectionClass =
    variant === "minimal"
      ? "border-accent/10 bg-paper/70"
      : variant === "emphasis"
        ? "border-accent/35 bg-white/90"
        : "border-accent/20 bg-white/75";

  const itemClass =
    variant === "minimal"
      ? "border-accent/10 bg-white/85"
      : variant === "emphasis"
        ? "border-accent/30 bg-signal/10"
        : "border-accent/15 bg-paper/70";

  return (
    <section className={`space-y-3 rounded-2xl border p-5 ${sectionClass}`}>
      <h3 className="text-2xl">Timeline</h3>
      <ul className="space-y-2">
        {milestones.map((item, index) => (
          <li key={`${item.label}-${index}`} className={`rounded-lg border p-3 ${itemClass}`}>
            <p className="text-sm font-bold uppercase tracking-[0.1em] text-accent">{item.label}</p>
            <p className="mt-1 text-sm text-ink/85">{item.detail}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
