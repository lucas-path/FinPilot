"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import ContactForm from "@/components/registry/ContactForm";

type SupportFaq = {
  category: string;
  question: string;
  answer: string;
};

type SupportArticle = {
  slug: string;
  title: string;
  category: string;
  summary: string;
  difficulty: string;
};

type SupportChatProps = {
  query?: string;
  variant?: "default" | "minimal" | "emphasis";
};

type SupportSearchResponse = {
  ok: boolean;
  result?: {
    query: string;
    hasMatches: boolean;
    faqMatches: SupportFaq[];
    articleMatches: SupportArticle[];
  };
};

function getArticleHref(slug: string): string {
  return `/?intent=${encodeURIComponent(`article:${slug}`)}`;
}

export default function SupportChat({
  query,
  variant = "default"
}: SupportChatProps) {
  const [input, setInput] = useState(query ?? "");
  const [submittedQuery, setSubmittedQuery] = useState(query ?? "");
  const [isLoading, setIsLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [hasMatches, setHasMatches] = useState(false);
  const [faqMatches, setFaqMatches] = useState<SupportFaq[]>([]);
  const [articleMatches, setArticleMatches] = useState<SupportArticle[]>([]);

  const sectionClass =
    variant === "minimal"
      ? "border-accent/10 bg-paper/70"
      : variant === "emphasis"
        ? "border-accent/35 bg-white/90"
        : "border-accent/20 bg-white/75";

  const bubbleClass =
    variant === "minimal"
      ? "border-accent/10 bg-white"
      : variant === "emphasis"
        ? "border-accent/30 bg-signal/10"
        : "border-accent/15 bg-paper/70";

  const supportPrompt = useMemo(() => {
    if (submittedQuery.trim().length > 0) {
      return submittedQuery;
    }

    return "How can I rebalance my portfolio and build an emergency fund?";
  }, [submittedQuery]);

  async function submitSearch(nextQuery: string) {
    const trimmed = nextQuery.trim();

    if (!trimmed) {
      return;
    }

    setIsLoading(true);
    setSubmittedQuery(trimmed);

    try {
      const response = await fetch("/api/support/search", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ query: trimmed })
      });

      const payload = (await response.json()) as SupportSearchResponse;

      if (!response.ok || !payload.ok || !payload.result) {
        throw new Error("Support search failed");
      }

      setHasSearched(true);
      setHasMatches(payload.result.hasMatches);
      setFaqMatches(payload.result.faqMatches ?? []);
      setArticleMatches(payload.result.articleMatches ?? []);
    } catch {
      setHasSearched(true);
      setHasMatches(false);
      setFaqMatches([]);
      setArticleMatches([]);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    if (query && query.trim().length > 0) {
      void submitSearch(query);
    }
    // run only on mount for initial query hydration
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <section className={`space-y-4 rounded-2xl border p-5 ${sectionClass}`}>
      <h3 className="text-2xl">Support Chat</h3>

      <form
        className="flex flex-col gap-2 sm:flex-row"
        onSubmit={(event: FormEvent<HTMLFormElement>) => {
          event.preventDefault();
          void submitSearch(input);
        }}
      >
        <input
          value={input}
          onChange={(event) => setInput(event.target.value)}
          className="w-full rounded-xl border border-accent/20 bg-white/80 px-4 py-3 text-sm outline-none ring-accent focus:ring-2"
          placeholder="Ask support anything (ETFs, budgeting, retirement, debt...)"
        />
        <button
          type="submit"
          disabled={isLoading}
          className="rounded-xl bg-signal px-5 py-3 text-sm font-bold text-ink transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isLoading ? "Searching..." : "Search"}
        </button>
      </form>

      <div className="space-y-3">
        {!hasSearched && (
          <div className={`max-w-3xl rounded-2xl border px-4 py-3 text-sm ${bubbleClass}`}>
            Start by asking a question in chat. I will search the knowledge base and either return matching guidance or open a support form.
          </div>
        )}

        {hasSearched && (
          <div className="ml-auto max-w-2xl rounded-2xl bg-accent px-4 py-3 text-sm text-paper">
            {supportPrompt}
          </div>
        )}

        {hasSearched && hasMatches ? (
          <div className={`max-w-3xl space-y-3 rounded-2xl border px-4 py-3 ${bubbleClass}`}>
            <p className="text-sm font-semibold text-accent">I found guidance that lines up with your request.</p>

            {faqMatches.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ink/70">Relevant FAQs</p>
                {faqMatches.map((item) => (
                  <div key={item.question} className="rounded-lg border border-accent/15 bg-white/80 p-3">
                    <p className="text-sm font-semibold">{item.question}</p>
                    <p className="mt-1 text-sm text-ink/85">{item.answer}</p>
                    <p className="mt-2 text-xs uppercase tracking-[0.12em] text-accent/80">{item.category}</p>
                  </div>
                ))}
              </div>
            )}

            {articleMatches.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ink/70">Related Articles</p>
                {articleMatches.map((item) => (
                  <article key={item.slug} className="rounded-lg border border-accent/15 bg-white/80 p-3">
                    <a href={getArticleHref(item.slug)} className="text-sm font-semibold underline-offset-2 hover:underline">
                      {item.title}
                    </a>
                    <p className="mt-1 text-sm text-ink/85">{item.summary}</p>
                    <p className="mt-2 text-xs uppercase tracking-[0.12em] text-accent/80">
                      {item.category} | {item.difficulty}
                    </p>
                  </article>
                ))}
              </div>
            )}
          </div>
        ) : null}

        {hasSearched && !hasMatches ? (
          <div className="space-y-3 max-w-3xl">
            <div className={`rounded-2xl border px-4 py-3 text-sm ${bubbleClass}`}>
              I could not find a close FAQ or article match. Please submit your request and support will follow up.
            </div>
            <ContactForm prefillTopic={submittedQuery} />
          </div>
        ) : null}
      </div>
    </section>
  );
}
