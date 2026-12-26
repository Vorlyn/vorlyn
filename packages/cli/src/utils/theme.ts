import { existsSync, readFileSync } from "fs";
import { join } from "path";

export type ThemeStatus = "present" | "missing" | "unknown";

const CSS_CANDIDATES = [
  "src/index.css",
  "src/App.css",
  "src/app/globals.css",
  "app/globals.css",
  "styles/globals.css",
];

function stripComments(css: string): string {
  return css.replace(/\/\*[\s\S]*?\*\//g, "");
}

function importsVorlynTheme(css: string): boolean {
  return /@import\s+(?:url\(\s*)?["']?[^"'\s)]*vorlyn-theme\.css/.test(
    stripComments(css),
  );
}

export function detectTheme(projectRoot: string): ThemeStatus {
  let foundFile = false;
  for (const candidate of CSS_CANDIDATES) {
    const fullPath = join(projectRoot, candidate);
    if (!existsSync(fullPath)) continue;
    foundFile = true;
    try {
      const css = readFileSync(fullPath, "utf-8");
      if (
        importsVorlynTheme(css) ||
        /--(primary|muted|background)\s*:/.test(css)
      ) {
        return "present";
      }
    } catch {
      return "unknown";
    }
  }
  return foundFile ? "missing" : "unknown";
}

export function hasOrientationVariants(projectRoot: string): boolean {
  const css = stripComments(
    CSS_CANDIDATES.map((candidate) => join(projectRoot, candidate))
      .filter((fullPath) => existsSync(fullPath))
      .map((fullPath) => readFileSync(fullPath, "utf-8"))
      .join("\n"),
  );

  if (
    importsVorlynTheme(css) ||
    /@import\s+["'][^"']*shadcn\/tailwind\.css["']/.test(css)
  ) {
    return true;
  }

  return (
    /@custom-variant\s+data-horizontal\b/.test(css) &&
    /@custom-variant\s+data-vertical\b/.test(css)
  );
}

export function warnIfOrientationVariantsMissing(projectRoot: string): void {
  if (hasOrientationVariants(projectRoot)) return;

  console.log(
    "\n⚠️  Could not find the data-horizontal and data-vertical variants in your CSS.\n" +
      "   Some Vorlyn components, such as tabs, slider and separator, need them for\n" +
      "   their layout. Before you add one of these, add these two lines to your main\n" +
      "   CSS file, after the imports:\n\n" +
      '   @custom-variant data-horizontal (&:where([data-orientation="horizontal"]));\n' +
      '   @custom-variant data-vertical (&:where([data-orientation="vertical"]));',
  );
}
