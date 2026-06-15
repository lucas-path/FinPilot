type ActionButton = {
  label: string;
  intent?: string;
  href?: string;
  variant?: "primary" | "secondary" | "ghost";
};

type CTAProps = {
  title: string;
  description: string;
  buttonText?: string;
  actions?: ActionButton[];
  variant?: "default" | "minimal" | "emphasis";
};

function getActionHref(action: ActionButton): string {
  if (action.href) {
    return action.href;
  }

  if (action.intent) {
    return `/?intent=${encodeURIComponent(action.intent)}`;
  }

  return "#";
}

function getButtonClass(variant: ActionButton["variant"]): string {
  if (variant === "secondary") {
    return "bg-paper text-ink border border-ink/20";
  }

  if (variant === "ghost") {
    return "bg-transparent text-ink border border-ink/30";
  }

  return "bg-ink text-paper";
}

export default function CTA({ title, description, buttonText, actions = [], variant = "default" }: CTAProps) {
  const resolvedActions =
    actions.length > 0
      ? actions
      : buttonText
        ? [{ label: buttonText, variant: "primary" as const }]
        : [];

  const sectionClass =
    variant === "minimal"
      ? "border-accent/15 bg-paper/75"
      : variant === "emphasis"
        ? "border-signal/60 bg-signal/30"
        : "border-signal/40 bg-signal/20";

  return (
    <section className={`rounded-2xl border p-6 ${sectionClass}`}>
      <h3 className="text-2xl">{title}</h3>
      <p className="mt-2 text-sm text-ink/85">{description}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        {resolvedActions.map((action) => (
          <a
            key={`${action.label}-${action.intent ?? action.href ?? "fallback"}`}
            href={getActionHref(action)}
            className={`rounded-full px-5 py-2 text-sm font-bold ${getButtonClass(action.variant)}`}
          >
            {action.label}
          </a>
        ))}
      </div>
    </section>
  );
}
