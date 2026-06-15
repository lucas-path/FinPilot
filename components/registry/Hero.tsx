type ActionButton = {
  label: string;
  intent?: string;
  href?: string;
  variant?: "primary" | "secondary" | "ghost";
};

type HeroProps = {
  title: string;
  subtitle?: string;
  cta?: string;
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
    return "bg-paper text-ink border border-accent/25";
  }

  if (variant === "ghost") {
    return "bg-transparent text-accent border border-accent/40";
  }

  return "bg-accent text-paper";
}

export default function Hero({ title, subtitle, cta, actions = [], variant = "default" }: HeroProps) {
  const fallbackActions =
    actions.length > 0
      ? actions
      : cta
        ? [{ label: cta, variant: "primary" as const }]
        : [];

  const variantClass =
    variant === "minimal"
      ? "border-accent/15 bg-paper/80 shadow-none"
      : variant === "emphasis"
        ? "border-accent/40 bg-white shadow-glow"
        : "border-accent/25 bg-white/85 shadow-glow";

  return (
    <section className={`rounded-3xl border p-6 sm:p-8 ${variantClass}`}>
      <div className="grid gap-6 md:grid-cols-[1.2fr,0.8fr] md:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">Financial Literacy</p>
          <h2 className="mt-3 text-3xl leading-tight sm:text-5xl">{title}</h2>
          {subtitle && <p className="mt-4 max-w-3xl text-base text-ink/85 sm:text-lg">{subtitle}</p>}
          {fallbackActions.length > 0 && (
            <div className="mt-6 flex flex-wrap gap-2">
              {fallbackActions.map((action) => (
                <a
                  key={`${action.label}-${action.intent ?? action.href ?? "fallback"}`}
                  href={getActionHref(action)}
                  className={`rounded-full px-5 py-2.5 text-sm font-bold ${getButtonClass(action.variant)}`}
                >
                  {action.label}
                </a>
              ))}
            </div>
          )}
        </div>
        <div className="overflow-hidden rounded-2xl border border-accent/20 bg-white/60">
          <img
            src="/placeholders/hero-education.svg"
            alt="Financial education dashboard placeholder"
            className="h-56 w-full object-cover md:h-full"
          />
        </div>
      </div>
    </section>
  );
}
