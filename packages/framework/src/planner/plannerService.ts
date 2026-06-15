import { generateObject } from "ai";
import { groq } from "@ai-sdk/groq";
import {
	createProviderContext,
	type DataProviders,
	type ProviderContext
} from "@finpilot/framework/backend/providers";
import { plannerDraftSchema, type PlannerDraft } from "@finpilot/framework/planner/contract";
import { getFragmentCacheKey } from "@finpilot/framework/cache/cacheKeys";
import { getCachedFragment, setCachedFragment } from "@finpilot/framework/cache/schemaCache";
import { getPlannerSystemPrompt, getPlannerUserPrompt } from "@finpilot/framework/planner/prompt";
import { createWorkflows } from "@finpilot/framework/workflows";
import { resolveRuntimeViewDraft } from "@finpilot/framework/admin/viewRuntimeResolver";
import type { PageKey } from "@finpilot/framework/content/pageSections";
import type {
	ComponentType,
	LayoutTemplate,
	PageSchema,
	SchemaComponent,
	SchemaSource,
	WorkflowType
} from "@finpilot/framework/types/schema";

export type PlanSchemaResult = {
	schema: PageSchema;
	source: Exclude<SchemaSource, "page-cache">;
	fragmentHits: number;
	fragmentMisses: number;
};

function getDefaultCategoryByPageKey(pageKey: PageKey): string {
	if (pageKey === "home") {
		return "all";
	}

	return pageKey;
}

function buildHomeAggregateComponents(providers: DataProviders): PlannerDraft["components"] {
	const orderedPages = providers.sections.getPageOrder();

	const topicComponents = orderedPages.flatMap((pageKey) => {
		const section = providers.sections.getPageSections(pageKey);

		return [
			{
				type: "FeatureGrid" as const,
				props: {
					heading: `${section.label} Highlights`,
					items: section.features
				}
			},
			{
				type: "ArticleList" as const,
				workflow: "getArticles" as const,
				props: {
					category: section.articleCategory ?? pageKey,
					heading: section.articleHeading,
					limit: 2
				}
			}
		];
	});

	return [
		{
			type: "Hero",
			props: providers.sections.getPageSections("home").hero
		},
		{
			type: "FeatureGrid",
			props: {
				heading: "All Topic Snapshot",
				items: providers.sections.getHomeAggregateFeatures()
			}
		},
		...topicComponents,
		{
			type: "FAQ",
			workflow: "getFaqs",
			props: {
				category: "home"
			}
		},
		{
			type: "Timeline",
			props: {
				milestones: providers.sections.getHomeAggregateTimeline()
			}
		},
		{
			type: "CTA",
			props: providers.sections.getPageSections("home").cta
		}
	];
}

function fallbackSchema(normalizedIntent: string, providers: DataProviders): PlannerDraft {
	const pageKey = providers.sections.resolvePageKeyFromIntent(normalizedIntent);
	const section = providers.sections.getPageSections(pageKey);

	if (pageKey === "home") {
		return {
			pageType: "home",
			components: buildHomeAggregateComponents(providers)
		};
	}

	return {
		pageType: pageKey,
		components: [
			{
				type: "Hero",
				props: section.hero
			},
			{
				type: "FeatureGrid",
				props: {
					heading: `${section.label} Playbook`,
					items: section.features
				}
			},
			{
				type: "ArticleList",
				workflow: "getArticles",
				props: {
					category: getDefaultCategoryByPageKey(pageKey),
					heading: section.articleHeading
				}
			},
			{
				type: "FAQ",
				workflow: "getFaqs",
				props: {
					category: pageKey
				}
			},
			{
				type: "Calculator",
				workflow: "getCalculator",
				props: {
					calculatorType: section.calculatorType
				}
			},
			{
				type: "Timeline",
				props: {
					milestones: section.timeline
				}
			},
			{
				type: "CTA",
				props: section.cta
			}
		]
	};
}

function getDefaultLayoutTemplate(normalizedIntent: string, pageType: string): LayoutTemplate {
	if (normalizedIntent.startsWith("support") || pageType.includes("support")) {
		return "support";
	}

	if (normalizedIntent.startsWith("article:") || pageType === "article") {
		return "editorial";
	}

	if (pageType === "home") {
		return "magazine";
	}

	return "balanced";
}

function applySectionCustomizations(
	draft: PlannerDraft,
	normalizedIntent: string,
	providers: DataProviders
): PlannerDraft {
	const pageKey = providers.sections.resolvePageKeyFromIntent(normalizedIntent);
	const section = providers.sections.getPageSections(pageKey);

	return {
		...draft,
		pageType: pageKey,
		components: draft.components.map((component) => {
			if (component.type === "Hero") {
				return {
					...component,
					props: {
						...section.hero,
						...component.props
					}
				};
			}

			if (component.type === "FeatureGrid") {
				return {
					...component,
					props: {
						...component.props,
						heading: `${section.label} Highlights`,
						items: section.features
					}
				};
			}

			if (component.type === "ArticleList") {
				return {
					...component,
					workflow: component.workflow ?? "getArticles",
					props: {
						...component.props,
						category: section.articleCategory ?? getDefaultCategoryByPageKey(pageKey),
						heading: section.articleHeading
					}
				};
			}

			if (component.type === "FAQ") {
				return {
					...component,
					workflow: component.workflow ?? "getFaqs",
					props: {
						...component.props,
						category: pageKey
					}
				};
			}

			if (component.type === "Calculator") {
				return {
					...component,
					workflow: component.workflow ?? "getCalculator",
					props: {
						...component.props,
						calculatorType: section.calculatorType
					}
				};
			}

			if (component.type === "Timeline") {
				return {
					...component,
					props: {
						...component.props,
						milestones: section.timeline
					}
				};
			}

			if (component.type === "CTA") {
				return {
					...component,
					props: {
						...component.props,
						...section.cta
					}
				};
			}

			return component;
		})
	};
}

