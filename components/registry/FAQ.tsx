type FAQItem = {
  question: string;
  answer: string;
};

type FAQProps = {
  category?: string;
  items?: FAQItem[];
  variant?: "default" | "minimal" | "emphasis";
};

export default function FAQ({ category, items = [], variant = "default" }: FAQProps) {
  const sectionClass =
    variant === "minimal"
      ? "border-accent/10 bg-paper/70"
      : variant === "emphasis"
        ? "border-accent/35 bg-white/90"
        : "border-accent/20 bg-white/75";

  const detailClass =
    variant === "minimal"
      ? "border-accent/10 bg-white/85"
      : variant === "emphasis"
        ? "border-accent/30 bg-signal/10"
        : "border-accent/15 bg-paper/70";

  return (
    <section className={`space-y-3 rounded-2xl border p-5 ${sectionClass}`}>
      <h3 className="text-2xl">FAQ {category ? `- ${category}` : ""}</h3>
      <div className="space-y-2">
        {items.map((item) => (
          <details key={item.question} className={`rounded-lg border p-3 ${detailClass}`}>
            <summary className="cursor-pointer font-semibold">{item.question}</summary>
            <p className="mt-2 text-sm text-ink/85">{item.answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
