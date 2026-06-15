import { z } from "zod";
import type { SectionProvider, VersionProvider } from "./providers";
import type { PageKey, PageSections } from "@finpilot/framework/content/pageSections";
import {
  homeAggregatesResponseSchema,
  pageOrderResponseSchema,
  pageSectionsSchema,
  versionResponseSchema
} from "./contracts";

type CachedValue<T> = {
  value: T;
  expiresAt: number;
};

type HomeAggregates = {
  features: Array<{ title: string; description: string }>;
  faqs: Array<{ question: string; answer: string }>;
  timeline: Array<{ label: string; detail: string }>;
};

const defaultCacheTtlMs = 30_000;

function isFresh<T>(entry: CachedValue<T> | null): entry is CachedValue<T> {
  return entry !== null && entry.expiresAt > Date.now();
}

async function fetchJson<T>(url: URL, schema: z.ZodSchema<T>): Promise<T> {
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
  return schema.parse(payload);
}

function buildBackendUrl(baseUrl: string, endpoint: string): URL {
  const normalizedBaseUrl = baseUrl.endsWith("/") ? baseUrl : `${baseUrl}/`;
  const normalizedEndpoint = endpoint.startsWith("/") ? endpoint.slice(1) : endpoint;
  return new URL(normalizedEndpoint, normalizedBaseUrl);
}

export function createRestSectionProvider(baseUrl: string, fallback: SectionProvider): SectionProvider {
  const sectionCache = new Map<PageKey, CachedValue<PageSections>>();
  let pageOrderCache: CachedValue<PageKey[]> | null = null;
  let homeAggregatesCache: CachedValue<HomeAggregates> | null = null;

  async function refreshPageOrder(): Promise<void> {
    const url = buildBackendUrl(baseUrl, "sections/order");
    const response = await fetchJson(url, pageOrderResponseSchema);

    pageOrderCache = {
      value: response.items,
      expiresAt: Date.now() + defaultCacheTtlMs
    };
  }

  async function refreshHomeAggregates(): Promise<void> {
    const url = buildBackendUrl(baseUrl, "sections/home-aggregates");
    const response = await fetchJson(url, homeAggregatesResponseSchema);

    homeAggregatesCache = {
      value: response,
      expiresAt: Date.now() + defaultCacheTtlMs
    };
  }

  async function refreshSection(pageKey: PageKey): Promise<void> {
    const url = buildBackendUrl(baseUrl, `sections/${pageKey}`);
    const response = await fetchJson(url, pageSectionsSchema);

    sectionCache.set(pageKey, {
      value: response,
      expiresAt: Date.now() + defaultCacheTtlMs
    });
  }

  return {
    getPageOrder(): PageKey[] {
      if (!isFresh(pageOrderCache)) {
        void refreshPageOrder().catch(() => {
          // Keep fallback page order when backend is unavailable.
        });
      }

      return pageOrderCache?.value ?? fallback.getPageOrder();
    },
    getPageSections(pageKey: PageKey): PageSections {
      const cached = sectionCache.get(pageKey) ?? null;

      if (!isFresh(cached)) {
        void refreshSection(pageKey).catch(() => {
          // Keep fallback section when backend is unavailable.
        });
      }

      return cached?.value ?? fallback.getPageSections(pageKey);
    },
    resolvePageKeyFromIntent(normalizedIntent: string): PageKey {
      return fallback.resolvePageKeyFromIntent(normalizedIntent);
    },
    getHomeAggregateFeatures(): Array<{ title: string; description: string }> {
      if (!isFresh(homeAggregatesCache)) {
        void refreshHomeAggregates().catch(() => {
          // Keep fallback aggregates when backend is unavailable.
        });
      }

      return homeAggregatesCache?.value.features ?? fallback.getHomeAggregateFeatures();
    },
    getHomeAggregateFaqs(): Array<{ question: string; answer: string }> {
      if (!isFresh(homeAggregatesCache)) {
        void refreshHomeAggregates().catch(() => {
          // Keep fallback aggregates when backend is unavailable.
        });
      }

      return homeAggregatesCache?.value.faqs ?? fallback.getHomeAggregateFaqs();
    },
    getHomeAggregateTimeline(): Array<{ label: string; detail: string }> {
      if (!isFresh(homeAggregatesCache)) {
        void refreshHomeAggregates().catch(() => {
          // Keep fallback aggregates when backend is unavailable.
        });
      }

      return homeAggregatesCache?.value.timeline ?? fallback.getHomeAggregateTimeline();
    }
  };
}

export function createRestVersionProvider(baseUrl: string, fallback: VersionProvider): VersionProvider {
  let cache: CachedValue<string> | null = null;

  async function refreshVersion(): Promise<void> {
    const url = buildBackendUrl(baseUrl, "content/version");
    const response = await fetchJson(url, versionResponseSchema);

    cache = {
      value: response.version,
      expiresAt: Date.now() + defaultCacheTtlMs
    };
  }

  return {
    getContentVersion(): string {
      if (!isFresh(cache)) {
        void refreshVersion().catch(() => {
          // Keep fallback version when backend is unavailable.
        });
      }

      return cache?.value ?? fallback.getContentVersion();
    }
  };
}
