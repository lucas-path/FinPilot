-- CreateTable
CREATE TABLE "SiteSettings" (
    "siteId" TEXT NOT NULL PRIMARY KEY,
    "siteName" TEXT NOT NULL,
    "activeLayout" TEXT NOT NULL,
    "websiteZone" TEXT NOT NULL,
    "authZone" TEXT NOT NULL,
    "platformZone" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "SiteLayout" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "label" TEXT NOT NULL,
    "maxWidth" TEXT NOT NULL,
    "headerStyle" TEXT NOT NULL,
    "contentWidth" TEXT NOT NULL,
    "sectionGap" TEXT NOT NULL,
    "animationStyle" TEXT NOT NULL,
    "siteId" TEXT NOT NULL,
    CONSTRAINT "SiteLayout_siteId_fkey" FOREIGN KEY ("siteId") REFERENCES "SiteSettings" ("siteId") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "View" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "title" TEXT NOT NULL,
    "layout" TEXT NOT NULL,
    "layoutTemplate" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "ViewComponent" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "viewId" TEXT NOT NULL,
    "component" TEXT NOT NULL,
    "dataSource" TEXT NOT NULL,
    "style" TEXT NOT NULL,
    "workflow" TEXT,
    "columns" INTEGER,
    "animation" TEXT,
    "ord" INTEGER NOT NULL,
    "priority" INTEGER NOT NULL,
    "dependsOn" JSONB NOT NULL,
    "intentPriority" JSONB NOT NULL,
    CONSTRAINT "ViewComponent_viewId_fkey" FOREIGN KEY ("viewId") REFERENCES "View" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "IntentVariant" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "viewId" TEXT NOT NULL,
    "intent" TEXT NOT NULL,
    "sectionOrder" JSONB NOT NULL,
    CONSTRAINT "IntentVariant_viewId_fkey" FOREIGN KEY ("viewId") REFERENCES "View" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ComponentDefinition" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "type" TEXT NOT NULL,
    "props" JSONB NOT NULL
);

-- CreateTable
CREATE TABLE "ComponentVariant" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "componentId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "tokens" JSONB NOT NULL,
    CONSTRAINT "ComponentVariant_componentId_fkey" FOREIGN KEY ("componentId") REFERENCES "ComponentDefinition" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Workflow" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "enabled" BOOLEAN NOT NULL DEFAULT true
);

-- CreateTable
CREATE TABLE "Layout" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "structure" JSONB NOT NULL,
    "animationStyle" TEXT
);

-- CreateTable
CREATE TABLE "Theme" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "colors" JSONB NOT NULL,
    "typography" JSONB NOT NULL,
    "radius" JSONB NOT NULL,
    "shadows" JSONB NOT NULL,
    "motion" JSONB NOT NULL
);

-- CreateTable
CREATE TABLE "IntentRule" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "phrase" TEXT NOT NULL,
    "normalizedTo" TEXT NOT NULL,
    "viewId" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "ContentEntry" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "kind" TEXT NOT NULL,
    "slug" TEXT,
    "payload" JSONB NOT NULL,
    "version" TEXT
);

-- CreateIndex
CREATE INDEX "ViewComponent_viewId_ord_idx" ON "ViewComponent"("viewId", "ord");

-- CreateIndex
CREATE INDEX "IntentVariant_viewId_idx" ON "IntentVariant"("viewId");

-- CreateIndex
CREATE INDEX "ComponentVariant_componentId_idx" ON "ComponentVariant"("componentId");
