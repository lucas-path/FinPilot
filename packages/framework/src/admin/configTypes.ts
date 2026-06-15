import { z } from "zod";
import { componentTypes, workflowTypes } from "@finpilot/framework/types/schema";

export const layoutIdSchema = z.enum(["marketing", "dashboard", "docs", "workspace", "auth"]);

export const siteLayoutSchema = z.object({
  id: layoutIdSchema,
  label: z.string().min(1),
  maxWidth: z.string().min(1),
  headerStyle: z.enum(["sticky", "static"]),
  contentWidth: z.string().min(1),
  sectionGap: z.enum(["compact", "medium", "large"]),
  animationStyle: z.enum(["none", "fade-up", "stagger"])
});

export const siteSettingsSchema = z.object({
  siteId: z.string().min(1),
  siteName: z.string().min(1),
  activeLayout: layoutIdSchema,
  zoneLayouts: z.object({
    website: layoutIdSchema,
    auth: layoutIdSchema,
    platform: layoutIdSchema
  }),
  layouts: z.array(siteLayoutSchema)
});

export const viewSectionSchema = z.object({
  id: z.string().min(1),
  component: z.enum(componentTypes),
  dataSource: z.string().min(1),
  style: z.string().min(1),
  workflow: z.enum(workflowTypes).optional(),
  columns: z.number().int().min(1).max(6).optional(),
  animation: z.enum(["none", "fade-in", "slide-up", "stagger"]).optional(),
  order: z.number().int().min(1),
  priority: z.number().int().min(1),
  relationships: z.object({
    dependsOn: z.array(z.string()).default([]),
    intentPriority: z.array(z.string()).default([])
  })
});

export const intentVariantSchema = z.object({
  id: z.string().min(1),
  intent: z.string().min(1),
  sectionOrder: z.array(z.string())
});

export const viewLayoutTemplateSchema = z.enum(["balanced", "magazine", "editorial", "support", "stack"]);

export const viewConfigSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  layout: layoutIdSchema,
  layoutTemplate: viewLayoutTemplateSchema.default("balanced"),
  sections: z.array(viewSectionSchema),
  intentVariants: z.array(intentVariantSchema).default([])
});

export type SiteSettings = z.infer<typeof siteSettingsSchema>;
export type ViewSection = z.infer<typeof viewSectionSchema>;
export type IntentVariant = z.infer<typeof intentVariantSchema>;
export type ViewConfig = z.infer<typeof viewConfigSchema>;
