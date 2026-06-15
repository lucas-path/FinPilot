import { getRuntimeView, listRuntimeViews } from "@finpilot/framework/admin/configStorePrisma";
import type { DataProviders } from "@finpilot/framework/backend/providers";
import type { PageKey } from "@finpilot/framework/content/pageSections";
import type { PlannerDraft } from "@finpilot/framework/planner/contract";
import type { ViewConfig, ViewSection } from "@finpilot/framework/admin/configTypes";
import type { LayoutTemplate } from "@finpilot/framework/types/schema";

export type RuntimeViewDraft = {
  draft: PlannerDraft;
  layoutTemplate: LayoutTemplate;
};

function resolveStyleVariant(style: string): "default" | "minimal" | "emphasis" {
  const normalized = style.trim().toLowerCase();

  if (normalized === "editorial" || normalized === "minimal") {
    return "minimal";
  }

  if (normalized === "workspace" || normalized === "emphasis") {
    return "emphasis";
  }

  return "default";
}

function getIntentTokens(value: string): string[] {
  return value
    .toLowerCase()
    .split(/[_\s-]+/)
    .map((token) => token.trim())
    .filter(Boolean);
}

function getVariantMatchScore(params: {
  normalizedIntent: string;
  rawIntent: string;
  variantIntent: string;
}): number {
  const normalized = params.normalizedIntent.toLowerCase();
  const raw = params.rawIntent.toLowerCase();
  const combined = `${normalized} ${raw}`;
  const tokens = getIntentTokens(params.variantIntent);

  if (tokens.length === 0) {
    return -1;
  }

  if (!tokens.every((token) => combined.includes(token))) {
    return -1;
  }

  const rawHitCount = tokens.filter((token) => raw.includes(token)).length;
  return rawHitCount * 10 + tokens.length;
}

async function getViewForPageKey(pageKey: PageKey): Promise<ViewConfig | null> {
  const directId = `${pageKey}_landing`;
  const direct = await getRuntimeView(directId);

  if (direct) {
    return direct;
  }

  const candidates = await listRuntimeViews();
  return candidates.find((view) => view.id.startsWith(`${pageKey}_`) || view.id.includes(pageKey)) ?? null;
}

function parseArticleIntent(normalizedIntent: string, rawIntent: string): string | null {
  const normalized = normalizedIntent.toLowerCase().trim();
  const raw = rawIntent.toLowerCase().trim();

  if (normalized.startsWith("article:")) {
    return normalized.slice("article:".length).trim() || null;
  }

  if (raw.startsWith("article:")) {
    return raw.slice("article:".length).trim() || null;
  }

  return null;
}

function parseSupportIntent(normalizedIntent: string, rawIntent: string): string | null {
  const normalized = normalizedIntent.trim();
  const raw = rawIntent.trim();
  const normalizedLower = normalized.toLowerCase();
  const rawLower = raw.toLowerCase();

  if (normalizedLower === "support") {
    return "";
  }

  if (normalizedLower.startsWith("support:")) {
    return normalized.slice("support:".length).trim();
  }

  if (rawLower === "support" || rawLower === "help") {
    return "";
  }

  if (rawLower.startsWith("support:")) {
    return raw.slice("support:".length).trim();
  }

  if (rawLower.startsWith("help:")) {
    return raw.slice("help:".length).trim();
  }

  if (rawLower.includes("support") || rawLower.includes("help")) {
    return raw;
  }

  return null;
}

function getOrderedSections(view: ViewConfig, normalizedIntent: string, rawIntent: string): ViewSection[] {
  const base = view.sections
    .slice()
    .sort((left, right) => left.order - right.order || right.priority - left.priority);

  const matchedVariant = view.intentVariants
    .map((variant) => ({
      variant,
      score: getVariantMatchScore({
        normalizedIntent,
        rawIntent,
        variantIntent: variant.intent
      })
    }))
    .filter((entry) => entry.score >= 0)
    .sort((left, right) => right.score - left.score)[0]?.variant;

  if (!matchedVariant) {
    return base;
  }

  const byId = new Map(base.map((section) => [section.id, section]));
  const ordered: ViewSection[] = [];

  for (const sectionId of matchedVariant.sectionOrder) {
    const found = byId.get(sectionId);

    if (found) {
      ordered.push(found);
      byId.delete(sectionId);
    }
  }

  for (const remaining of base) {
    if (byId.has(remaining.id)) {
      ordered.push(remaining);
    }
  }

  return ordered;
}

function resolveArticleWorkflow(requested?: string): "getArticles" {
  return requested === "getArticles" ? "getArticles" : "getArticles";
}

function resolveFaqWorkflow(requested?: string): "getFaqs" {
  return requested === "getFaqs" ? "getFaqs" : "getFaqs";
}

function resolveCalculatorWorkflow(requested?: string): "getCalculator" {
  return requested === "getCalculator" ? "getCalculator" : "getCalculator";
}

