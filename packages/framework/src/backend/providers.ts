import {
  getHomeAggregateFaqs,
  getHomeAggregateFeatures,
  getHomeAggregateTimeline,
  getPageOrder,
  getPageSections,
  resolvePageKeyFromIntent,
  type PageKey,
  type PageSections
} from "@finpilot/framework/content/pageSections";
import {
  getArticlesByCategory,
  getContentVersion,
  type ContentArticle
} from "@finpilot/framework/content/contentService";
import { createRestArticleProvider } from "./restArticleProvider";
import { createRestSectionProvider, createRestVersionProvider } from "./restSectionProvider";

export type ArticleProvider = {
  getArticlesByCategory: (category?: string) => Promise<ContentArticle[]>;
};

export type SectionProvider = {
  getPageOrder: () => PageKey[];
  getPageSections: (pageKey: PageKey) => PageSections;
  resolvePageKeyFromIntent: (normalizedIntent: string) => PageKey;
  getHomeAggregateFeatures: () => Array<{ title: string; description: string }>;
  getHomeAggregateFaqs: () => Array<{ question: string; answer: string }>;
  getHomeAggregateTimeline: () => Array<{ label: string; detail: string }>;
};

export type VersionProvider = {
  getContentVersion: () => string;
};

export type DataProviders = {
  articles: ArticleProvider;
  sections: SectionProvider;
  version: VersionProvider;
};

export type ProviderContext = {
  providers: DataProviders;
};

export function createLocalDataProviders(): DataProviders {
  return {
    articles: {
      getArticlesByCategory
    },
    sections: {
      getPageOrder,
      getPageSections,
      resolvePageKeyFromIntent,
      getHomeAggregateFeatures,
      getHomeAggregateFaqs,
      getHomeAggregateTimeline
    },
    version: {
      getContentVersion
    }
  };
}

export function getDataProviders(): DataProviders {
  const localProviders = createLocalDataProviders();
  const provider = process.env.DATA_PROVIDER?.trim().toLowerCase();
  const backendBaseUrl = process.env.BACKEND_API_BASE_URL?.trim();

  if (provider === "local" || provider === "") {
    return localProviders;
  }

  if (provider === "rest" && backendBaseUrl) {
    return {
      ...localProviders,
      articles: createRestArticleProvider(backendBaseUrl, localProviders.articles),
      sections: createRestSectionProvider(backendBaseUrl, localProviders.sections),
      version: createRestVersionProvider(backendBaseUrl, localProviders.version)
    };
  }

  return localProviders;
}

export function createProviderContext(providers?: DataProviders): ProviderContext {
  return {
    providers: providers ?? getDataProviders()
  };
}
