import type { ArticleProvider } from "./providers";
import type { ContentArticle } from "@finpilot/framework/content/contentService";
import { articleResponseSchema } from "./contracts";

async function fetchArticlesFromBackend(baseUrl: string, category?: string): Promise<ContentArticle[]> {
  const normalizedBaseUrl = baseUrl.endsWith("/") ? baseUrl : `${baseUrl}/`;
  const url = new URL("articles", normalizedBaseUrl);

  if (category) {
    url.searchParams.set("category", category);
  }

  const response = await fetch(url, {
    method: "GET",
    headers: {
      Accept: "application/json"
    },
    signal: AbortSignal.timeout(4000),
    cache: "no-store"
  });

  if (!response.ok) {
    throw new Error(`Backend returned ${response.status} for ${url.pathname}`);
  }

  const payload = await response.json();
  const parsed = articleResponseSchema.parse(payload);

  return parsed.items;
}

export function createRestArticleProvider(baseUrl: string, fallback: ArticleProvider): ArticleProvider {
  return {
    async getArticlesByCategory(category?: string): Promise<ContentArticle[]> {
      try {
        return await fetchArticlesFromBackend(baseUrl, category);
      } catch {
        return fallback.getArticlesByCategory(category);
      }
    }
  };
}