function sectionToDraftComponent(
  section: ViewSection,
  pageKey: PageKey,
  providers: DataProviders
): PlannerDraft["components"][number] {
  const pageSection = providers.sections.getPageSections(pageKey);
  const variant = resolveStyleVariant(section.style);

  if (section.component === "Hero") {
    return {
      type: "Hero",
      props: {
        ...pageSection.hero,
        variant
      }
    };
  }

  if (section.component === "FeatureGrid") {
    return {
      type: "FeatureGrid",
      props: {
        heading: `${pageSection.label} Highlights`,
        items: pageSection.features,
        variant
      }
    };
  }

  if (section.component === "ArticleList") {
    const workflow = resolveArticleWorkflow(section.workflow);

    return {
      type: "ArticleList",
      workflow,
      props: {
        category: pageSection.articleCategory ?? pageKey,
        heading: pageSection.articleHeading,
        variant,
        limit: section.dataSource.toLowerCase().includes("featured") ? 2 : undefined
      }
    };
  }

  if (section.component === "FAQ") {
    const workflow = resolveFaqWorkflow(section.workflow);

    return {
      type: "FAQ",
      workflow,
      props: {
        category: pageKey,
        variant
      }
    };
  }

  if (section.component === "Calculator") {
    const workflow = resolveCalculatorWorkflow(section.workflow);

    return {
      type: "Calculator",
      workflow,
      props: {
        calculatorType: pageSection.calculatorType
      }
    };
  }

  if (section.component === "CTA") {
    return {
      type: "CTA",
      props: {
        ...pageSection.cta,
        variant
      }
    };
  }

  return {
    type: "Timeline",
    props: {
      milestones: pageSection.timeline
    }
  };
}

async function resolveArticleDraft(slug: string, providers: DataProviders): Promise<RuntimeViewDraft | null> {
  const view = await getRuntimeView("article_detail");

  if (!view) {
    return null;
  }

  const allArticles = await providers.articles.getArticlesByCategory(undefined);
  const article = allArticles.find((candidate) => candidate.slug.toLowerCase() === slug.toLowerCase());

  if (!article) {
    return null;
  }

  const relatedCategory = article.category;

  const sectionById = new Map(view.sections.map((section) => [section.id, section]));
  const components: PlannerDraft["components"] = [];

  for (const sectionId of ["hero", "article_body", "related_articles", "cta"]) {
    const section = sectionById.get(sectionId);
    const variant = section ? resolveStyleVariant(section.style) : "default";

    if (!section) {
      continue;
    }

    if (section.id === "hero") {
      components.push({
        type: "Hero",
        props: {
          title: article.title,
          subtitle: `Category: ${article.category} | Difficulty: ${article.difficulty}`,
          variant,
          actions: [
            { label: "Back to Investing", intent: relatedCategory, variant: "secondary" },
            { label: "Explore Home", intent: "home", variant: "ghost" }
          ]
        }
      });
      continue;
    }

    if (section.id === "article_body") {
      components.push({
        type: "ArticleList",
        workflow: "getArticles",
        props: {
          heading: article.title,
          slug: article.slug,
          mode: "detail",
          variant,
          limit: 1
        }
      });
      continue;
    }

    if (section.id === "related_articles") {
      components.push({
        type: "ArticleList",
        workflow: "getArticles",
        props: {
          category: relatedCategory,
          heading: `More in ${relatedCategory}`,
          mode: "list",
          variant,
          limit: 3
        }
      });
      continue;
    }

    if (section.id === "cta") {
      components.push({
        type: "CTA",
        props: {
          title: "Continue your learning path",
          description: "Open another article or jump back into semantic topic pages.",
          variant,
          actions: [
            { label: "Open Topic View", intent: relatedCategory, variant: "primary" },
            { label: "Go Home", intent: "home", variant: "secondary" }
          ]
        }
      });
    }
  }

  if (components.length < 4) {
    return null;
  }

  return {
    layoutTemplate: view.layoutTemplate,
    draft: {
      pageType: "article",
      components
    }
  };
}

async function resolveSupportDraft(query: string, providers: DataProviders): Promise<RuntimeViewDraft | null> {
  const view = await getRuntimeView("support_center");

  if (!view) {
    return null;
  }

  const supportChatSection = view.sections.find((section) => section.id === "support_chat");
  const variant = supportChatSection ? resolveStyleVariant(supportChatSection.style) : "default";

  return {
    layoutTemplate: view.layoutTemplate,
    draft: {
      pageType: view.id,
      components: [
        {
          type: "SupportChat",
          props: {
            query,
            variant
          }
        }
      ]
    }
  };
}

export async function resolveRuntimeViewDraft(
  normalizedIntent: string,
  rawIntent: string,
  providers: DataProviders
): Promise<RuntimeViewDraft | null> {
  const supportQuery = parseSupportIntent(normalizedIntent, rawIntent);

  if (supportQuery !== null) {
    return resolveSupportDraft(supportQuery, providers);
  }

  const articleSlug = parseArticleIntent(normalizedIntent, rawIntent);

  if (articleSlug) {
    return resolveArticleDraft(articleSlug, providers);
  }

  const pageKey = providers.sections.resolvePageKeyFromIntent(normalizedIntent);

  if (pageKey === "home") {
    return null;
  }

  const view = await getViewForPageKey(pageKey);

  if (!view) {
    return null;
  }

  const orderedSections = getOrderedSections(view, normalizedIntent, rawIntent);
  const components = orderedSections.map((section) => sectionToDraftComponent(section, pageKey, providers));

  if (components.length < 4) {
    return null;
  }

  return {
    layoutTemplate: view.layoutTemplate,
    draft: {
      pageType: pageKey,
      components
    }
  };
}
