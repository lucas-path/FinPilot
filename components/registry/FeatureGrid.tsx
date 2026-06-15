type FeatureGridItem = {
  title: string;
  description: string;
};

type FeatureGridProps = {
  heading?: string;
  items: FeatureGridItem[];
  variant?: "default" | "minimal" | "emphasis";
};

export default function FeatureGrid({ heading, items, variant = "default" }: FeatureGridProps) {
  const sectionClass =
    variant === "minimal"
      ? "border-accent/10 bg-paper/70"
      : variant === "emphasis"
        ? "border-accent/35 bg-white/90"
        : "border-accent/20 bg-white/75";

  const itemClass =
    variant === "minimal"
      ? "border-accent/10 bg-white/80"
      : variant === "emphasis"
        ? "border-accent/30 bg-signal/10"
        : "border-accent/15 bg-paper/70";

  return (
    <section className={`space-y-3 rounded-2xl border p-5 ${sectionClass}`}>
      {heading && <h3 className="text-2xl">{heading}</h3>}
      <div className="grid gap-3 sm:grid-cols-2">
        {items.map((item, index) => (
          <article key={item.title} className={`rounded-xl border p-4 ${itemClass}`}>
            <img
              src={`/placeholders/feature-${(index % 3) + 1}.svg`}
              alt="Feature placeholder"
              className="mb-3 h-24 w-full rounded-lg border border-accent/10 object-cover"
            />
            <h4 className="text-lg">{item.title}</h4>
            <p className="mt-2 text-sm text-ink/85">{item.description}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
