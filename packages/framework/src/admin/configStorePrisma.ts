import { PrismaClient } from "@prisma/client";
import {
  getSiteSettings as getMemorySiteSettings,
  getView as getMemoryView,
  listViews as listMemoryViews,
  updateSiteSettings as updateMemorySiteSettings,
  upsertView as upsertMemoryView
} from "@finpilot/framework/admin/configStore";
import {
  siteSettingsSchema,
  type SiteSettings,
  type ViewConfig,
  type ViewSection,
  viewConfigSchema
} from "@finpilot/framework/admin/configTypes";

declare global {
  // eslint-disable-next-line no-var
  var __finpilotPrismaClient: PrismaClient | undefined;
}

const prisma =
  globalThis.__finpilotPrismaClient ??
  new PrismaClient({
    log: ["error"]
  });

if (process.env.NODE_ENV !== "production") {
  globalThis.__finpilotPrismaClient = prisma;
}

let seedPromise: Promise<void> | null = null;

function asStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.filter((item): item is string => typeof item === "string");
}

function mapViewSectionFromDb(section: {
  id: string;
  component: string;
  dataSource: string;
  style: string;
  workflow: string | null;
  columns: number | null;
  animation: string | null;
  ord: number;
  priority: number;
  dependsOn: unknown;
  intentPriority: unknown;
}): ViewSection {
  return {
    id: section.id,
    component: section.component as ViewSection["component"],
    dataSource: section.dataSource,
    style: section.style,
    workflow: (section.workflow ?? undefined) as ViewSection["workflow"],
    columns: section.columns ?? undefined,
    animation: (section.animation ?? undefined) as ViewSection["animation"],
    order: section.ord,
    priority: section.priority,
    relationships: {
      dependsOn: asStringArray(section.dependsOn),
      intentPriority: asStringArray(section.intentPriority)
    }
  };
}

function mapSiteFromDb(site: {
  siteId: string;
  siteName: string;
  activeLayout: string;
  websiteZone: string;
  authZone: string;
  platformZone: string;
  layouts: Array<{
    id: string;
    label: string;
    maxWidth: string;
    headerStyle: string;
    contentWidth: string;
    sectionGap: string;
    animationStyle: string;
  }>;
}): SiteSettings {
  return siteSettingsSchema.parse({
    siteId: site.siteId,
    siteName: site.siteName,
    activeLayout: site.activeLayout,
    zoneLayouts: {
      website: site.websiteZone,
      auth: site.authZone,
      platform: site.platformZone
    },
    layouts: site.layouts.map((layout) => ({
      id: layout.id,
      label: layout.label,
      maxWidth: layout.maxWidth,
      headerStyle: layout.headerStyle,
      contentWidth: layout.contentWidth,
      sectionGap: layout.sectionGap,
      animationStyle: layout.animationStyle
    }))
  });
}

function mapViewFromDb(view: {
  id: string;
  title: string;
  layout: string;
  layoutTemplate: string;
  sections: Array<{
    id: string;
    component: string;
    dataSource: string;
    style: string;
    workflow: string | null;
    columns: number | null;
    animation: string | null;
    ord: number;
    priority: number;
    dependsOn: unknown;
    intentPriority: unknown;
  }>;
  intentVariants: Array<{
    id: string;
    intent: string;
    sectionOrder: unknown;
  }>;
}): ViewConfig {
  return viewConfigSchema.parse({
    id: view.id,
    title: view.title,
    layout: view.layout,
    layoutTemplate: view.layoutTemplate,
    sections: view.sections
      .map(mapViewSectionFromDb)
      .sort((left, right) => left.order - right.order),
    intentVariants: view.intentVariants.map((variant) => ({
      id: variant.id,
      intent: variant.intent,
      sectionOrder: asStringArray(variant.sectionOrder)
    }))
  });
}

