import { z } from "zod";
import type { PageSections } from "@finpilot/framework/content/pageSections";

export const pageKeySchema = z.enum(["home", "investing", "saving", "retirement", "budgeting"]);

export const actionButtonSchema = z.object({
  label: z.string().min(1),
  intent: z.string().optional(),
  href: z.string().optional(),
  variant: z.enum(["primary", "secondary", "ghost"]).optional()
});

export const articleSchema = z.object({
  slug: z.string().min(1),
  title: z.string().min(1),
  category: z.string().min(1),
  difficulty: z.string().min(1),
  body: z.string().min(1)
});

export const articleResponseSchema = z.object({
  items: z.array(articleSchema)
});

export const pageSectionsSchema: z.ZodType<PageSections> = z.object({
  key: pageKeySchema,
  label: z.string().min(1),
  hero: z.object({
    title: z.string().min(1),
    subtitle: z.string().min(1),
    cta: z.string().optional(),
    actions: z.array(actionButtonSchema)
  }),
  features: z.array(
    z.object({
      title: z.string().min(1),
      description: z.string().min(1)
    })
  ),
  faqs: z.array(
    z.object({
      question: z.string().min(1),
      answer: z.string().min(1)
    })
  ),
  timeline: z.array(
    z.object({
      label: z.string().min(1),
      detail: z.string().min(1)
    })
  ),
  calculatorType: z.enum(["compoundInterest", "retirement", "savingsGoal"]),
  articleCategory: z.string().optional(),
  articleHeading: z.string().min(1),
  cta: z.object({
    title: z.string().min(1),
    description: z.string().min(1),
    buttonText: z.string().optional(),
    actions: z.array(actionButtonSchema)
  })
});

export const pageOrderResponseSchema = z.object({
  items: z.array(pageKeySchema)
});

export const homeAggregatesResponseSchema = z.object({
  features: z.array(
    z.object({
      title: z.string().min(1),
      description: z.string().min(1)
    })
  ),
  faqs: z.array(
    z.object({
      question: z.string().min(1),
      answer: z.string().min(1)
    })
  ),
  timeline: z.array(
    z.object({
      label: z.string().min(1),
      detail: z.string().min(1)
    })
  )
});

export const versionResponseSchema = z.object({
  version: z.string().min(1)
});

export type BackendContractReportItem = {
  endpoint: string;
  status: "ok" | "error";
  message?: string;
};
