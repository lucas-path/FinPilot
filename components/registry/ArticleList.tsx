type Article = {
  slug?: string;
  href?: string;
  title: string;
  summary: string;
  difficulty: string;
  body?: string;
};

type ArticleListProps = {
  category?: string;
  heading?: string;
  slug?: string;
  mode?: "list" | "detail";
  items?: Article[];
  variant?: "default" | "minimal" | "emphasis";
};

function getArticleHref(article: Article): string {
  if (article.href) {
    return article.href;
  }

  if (article.slug) {
    return `/?intent=${encodeURIComponent(`article:${article.slug}`)}`;
  }

  return "#";
}

function getParagraphs(body: string): string[] {
  return body
    .split(/\n\s*\n/g)
    .map((chunk) => chunk.trim())
    .filter(Boolean);
}

export default function ArticleList({ category, heading, mode = "list", items = [], variant = "default" }: ArticleListProps) {
  const sectionClass =
    variant === "minimal"
      ? "border-accent/10 bg-paper/70"
      : variant === "emphasis"
        ? "border-accent/35 bg-white/90"
        : "border-accent/20 bg-white/75";

  const articleClass =
    variant === "minimal"
      ? "border-accent/10 bg-white/85"
      : variant === "emphasis"
        ? "border-accent/30 bg-signal/10"
        : "border-accent/15 bg-paper/75";

  return (
    <section className={`space-y-3 rounded-2xl border p-5 ${sectionClass}`}>
      <h3 className="text-2xl">{heading ?? `Articles: ${category ?? "general"}`}</h3>
      {items.length === 0 && <p className="text-sm text-ink/70">No articles available for this category.</p>}
      <div className="space-y-3">
        {items.map((article, index) => (
          <article key={article.title} className={`rounded-xl border p-4 ${articleClass}`}>
            <div className="grid gap-3 sm:grid-cols-[7rem,1fr] sm:items-start">
              <img
                src={`/placeholders/article-${(index % 2) + 1}.svg`}
                alt="Article placeholder"
                className="h-24 w-full rounded-lg border border-accent/10 object-cover sm:h-20 sm:w-32"
              />
              <div>
              <h4 className="text-lg">
                <a href={getArticleHref(article)} className="underline-offset-2 hover:underline">
                  {article.title}
                </a>
              </h4>
              <p className="mt-1 text-sm text-ink/80">{article.summary}</p>
                <span className="mt-3 inline-flex rounded-full bg-white px-3 py-1 text-xs font-semibold uppercase tracking-[0.12em] text-accent">
                  {article.difficulty}
                </span>
              {mode === "detail" && article.body && (
                <div className="mt-3 space-y-2 text-sm text-ink/90">
                  {getParagraphs(article.body).map((paragraph, index) => (
                    <p key={`${article.title}-${index}`}>{paragraph}</p>
                  ))}
                </div>
              )}
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