async function ensureSeeded(): Promise<void> {
  if (seedPromise) {
    return seedPromise;
  }

  seedPromise = (async () => {
    const viewCount = await prisma.view.count();

    if (viewCount > 0) {
      return;
    }

    const defaultSite = getMemorySiteSettings();
    const defaultViews = listMemoryViews();

    await prisma.$transaction(async (tx) => {
      await tx.siteSettings.upsert({
        where: { siteId: defaultSite.siteId },
        update: {
          siteName: defaultSite.siteName,
          activeLayout: defaultSite.activeLayout,
          websiteZone: defaultSite.zoneLayouts.website,
          authZone: defaultSite.zoneLayouts.auth,
          platformZone: defaultSite.zoneLayouts.platform
        },
        create: {
          siteId: defaultSite.siteId,
          siteName: defaultSite.siteName,
          activeLayout: defaultSite.activeLayout,
          websiteZone: defaultSite.zoneLayouts.website,
          authZone: defaultSite.zoneLayouts.auth,
          platformZone: defaultSite.zoneLayouts.platform
        }
      });

      await tx.siteLayout.deleteMany({
        where: {
          siteId: defaultSite.siteId
        }
      });

      if (defaultSite.layouts.length > 0) {
        await tx.siteLayout.createMany({
          data: defaultSite.layouts.map((layout) => ({
            id: layout.id,
            label: layout.label,
            maxWidth: layout.maxWidth,
            headerStyle: layout.headerStyle,
            contentWidth: layout.contentWidth,
            sectionGap: layout.sectionGap,
            animationStyle: layout.animationStyle,
            siteId: defaultSite.siteId
          }))
        });
      }

      for (const view of defaultViews) {
        await tx.view.upsert({
          where: { id: view.id },
          update: {
            title: view.title,
            layout: view.layout,
            layoutTemplate: view.layoutTemplate
          },
          create: {
            id: view.id,
            title: view.title,
            layout: view.layout,
            layoutTemplate: view.layoutTemplate
          }
        });

        await tx.viewComponent.deleteMany({ where: { viewId: view.id } });
        await tx.intentVariant.deleteMany({ where: { viewId: view.id } });

        if (view.sections.length > 0) {
          await tx.viewComponent.createMany({
            data: view.sections.map((section) => ({
              id: section.id,
              viewId: view.id,
              component: section.component,
              dataSource: section.dataSource,
              style: section.style,
              workflow: section.workflow,
              columns: section.columns,
              animation: section.animation,
              ord: section.order,
              priority: section.priority,
              dependsOn: section.relationships.dependsOn,
              intentPriority: section.relationships.intentPriority
            }))
          });
        }

        if (view.intentVariants.length > 0) {
          await tx.intentVariant.createMany({
            data: view.intentVariants.map((variant) => ({
              id: variant.id,
              viewId: view.id,
              intent: variant.intent,
              sectionOrder: variant.sectionOrder
            }))
          });
        }
      }
    });
  })();

  try {
    await seedPromise;
  } finally {
    seedPromise = null;
  }
}

export async function getSiteSettings(): Promise<SiteSettings> {
  try {
    await ensureSeeded();
    const site = await prisma.siteSettings.findFirst({
      include: {
        layouts: true
      }
    });

    if (!site) {
      return getMemorySiteSettings();
    }

    return mapSiteFromDb(site);
  } catch {
    return getMemorySiteSettings();
  }
}

export async function updateSiteSettings(next: SiteSettings): Promise<SiteSettings> {
  const parsed = siteSettingsSchema.parse(next);
  updateMemorySiteSettings(parsed);

  try {
    await ensureSeeded();
    await prisma.$transaction(async (tx) => {
      await tx.siteSettings.upsert({
        where: { siteId: parsed.siteId },
        update: {
          siteName: parsed.siteName,
          activeLayout: parsed.activeLayout,
          websiteZone: parsed.zoneLayouts.website,
          authZone: parsed.zoneLayouts.auth,
          platformZone: parsed.zoneLayouts.platform
        },
        create: {
          siteId: parsed.siteId,
          siteName: parsed.siteName,
          activeLayout: parsed.activeLayout,
          websiteZone: parsed.zoneLayouts.website,
          authZone: parsed.zoneLayouts.auth,
          platformZone: parsed.zoneLayouts.platform
        }
      });

      await tx.siteLayout.deleteMany({
        where: {
          siteId: parsed.siteId
        }
      });

      if (parsed.layouts.length > 0) {
        await tx.siteLayout.createMany({
          data: parsed.layouts.map((layout) => ({
            id: layout.id,
            label: layout.label,
            maxWidth: layout.maxWidth,
            headerStyle: layout.headerStyle,
            contentWidth: layout.contentWidth,
            sectionGap: layout.sectionGap,
            animationStyle: layout.animationStyle,
            siteId: parsed.siteId
          }))
        });
      }
    });
  } catch {
    return parsed;
  }

  return parsed;
}