function sanitizeAndAttachIds(
	draft: PlannerDraft,
	normalizedIntent: string,
	layoutTemplate: LayoutTemplate
): PageSchema {
	return {
		pageType: draft.pageType,
		intent: normalizedIntent,
		layoutTemplate,
		generatedAt: new Date().toISOString(),
		components: draft.components.map((component, index) => ({
			id: `${component.type.toLowerCase()}-${index + 1}`,
			loadOrder: index + 1,
			type: component.type as ComponentType,
			workflow: component.workflow as WorkflowType | undefined,
			props: component.props
		}))
	};
}

async function hydrateComponent(component: SchemaComponent, context: ProviderContext): Promise<SchemaComponent> {
	const workflows = createWorkflows(context);
	if (!component.workflow) {
		return component;
	}

	const workflow = workflows[component.workflow];

	if (!workflow) {
		return component;
	}

	const hydratedProps = await workflow(component.props);

	return {
		...component,
		props: {
			...component.props,
			...hydratedProps
		}
	};
}

async function assembleSchemaFromFragmentCache(
	schema: PageSchema,
	normalizedIntent: string,
	context: ProviderContext
): Promise<{ schema: PageSchema; fragmentHits: number; fragmentMisses: number }> {
	let fragmentHits = 0;
	let fragmentMisses = 0;
	const contentVersion = context.providers.version.getContentVersion();

	const components = await Promise.all(
		schema.components.map(async (component) => {
			const fragmentKey = getFragmentCacheKey({
				intent: normalizedIntent,
				componentType: component.type,
				workflow: component.workflow,
				props: component.props,
				contentVersion
			});

			const cachedFragment = await getCachedFragment(fragmentKey);

			if (cachedFragment) {
				fragmentHits += 1;

				return {
					...component,
					props: cachedFragment.props,
					workflow: cachedFragment.workflow ?? component.workflow
				};
			}

			fragmentMisses += 1;

			const hydratedComponent = await hydrateComponent(component, context);

			await setCachedFragment(fragmentKey, {
				type: hydratedComponent.type,
				workflow: hydratedComponent.workflow,
				props: hydratedComponent.props
			});

			return hydratedComponent;
		})
	);

	return {
		schema: {
			...schema,
			components
		},
		fragmentHits,
		fragmentMisses
	};
}

export async function planSchema(
	normalizedIntent: string,
	rawIntent: string,
	options?: { providers?: DataProviders; context?: ProviderContext }
): Promise<PlanSchemaResult> {
	const context = options?.context ?? createProviderContext(options?.providers);
	const providers = context.providers;
	const pageKey = providers.sections.resolvePageKeyFromIntent(normalizedIntent);

	if (pageKey === "home") {
		const homeSchema = sanitizeAndAttachIds(
			fallbackSchema(normalizedIntent, providers),
			normalizedIntent,
			getDefaultLayoutTemplate(normalizedIntent, "home")
		);
		const { schema, fragmentHits, fragmentMisses } = await assembleSchemaFromFragmentCache(
			homeSchema,
			normalizedIntent,
			context
		);

		return {
			schema,
			source: fragmentHits > 0 ? "fragment-cache" : "planner",
			fragmentHits,
			fragmentMisses
		};
	}

	const runtimeDraft = await resolveRuntimeViewDraft(normalizedIntent, rawIntent, providers);
	let draft = runtimeDraft?.draft ?? fallbackSchema(normalizedIntent, providers);
	let layoutTemplate = runtimeDraft?.layoutTemplate;

	if (!runtimeDraft && process.env.GROQ_API_KEY) {
		try {
			const planned = await generateObject({
				model: groq("llama-3.1-8b-instant"),
				schema: plannerDraftSchema,
				system: getPlannerSystemPrompt(),
				prompt: getPlannerUserPrompt(normalizedIntent, rawIntent)
			});

			draft = planned.object;
			layoutTemplate = getDefaultLayoutTemplate(normalizedIntent, draft.pageType);
		} catch {
			draft = fallbackSchema(normalizedIntent, providers);
			layoutTemplate = getDefaultLayoutTemplate(normalizedIntent, draft.pageType);
		}
	}

	if (!runtimeDraft) {
		draft = applySectionCustomizations(draft, normalizedIntent, providers);
	}

	if (!layoutTemplate) {
		layoutTemplate = getDefaultLayoutTemplate(normalizedIntent, draft.pageType);
	}

	const safeSchema = sanitizeAndAttachIds(draft, normalizedIntent, layoutTemplate);
	const { schema, fragmentHits, fragmentMisses } = await assembleSchemaFromFragmentCache(
		safeSchema,
		normalizedIntent,
		context
	);

	return {
		schema,
		source: fragmentHits > 0 ? "fragment-cache" : "planner",
		fragmentHits,
		fragmentMisses
	};
}
