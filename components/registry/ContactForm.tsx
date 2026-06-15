"use client";

type ContactFormProps = {
  title?: string;
  description?: string;
  prefillTopic?: string;
  variant?: "default" | "minimal" | "emphasis";
};

export default function ContactForm({
  title = "Contact Support",
  description = "Tell us what you need help with and our team will follow up.",
  prefillTopic,
  variant = "default"
}: ContactFormProps) {
  const sectionClass =
    variant === "minimal"
      ? "border-accent/10 bg-paper/70"
      : variant === "emphasis"
        ? "border-accent/35 bg-white/90"
        : "border-accent/20 bg-white/75";

  return (
    <section className={`rounded-2xl border p-5 ${sectionClass}`}>
      <h3 className="text-2xl">{title}</h3>
      <p className="mt-1 text-sm text-ink/80">{description}</p>

      <form className="mt-4 grid gap-3 sm:grid-cols-2" onSubmit={(event) => event.preventDefault()}>
        <label className="flex flex-col gap-1 text-sm sm:col-span-1">
          <span className="font-semibold text-ink/80">Name</span>
          <input className="rounded-lg border border-accent/20 bg-white px-3 py-2" type="text" placeholder="Jane Doe" />
        </label>

        <label className="flex flex-col gap-1 text-sm sm:col-span-1">
          <span className="font-semibold text-ink/80">Email</span>
          <input className="rounded-lg border border-accent/20 bg-white px-3 py-2" type="email" placeholder="jane@email.com" />
        </label>

        <label className="flex flex-col gap-1 text-sm sm:col-span-2">
          <span className="font-semibold text-ink/80">Topic</span>
          <input
            className="rounded-lg border border-accent/20 bg-white px-3 py-2"
            type="text"
            defaultValue={prefillTopic}
            placeholder="Support topic"
          />
        </label>

        <label className="flex flex-col gap-1 text-sm sm:col-span-2">
          <span className="font-semibold text-ink/80">Message</span>
          <textarea
            className="min-h-28 rounded-lg border border-accent/20 bg-white px-3 py-2"
            placeholder="Describe your issue and what you have already tried."
          />
        </label>

        <div className="sm:col-span-2">
          <button
            type="submit"
            className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-paper transition hover:brightness-95"
          >
            Submit Support Request
          </button>
        </div>
      </form>
    </section>
  );
}