export async function listViews(): Promise<ViewConfig[]> {
  try {
    await ensureSeeded();
    const views = await prisma.view.findMany({
      include: {
        sections: true,
        intentVariants: true
      },
      orderBy: {
        id: "asc"
      }
    });

    return views.map(mapViewFromDb);
  } catch {
    return listMemoryViews();
  }
}

export async function listPublishedViewIds(): Promise<string[]> {
  try {
    await ensureSeeded();
    const rows = await prisma.viewPublication.findMany({
      where: {
        isPublished: true
      },
      select: {
        viewId: true
      }
    });

    return rows.map((row) => row.viewId);
  } catch {
    return [];
  }
}

export async function setViewPublished(viewId: string, isPublished: boolean): Promise<boolean> {
  try {
    await ensureSeeded();
    const view = await prisma.view.findUnique({ where: { id: viewId } });

    if (!view) {
      return false;
    }

    await prisma.viewPublication.upsert({
      where: { viewId },
      update: {
        isPublished,
        publishedAt: isPublished ? new Date() : null
      },
      create: {
        viewId,
        isPublished,
        publishedAt: isPublished ? new Date() : null
      }
    });

    return true;
  } catch {
    return false;
  }
}

export async function getRuntimeView(viewId: string): Promise<ViewConfig | null> {
  try {
    await ensureSeeded();
    const publication = await prisma.viewPublication.findUnique({ where: { viewId } });

    if (!publication?.isPublished) {
      return null;
    }

    const view = await prisma.view.findUnique({
      where: { id: viewId },
      include: {
        sections: true,
        intentVariants: true
      }
    });

    if (!view) {
      return null;
    }

    return mapViewFromDb(view);
  } catch {
    return getMemoryView(viewId);
  }
}

export async function listRuntimeViews(): Promise<ViewConfig[]> {
  try {
    await ensureSeeded();
    const views = await prisma.view.findMany({
      where: {
        publication: {
          isPublished: true
        }
      },
      include: {
        sections: true,
        intentVariants: true
      },
      orderBy: {
        id: "asc"
      }
    });

    if (views.length === 0) {
      return listMemoryViews();
    }

    return views.map(mapViewFromDb);
  } catch {
    return listMemoryViews();
  }
}

export async function getView(viewId: string): Promise<ViewConfig | null> {
  try {
    await ensureSeeded();
    const view = await prisma.view.findUnique({
      where: { id: viewId },
      include: {
        sections: true,
        intentVariants: true
      }
    });

    if (!view) {
      return null;
    }

    return mapViewFromDb(view);
  } catch {
    return getMemoryView(viewId);
  }
}

export async function upsertView(view: ViewConfig): Promise<ViewConfig> {
  const parsed = viewConfigSchema.parse(view);
  upsertMemoryView(parsed);

  try {
    await ensureSeeded();
    await prisma.$transaction(async (tx) => {
      await tx.view.upsert({
        where: { id: parsed.id },
        update: {
          title: parsed.title,
          layout: parsed.layout,
          layoutTemplate: parsed.layoutTemplate
        },
        create: {
          id: parsed.id,
          title: parsed.title,
          layout: parsed.layout,
          layoutTemplate: parsed.layoutTemplate
        }
      });

      await tx.viewComponent.deleteMany({ where: { viewId: parsed.id } });
      await tx.intentVariant.deleteMany({ where: { viewId: parsed.id } });

      if (parsed.sections.length > 0) {
        await tx.viewComponent.createMany({
          data: parsed.sections.map((section) => ({
            id: section.id,
            viewId: parsed.id,
            component: section.component,
            dataSource: section.dataSource,
            style: section.style,
            workflow: section.workflow,
            columns: section.columns,
            animation: section.animation,
            ord: section.order,
            priority: section.priority,
            dependsOn: section.relationships.dependsOn,
            intentPriority: section.relationships.intentPriority
          }))
        });
      }

      if (parsed.intentVariants.length > 0) {
        await tx.intentVariant.createMany({
          data: parsed.intentVariants.map((variant) => ({
            id: variant.id,
            viewId: parsed.id,
            intent: variant.intent,
            sectionOrder: variant.sectionOrder
          }))
        });
      }
    });
  } catch {
    return parsed;
  }

  const persisted = await getView(parsed.id);
  return persisted ?? parsed;
}
