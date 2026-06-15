import {
  createProviderContext,
  type ProviderContext
} from "@finpilot/framework/backend/providers";
import type { PageKey } from "@finpilot/framework/content/pageSections";
import { searchSupportKnowledgeBase } from "@finpilot/framework/support/search";

type WorkflowPayload = Record<string, unknown>;

export type WorkflowContext = ProviderContext;

export type WorkflowHandler = (
  payload: WorkflowPayload,
  context?: WorkflowContext
) => Promise<Record<string, unknown>>;

function getContext(context?: WorkflowContext): WorkflowContext {
  return context ?? createProviderContext();
}

export const getArticles: WorkflowHandler = async (payload, context) => {
  const activeContext = getContext(context);
  const category = typeof payload.category === "string" ? payload.category : undefined;
  const slug = typeof payload.slug === "string" ? payload.slug : undefined;
  const mode = payload.mode === "detail" ? "detail" : "list";
  const heading = typeof payload.heading === "string" ? payload.heading : "Recommended Articles";
  const limit = typeof payload.limit === "number" ? payload.limit : undefined;
  const normalizedCategory = category === "all" ? undefined : category;
  const articles = await activeContext.providers.articles.getArticlesByCategory(normalizedCategory);

  const scopedArticles = slug
    ? articles.filter((article) => article.slug.toLowerCase() === slug.toLowerCase())
    : articles;

  const limitedArticles =
    typeof limit === "number" ? scopedArticles.slice(0, Math.max(1, limit)) : scopedArticles;

  const resolvedHeading = mode === "detail" ? limitedArticles[0]?.title ?? heading : heading;

  return {
    heading: resolvedHeading,
    mode,
    items: limitedArticles.map((article) => ({
      slug: article.slug,
      href: `/?intent=${encodeURIComponent(`article:${article.slug}`)}`,
      title: article.title,
      summary: article.body.slice(0, 140).trim() + (article.body.length > 140 ? "..." : ""),
      difficulty: article.difficulty,
      body: mode === "detail" ? article.body : undefined
    }))
  };
};

export const getFaqs: WorkflowHandler = async (payload, context) => {
  const activeContext = getContext(context);
  const category = typeof payload.category === "string" ? payload.category : "home";

  if (category === "all" || category === "home") {
    return {
      category: "home",
      items: activeContext.providers.sections.getHomeAggregateFaqs()
    };
  }

  const allowedPageKeys = new Set<PageKey>(activeContext.providers.sections.getPageOrder());
  const targetPageKey = allowedPageKeys.has(category as PageKey) ? (category as PageKey) : "investing";

  return {
    category: targetPageKey,
    items: activeContext.providers.sections.getPageSections(targetPageKey).faqs
  };
};

export const getCalculator: WorkflowHandler = async (payload) => {
  const calculatorType =
    payload.calculatorType === "retirement" ||
    payload.calculatorType === "savingsGoal" ||
    payload.calculatorType === "compoundInterest"
      ? payload.calculatorType
      : "compoundInterest";

  return {
    calculatorType
  };
};

export const getSupportAnswers: WorkflowHandler = async (payload, context) => {
  const activeContext = getContext(context);
  const query = typeof payload.query === "string" ? payload.query : "";
  const result = await searchSupportKnowledgeBase(query, activeContext.providers);

  return {
    query: result.query,
    hasMatches: result.hasMatches,
    faqMatches: result.faqMatches.map((item) => ({
      category: item.category,
      question: item.question,
      answer: item.answer
    })),
    articleMatches: result.articleMatches.map((item) => ({
      slug: item.slug,
      title: item.title,
      category: item.category,
      summary: item.summary,
      difficulty: item.difficulty
    }))
  };
};

export function createWorkflows(context?: WorkflowContext) {
  const workflowContext = getContext(context);

  return {
    getArticles: (payload: WorkflowPayload) => getArticles(payload, workflowContext),
    getFaqs: (payload: WorkflowPayload) => getFaqs(payload, workflowContext),
    getCalculator: (payload: WorkflowPayload) => getCalculator(payload, workflowContext),
    getSupportAnswers: (payload: WorkflowPayload) => getSupportAnswers(payload, workflowContext)
  };
}

export const workflows = createWorkflows();

export type WorkflowName = keyof typeof workflows;
