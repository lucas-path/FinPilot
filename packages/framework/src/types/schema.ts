export const componentTypes = [
  "Hero",
  "FeatureGrid",
  "ArticleList",
  "FAQ",
  "Calculator",
  "CTA",
  "Timeline",
  "SupportChat",
  "ContactForm"
] as const;

export type ComponentType = (typeof componentTypes)[number];

export const workflowTypes = ["getArticles", "getFaqs", "getCalculator", "getSupportAnswers"] as const;

export type WorkflowType = (typeof workflowTypes)[number];

export type SchemaComponent = {
  id: string;
  loadOrder: number;
  type: ComponentType;
  props: Record<string, unknown>;
  workflow?: WorkflowType;
};

export type FragmentComponent = {
  type: ComponentType;
  props: Record<string, unknown>;
  workflow?: WorkflowType;
};

export type SchemaSource = "page-cache" | "fragment-cache" | "planner";

export type LayoutTemplate = "balanced" | "magazine" | "editorial" | "support" | "stack";

export type PageSchema = {
  pageType: string;
  intent: string;
  layoutTemplate: LayoutTemplate;
  components: SchemaComponent[];
  generatedAt: string;
};
