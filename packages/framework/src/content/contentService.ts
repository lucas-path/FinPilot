import { promises as fs } from "node:fs";
import path from "node:path";
import matter from "gray-matter";

export type ContentArticle = {
  slug: string;
  title: string;
  category: string;
  difficulty: string;
  body: string;
};

const contentDirectory = path.join(process.cwd(), "content");

export function getContentVersion(): string {
  return process.env.CONTENT_VERSION?.trim() || "v1";
}

export async function getAllArticles(): Promise<ContentArticle[]> {
  const files = await fs.readdir(contentDirectory);
  const markdownFiles = files.filter((file) => file.endsWith(".md"));

  const articles = await Promise.all(
    markdownFiles.map(async (fileName) => {
      const filePath = path.join(contentDirectory, fileName);
      const raw = await fs.readFile(filePath, "utf8");
      const parsed = matter(raw);

      return {
        slug: fileName.replace(/\.md$/, ""),
        title: String(parsed.data.title ?? "Untitled"),
        category: String(parsed.data.category ?? "general"),
        difficulty: String(parsed.data.difficulty ?? "beginner"),
        body: parsed.content.trim()
      };
    })
  );

  return articles;
}

export async function getArticlesByCategory(category?: string): Promise<ContentArticle[]> {
  const all = await getAllArticles();

  if (!category) {
    return all;
  }

  return all.filter((article) => article.category === category);
}

export async function getArticleBySlug(slug: string): Promise<ContentArticle | null> {
  const all = await getAllArticles();
  const normalized = slug.trim().toLowerCase();
  return all.find((article) => article.slug.toLowerCase() === normalized) ?? null;
}
