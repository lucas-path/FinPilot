import { promises as fs } from "node:fs";
import path from "node:path";

const frameworkRoot = path.join(process.cwd(), "packages", "framework", "src");

const bannedPrefixes = [
  "@/app/",
  "@/components/",
  "@/lib/content/",
  "@/lib/intent/",
  "@/lib/monitoring/",
  "@/lib/support/"
];

async function walk(dir: string): Promise<string[]> {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const files: string[] = [];

  for (const entry of entries) {
    const nextPath = path.join(dir, entry.name);

    if (entry.isDirectory()) {
      files.push(...(await walk(nextPath)));
      continue;
    }

    if (entry.isFile() && (nextPath.endsWith(".ts") || nextPath.endsWith(".tsx"))) {
      files.push(nextPath);
    }
  }

  return files;
}

function getImportSpecifiers(source: string): string[] {
  const specifiers: string[] = [];
  const fromRegex = /from\s+["']([^"']+)["']/g;
  const importRegex = /import\s+["']([^"']+)["']/g;

  let match: RegExpExecArray | null;

  while ((match = fromRegex.exec(source)) !== null) {
    specifiers.push(match[1]);
  }

  while ((match = importRegex.exec(source)) !== null) {
    specifiers.push(match[1]);
  }

  return specifiers;
}

async function main(): Promise<void> {
  const files = await walk(frameworkRoot);
  const violations: Array<{ file: string; specifier: string }> = [];

  for (const file of files) {
    const content = await fs.readFile(file, "utf8");
    const specifiers = getImportSpecifiers(content);

    for (const specifier of specifiers) {
      if (bannedPrefixes.some((prefix) => specifier.startsWith(prefix))) {
        violations.push({
          file: path.relative(process.cwd(), file),
          specifier
        });
      }
    }
  }

  if (violations.length === 0) {
    console.log("Framework boundary check passed.");
    return;
  }

  console.error("Framework boundary violations detected:");
  for (const violation of violations) {
    console.error(`- ${violation.file} imports ${violation.specifier}`);
  }

  process.exit(1);
}

void main();
