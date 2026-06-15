import type { DataProviders } from "@finpilot/framework/backend/providers";

type SupportFaqMatch = {
  category: string;
  question: string;
  answer: string;
  score: number;
};

type SupportArticleMatch = {
  slug: string;
  title: string;
  category: string;
  summary: string;
  difficulty: string;
  score: number;
};

export type SupportSearchResult = {
  query: string;
  hasMatches: boolean;
  faqMatches: SupportFaqMatch[];
  articleMatches: SupportArticleMatch[];
};

function normalizeText(value: string): string {
  return value.toLowerCase().trim();
}

const stopwords = new Set([
  "a",
  "an",
  "and",
  "are",
  "can",
  "could",
  "do",
  "for",
  "how",
  "i",
  "in",
  "is",
  "it",
  "me",
  "my",
  "of",
  "on",
  "or",
  "should",
  "the",
  "to",
  "we",
  "what",
  "when",
  "where",
  "which",
  "who",
  "why",
  "with",
  "would",
  "you",
  "your"
]);

const conceptDictionary: Record<string, string[]> = {
  etf: ["index", "fund", "diversification", "portfolio"],
  investing: ["portfolio", "returns", "asset", "allocation"],
  retire: ["retirement", "withdrawal", "income", "401k"],
  retirement: ["retire", "withdrawal", "income", "pension"],
  budget: ["budgeting", "expenses", "spending", "cashflow"],
  budgeting: ["budget", "expenses", "spending", "cashflow"],
  saving: ["savings", "emergency", "buffer", "cash"],
  savings: ["saving", "emergency", "buffer", "cash"],
  debt: ["loan", "interest", "payment", "liability"],
  emergency: ["buffer", "savings", "cash", "reserve"]
};

function tokenize(query: string): string[] {
  const baseTokens = normalizeText(query)
    .split(/[^a-z0-9]+/)
    .map((token) => token.trim())
    .filter((token) => token.length >= 3)
    .filter((token) => !stopwords.has(token));

  const expandedMorphology = baseTokens.flatMap((token) => {
    if (token.endsWith("s") && token.length > 3) {
      return [token, token.slice(0, -1)];
    }

    return [token];
  });

  return Array.from(new Set(expandedMorphology));
}

function expandTokens(tokens: string[]): string[] {
  const expanded = new Set(tokens);

  for (const token of tokens) {
    const mapped = conceptDictionary[token];

    if (!mapped) {
      continue;
    }

    for (const related of mapped) {
      expanded.add(related);
    }
  }

  return Array.from(expanded);
}

function scoreText(tokens: string[], haystack: string): number {
  if (tokens.length === 0) {
    return 0;
  }

  const normalizedHaystack = normalizeText(haystack);
  const expandedTokens = expandTokens(tokens);

  return expandedTokens.reduce((score, token) => {
    if (normalizedHaystack.includes(token)) {
      return score + (token.length >= 8 ? 4 : token.length >= 5 ? 3 : 2);
    }

    return score;
  }, 0);
}

function hasEnoughDirectSignal(tokens: string[], haystack: string): boolean {
  const normalizedHaystack = normalizeText(haystack);
  const directHits = tokens.filter((token) => normalizedHaystack.includes(token)).length;
  return directHits >= 1;
}

export async function searchSupportKnowledgeBase(
  query: string,
  providers: DataProviders
): Promise<SupportSearchResult> {
  const normalizedQuery = query.trim();
  const tokens = tokenize(normalizedQuery);

  const pageKeys = providers.sections.getPageOrder();
  const faqMatches: SupportFaqMatch[] = [];

  for (const pageKey of pageKeys) {
    const sections = providers.sections.getPageSections(pageKey);

    for (const faq of sections.faqs) {
      const score = scoreText(tokens, `${faq.question} ${faq.answer} ${pageKey}`);

      if (score > 0 && hasEnoughDirectSignal(tokens, `${faq.question} ${faq.answer} ${pageKey}`)) {
        faqMatches.push({
          category: pageKey,
          question: faq.question,
          answer: faq.answer,
          score
        });
      }
    }
  }

  const allArticles = await providers.articles.getArticlesByCategory(undefined);
  const articleMatches: SupportArticleMatch[] = allArticles
    .map((article) => {
      const score = scoreText(tokens, `${article.title} ${article.body} ${article.category}`);

      return {
        slug: article.slug,
        title: article.title,
        category: article.category,
        summary: article.body.slice(0, 140).trim() + (article.body.length > 140 ? "..." : ""),
        difficulty: article.difficulty,
        score
      };
    })
    .filter((item) => item.score > 0)
    .filter((item) => hasEnoughDirectSignal(tokens, `${item.title} ${item.summary} ${item.category}`))
    .sort((left, right) => right.score - left.score)
    .slice(0, 4);

  const sortedFaqs = faqMatches.sort((left, right) => right.score - left.score).slice(0, 4);
  const bestFaqScore = sortedFaqs[0]?.score ?? 0;
  const bestArticleScore = articleMatches[0]?.score ?? 0;
  const bestScore = Math.max(bestFaqScore, bestArticleScore);
  const hasMatches = bestScore >= 5;

  return {
    query: normalizedQuery,
    hasMatches,
    faqMatches: hasMatches ? sortedFaqs : [],
    articleMatches: hasMatches ? articleMatches : []
  };
}
