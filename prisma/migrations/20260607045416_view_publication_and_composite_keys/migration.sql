/*
  Warnings:

  - The primary key for the `IntentVariant` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - The primary key for the `ViewComponent` table will be changed. If it partially fails, the table could be left without primary key constraint.

*/
-- CreateTable
CREATE TABLE "ViewPublication" (
    "viewId" TEXT NOT NULL PRIMARY KEY,
    "isPublished" BOOLEAN NOT NULL DEFAULT false,
    "publishedAt" DATETIME,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "ViewPublication_viewId_fkey" FOREIGN KEY ("viewId") REFERENCES "View" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_IntentVariant" (
    "id" TEXT NOT NULL,
    "viewId" TEXT NOT NULL,
    "intent" TEXT NOT NULL,
    "sectionOrder" JSONB NOT NULL,

    PRIMARY KEY ("viewId", "id"),
    CONSTRAINT "IntentVariant_viewId_fkey" FOREIGN KEY ("viewId") REFERENCES "View" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_IntentVariant" ("id", "intent", "sectionOrder", "viewId") SELECT "id", "intent", "sectionOrder", "viewId" FROM "IntentVariant";
DROP TABLE "IntentVariant";
ALTER TABLE "new_IntentVariant" RENAME TO "IntentVariant";
CREATE INDEX "IntentVariant_viewId_idx" ON "IntentVariant"("viewId");
CREATE TABLE "new_ViewComponent" (
    "id" TEXT NOT NULL,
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

    PRIMARY KEY ("viewId", "id"),
    CONSTRAINT "ViewComponent_viewId_fkey" FOREIGN KEY ("viewId") REFERENCES "View" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_ViewComponent" ("animation", "columns", "component", "dataSource", "dependsOn", "id", "intentPriority", "ord", "priority", "style", "viewId", "workflow") SELECT "animation", "columns", "component", "dataSource", "dependsOn", "id", "intentPriority", "ord", "priority", "style", "viewId", "workflow" FROM "ViewComponent";
DROP TABLE "ViewComponent";
ALTER TABLE "new_ViewComponent" RENAME TO "ViewComponent";
CREATE INDEX "ViewComponent_viewId_ord_idx" ON "ViewComponent"("viewId", "ord");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
