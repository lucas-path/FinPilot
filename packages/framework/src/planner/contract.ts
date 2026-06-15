import { z } from "zod";
import type { SchemaComponent } from "@finpilot/framework/types/schema";

const styleVariantSchema = z.enum(["default", "minimal", "emphasis"]);

const actionButtonSchema = z
  .object({
    label: z.string().min(1),
    intent: z.string().optional(),
    href: z.string().optional(),
    variant: z.enum(["primary", "secondary", "ghost"]).optional()
  })
  .strict();

const heroPropsSchema = z
  .object({
    title: z.string().min(1),
    subtitle: z.string().optional(),
    cta: z.string().optional(),
    actions: z.array(actionButtonSchema).min(1).optional(),
    variant: styleVariantSchema.optional()
  })
  .strict();

const featureGridPropsSchema = z
  .object({
    heading: z.string().optional(),
    variant: styleVariantSchema.optional(),
    items: z
      .array(
        z
          .object({
            title: z.string().min(1),
            description: z.string().min(1)
          })
          .strict()
      )
      .min(1)
  })
  .strict();

const articleListPropsSchema = z
  .object({
    category: z.string().optional(),
    heading: z.string().optional(),
    slug: z.string().optional(),
    mode: z.enum(["list", "detail"]).optional(),
    variant: styleVariantSchema.optional(),
    limit: z.number().int().positive().optional(),
    items: z
      .array(
        z
          .object({
            slug: z.string().optional(),
            href: z.string().optional(),
            title: z.string().min(1),
            summary: z.string().min(1),
            difficulty: z.string().min(1),
            body: z.string().optional()
          })
          .strict()
      )
      .optional()
  })
  .strict();

const faqPropsSchema = z
  .object({
    category: z.string().optional(),
    variant: styleVariantSchema.optional(),
    items: z
      .array(
        z
          .object({
            question: z.string().min(1),
            answer: z.string().min(1)
          })
          .strict()
      )
      .optional()
  })
  .strict();

const calculatorPropsSchema = z
  .object({
    calculatorType: z.enum(["compoundInterest", "retirement", "savingsGoal"])
  })
  .strict();

const ctaPropsSchema = z
  .object({
    title: z.string().min(1),
    description: z.string().min(1),
    buttonText: z.string().min(1).optional(),
    actions: z.array(actionButtonSchema).min(1).optional(),
    variant: styleVariantSchema.optional()
  })
  .strict()
  .refine((props) => Boolean(props.buttonText) || Boolean(props.actions?.length), {
    message: "CTA requires buttonText or actions"
  });

const timelinePropsSchema = z
  .object({
    milestones: z
      .array(
        z
          .object({
            label: z.string().min(1),
            detail: z.string().min(1)
          })
          .strict()
      )
      .min(1)
  })
  .strict();

const supportChatPropsSchema = z
  .object({
    query: z.string().optional(),
    variant: styleVariantSchema.optional(),
    hasMatches: z.boolean().optional(),
    faqMatches: z
      .array(
        z
          .object({
            category: z.string().min(1),
            question: z.string().min(1),
            answer: z.string().min(1)
          })
          .strict()
      )
      .optional(),
    articleMatches: z
      .array(
        z
          .object({
            slug: z.string().min(1),
            title: z.string().min(1),
            category: z.string().min(1),
            summary: z.string().min(1),
            difficulty: z.string().min(1)
          })
          .strict()
      )
      .optional()
  })
  .strict();

const contactFormPropsSchema = z
  .object({
    title: z.string().min(1).optional(),
    description: z.string().min(1).optional(),
    prefillTopic: z.string().optional()
  })
  .strict();

const plannerComponentSchema = z.discriminatedUnion("type", [
  z
    .object({
      type: z.literal("Hero"),
      props: heroPropsSchema,
      workflow: z.undefined().optional()
    })
    .strict(),
  z
    .object({
      type: z.literal("FeatureGrid"),
      props: featureGridPropsSchema,
      workflow: z.undefined().optional()
    })
    .strict(),
  z
    .object({
      type: z.literal("ArticleList"),
      props: articleListPropsSchema,
      workflow: z.literal("getArticles").optional()
    })
    .strict(),
  z
    .object({
      type: z.literal("FAQ"),
      props: faqPropsSchema,
      workflow: z.literal("getFaqs").optional()
    })
    .strict(),
  z
    .object({
      type: z.literal("Calculator"),
      props: calculatorPropsSchema,
      workflow: z.literal("getCalculator").optional()
    })
    .strict(),
  z
    .object({
      type: z.literal("CTA"),
      props: ctaPropsSchema,
      workflow: z.undefined().optional()
    })
    .strict(),
  z
    .object({
      type: z.literal("Timeline"),
      props: timelinePropsSchema,
      workflow: z.undefined().optional()
    })
    .strict(),
  z
    .object({
      type: z.literal("SupportChat"),
      props: supportChatPropsSchema,
      workflow: z.literal("getSupportAnswers").optional()
    })
    .strict(),
  z
    .object({
      type: z.literal("ContactForm"),
      props: contactFormPropsSchema,
      workflow: z.undefined().optional()
    })
    .strict()
]);

export const plannerDraftSchema = z
  .object({
    pageType: z.string().min(1),
    components: z.array(plannerComponentSchema).min(1).max(16)
  })
  .strict();

export type PlannerDraft = z.infer<typeof plannerDraftSchema>;

export function getPlannerContractText(): string {
  return [
    "Component contract:",
    "- Hero props: {title, subtitle?, cta?, actions[{label,intent?,href?,variant?}]?, variant?}; workflow forbidden.",
    "- FeatureGrid props: {heading?, items[{title,description}], variant?}; workflow forbidden.",
    "- ArticleList props: {category?, heading?, slug?, mode?, limit?, variant?}; workflow must be getArticles when present.",
    "- FAQ props: {category?, variant?}; workflow must be getFaqs when present.",
    "- Calculator props: {calculatorType}; workflow must be getCalculator when present.",
    "- CTA props: {title, description, buttonText?, actions[{label,intent?,href?,variant?}]?, variant?}; workflow forbidden.",
    "- Timeline props: {milestones[{label,detail}]}; workflow forbidden.",
    "- SupportChat props: {query?, variant?, hasMatches?, faqMatches?, articleMatches?}; workflow must be getSupportAnswers when present.",
    "- ContactForm props: {title?, description?, prefillTopic?}; workflow forbidden."
  ].join("\n");
}

export function isComponentContractValid(component: SchemaComponent): boolean {
  return plannerComponentSchema.safeParse({
    type: component.type,
    props: component.props,
    workflow: component.workflow
  }).success;
}
