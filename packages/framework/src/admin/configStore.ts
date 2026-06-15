import type { SiteSettings, ViewConfig } from "@finpilot/framework/admin/configTypes";
import { siteSettingsSchema, viewConfigSchema } from "@finpilot/framework/admin/configTypes";

type ConfigState = {
  site: SiteSettings;
  views: Record<string, ViewConfig>;
};

const defaultState: ConfigState = {
  site: {
    siteId: "finpilot-main",
    siteName: "FinPilot",
    activeLayout: "marketing",
    zoneLayouts: {
      website: "marketing",
      auth: "auth",
      platform: "dashboard"
    },
    layouts: [
      {
        id: "marketing",
        label: "Financial Services Marketing",
        maxWidth: "1440px",
        headerStyle: "sticky",
        contentWidth: "1200px",
        sectionGap: "large",
        animationStyle: "fade-up"
      },
      {
        id: "dashboard",
        label: "Operations Dashboard",
        maxWidth: "1600px",
        headerStyle: "static",
        contentWidth: "1360px",
        sectionGap: "medium",
        animationStyle: "stagger"
      },
      {
        id: "docs",
        label: "Documentation",
        maxWidth: "1280px",
        headerStyle: "sticky",
        contentWidth: "1120px",
        sectionGap: "compact",
        animationStyle: "none"
      },
      {
        id: "workspace",
        label: "Workspace",
        maxWidth: "100%",
        headerStyle: "static",
        contentWidth: "100%",
        sectionGap: "medium",
        animationStyle: "none"
      },
      {
        id: "auth",
        label: "Authentication",
        maxWidth: "900px",
        headerStyle: "static",
        contentWidth: "680px",
        sectionGap: "compact",
        animationStyle: "fade-up"
      }
    ]
  },
  views: {
    investing_landing: {
      id: "investing_landing",
      title: "Investment Landing Page",
      layout: "marketing",
      layoutTemplate: "magazine",
      sections: [
        {
          id: "hero",
          component: "Hero",
          dataSource: "viewContent.hero",
          style: "modern",
          order: 1,
          priority: 100,
          animation: "fade-in",
          relationships: {
            dependsOn: [],
            intentPriority: ["beginner", "advanced"]
          }
        },
        {
          id: "benefits",
          component: "FeatureGrid",
          dataSource: "featuredBenefits",
          style: "modern",
          columns: 3,
          order: 2,
          priority: 95,
          animation: "stagger",
          relationships: {
            dependsOn: ["hero"],
            intentPriority: ["beginner"]
          }
        },
        {
          id: "calculator",
          component: "Calculator",
          dataSource: "calculatorDefaults.compound",
          workflow: "getCalculator",
          style: "modern",
          order: 3,
          priority: 90,
          animation: "slide-up",
          relationships: {
            dependsOn: ["benefits"],
            intentPriority: ["beginner", "advanced"]
          }
        },
        {
          id: "articles",
          component: "ArticleList",
          dataSource: "featuredArticles",
          workflow: "getArticles",
          style: "modern",
          columns: 2,
          order: 4,
          priority: 88,
          animation: "fade-in",
          relationships: {
            dependsOn: ["calculator"],
            intentPriority: ["advanced"]
          }
        },
        {
          id: "cta",
          component: "CTA",
          dataSource: "viewContent.cta",
          style: "modern",
          order: 5,
          priority: 85,
          animation: "fade-in",
          relationships: {
            dependsOn: ["articles"],
            intentPriority: ["beginner", "advanced"]
          }
        }
      ],
      intentVariants: [
        {
          id: "beginner_variant",
          intent: "beginner_investing",
          sectionOrder: ["hero", "benefits", "calculator", "articles", "cta"]
        },
        {
          id: "advanced_variant",
          intent: "advanced_investing",
          sectionOrder: ["hero", "articles", "calculator", "benefits", "cta"]
        }
      ]
    },
    article_detail: {
      id: "article_detail",
      title: "Article Detail View",
      layout: "marketing",
      layoutTemplate: "editorial",
      sections: [
        {
          id: "hero",
          component: "Hero",
          dataSource: "article.hero",
          style: "modern",
          order: 1,
          priority: 100,
          animation: "fade-in",
          relationships: {
            dependsOn: [],
            intentPriority: ["article"]
          }
        },
        {
          id: "article_body",
          component: "ArticleList",
          dataSource: "article.bySlug",
          workflow: "getArticles",
          style: "editorial",
          order: 2,
          priority: 95,
          animation: "fade-in",
          relationships: {
            dependsOn: ["hero"],
            intentPriority: ["article"]
          }
        },
        {
          id: "related_articles",
          component: "ArticleList",
          dataSource: "article.related",
          workflow: "getArticles",
          style: "modern",
          order: 3,
          priority: 90,
          animation: "stagger",
          relationships: {
            dependsOn: ["article_body"],
            intentPriority: ["article"]
          }
        },
        {
          id: "cta",
          component: "CTA",
          dataSource: "article.cta",
          style: "modern",
          order: 4,
          priority: 85,
          animation: "fade-in",
          relationships: {
            dependsOn: ["related_articles"],
            intentPriority: ["article"]
          }
        }
      ],
      intentVariants: [
        {
          id: "article_default",
          intent: "article",
          sectionOrder: ["hero", "article_body", "related_articles", "cta"]
        }
      ]
    },
    support_center: {
      id: "support_center",
      title: "Support Center View",
      layout: "workspace",
      layoutTemplate: "support",
      sections: [
        {
          id: "hero",
          component: "Hero",
          dataSource: "support.hero",
          style: "modern",
          order: 1,
          priority: 100,
          animation: "fade-in",
          relationships: {
            dependsOn: [],
            intentPriority: ["support"]
          }
        },
        {
          id: "support_chat",
          component: "SupportChat",
          dataSource: "support.search",
          workflow: "getSupportAnswers",
          style: "workspace",
          order: 2,
          priority: 95,
          animation: "fade-in",
          relationships: {
            dependsOn: ["hero"],
            intentPriority: ["support"]
          }
        },
        {
          id: "faq_results",
          component: "FAQ",
          dataSource: "support.faqs",
          style: "modern",
          order: 3,
          priority: 90,
          animation: "stagger",
          relationships: {
            dependsOn: ["support_chat"],
            intentPriority: ["support"]
          }
        },
        {
          id: "article_results",
          component: "ArticleList",
          dataSource: "support.articles",
          style: "modern",
          order: 4,
          priority: 88,
          animation: "stagger",
          relationships: {
            dependsOn: ["faq_results"],
            intentPriority: ["support"]
          }
        },
        {
          id: "contact_form",
          component: "ContactForm",
          dataSource: "support.contact",
          style: "workspace",
          order: 5,
          priority: 85,
          animation: "slide-up",
          relationships: {
            dependsOn: ["support_chat"],
            intentPriority: ["support"]
          }
        },
        {
          id: "cta",
          component: "CTA",
          dataSource: "support.cta",
          style: "modern",
          order: 6,
          priority: 82,
          animation: "fade-in",
          relationships: {
            dependsOn: ["support_chat"],
            intentPriority: ["support"]
          }
        }
      ],
      intentVariants: [
        {
          id: "support_default",
          intent: "support",
          sectionOrder: ["hero", "support_chat", "faq_results", "article_results", "cta"]
        },
        {
          id: "support_miss",
          intent: "support miss",
          sectionOrder: ["hero", "support_chat", "contact_form", "cta"]
        }
      ]
    }
  }
};

const state: ConfigState = structuredClone(defaultState);

export function getSiteSettings(): SiteSettings {
  return structuredClone(state.site);
}

export function updateSiteSettings(next: SiteSettings): SiteSettings {
  const parsed = siteSettingsSchema.parse(next);
  state.site = parsed;
  return getSiteSettings();
}

export function listViews(): ViewConfig[] {
  return Object.values(state.views)
    .map((view) => structuredClone(view))
    .sort((left, right) => left.id.localeCompare(right.id));
}

export function getView(viewId: string): ViewConfig | null {
  const view = state.views[viewId];
  return view ? structuredClone(view) : null;
}

export function upsertView(view: ViewConfig): ViewConfig {
  const parsed = viewConfigSchema.parse(view);
  state.views[parsed.id] = parsed;
  return structuredClone(parsed);
}
