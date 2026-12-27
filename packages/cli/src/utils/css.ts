import { existsSync, readdirSync, readFileSync, type Dirent } from "fs";
import { dirname, join } from "path";

export interface CssFile {
  path: string;
  /** Without comments, and with the CSS of relative imports appended. */
  css: string;
}

// Used when no file imports Tailwind CSS.
const FALLBACK_FILES = [
  "src/index.css",
  "src/App.css",
  "src/app/globals.css",
  "app/globals.css",
  "styles/globals.css",
];

// Folders that start with a dot, such as .git and .next, are skipped too.
const SKIPPED_DIRS = new Set([
  "node_modules",
  "dist",
  "build",
  "out",
  "coverage",
]);

const MAX_DEPTH = 8;
const MAX_DIRS = 2000;
const MAX_CSS_FILES = 200;

function readCss(path: string): string | null {
  try {
    return readFileSync(path, "utf-8").replace(/\/\*[\s\S]*?\*\//g, "");
  } catch {
    return null;
  }
}

function readDir(dir: string): Dirent[] {
  try {
    return readdirSync(dir, { withFileTypes: true }).sort((a, b) =>
      a.name < b.name ? -1 : 1,
    );
  } catch {
    return [];
  }
}

// Goes level by level, so files closest to startDir come first. Symlinked
// folders are not followed.
function listCssFiles(startDir: string): string[] {
  const files: string[] = [];
  let level = [startDir];
  let dirCount = 0;

  for (let depth = 0; depth <= MAX_DEPTH && level.length > 0; depth++) {
    const nextLevel: string[] = [];
    for (const dir of level) {
      if (++dirCount > MAX_DIRS) return files;
      for (const entry of readDir(dir)) {
        if (entry.isDirectory()) {
          if (!entry.name.startsWith(".") && !SKIPPED_DIRS.has(entry.name)) {
            nextLevel.push(join(dir, entry.name));
          }
        } else if (entry.isFile() && entry.name.endsWith(".css")) {
          files.push(join(dir, entry.name));
          if (files.length >= MAX_CSS_FILES) return files;
        }
      }
    }
    level = nextLevel;
  }
  return files;
}

function importsTailwind(css: string): boolean {
  return /@import\s+(["'])tailwindcss(?:\/[^"']*)?\1/.test(css);
}

function isMainCss(css: string): boolean {
  return importsTailwind(css) || /@tailwind\s+base\b/.test(css);
}

function withRelativeImports(
  path: string,
  css: string,
  visited = new Set<string>(),
): string {
  visited.add(path);
  const parts = [css];
  for (const [, specifier] of css.matchAll(
    /@import\s+(?:url\(\s*)?["']?(\.{1,2}\/[^"'\s)]+\.css)/g,
  )) {
    const importedPath = join(dirname(path), specifier);
    if (visited.has(importedPath) || importedPath.includes("node_modules")) {
      continue;
    }
    const imported = readCss(importedPath);
    if (imported !== null) {
      parts.push(withRelativeImports(importedPath, imported, visited));
    }
  }
  return parts.join("\n");
}

function readCssFiles(
  paths: string[],
  matches: (css: string) => boolean = () => true,
): CssFile[] {
  return paths.flatMap((path) => {
    const css = readCss(path);
    if (css === null || !matches(css)) return [];
    return [{ path, css: withRelativeImports(path, css) }];
  });
}

/**
 * Finds the CSS files that load Tailwind CSS: those inside baseDir, otherwise
 * those anywhere in the project, otherwise the usual locations.
 */
export function findMainCssFiles(
  projectRoot: string,
  baseDir: string,
): CssFile[] {
  const root = join(projectRoot, "/");
  const base = join(projectRoot, baseDir, "/");

  for (const dir of base === root ? [root] : [base, root]) {
    const found = readCssFiles(listCssFiles(dir), isMainCss);
    if (found.length > 0) return found;
  }

  return readCssFiles(
    FALLBACK_FILES.map((file) => join(projectRoot, file)).filter((path) =>
      existsSync(path),
    ),
  );
}
