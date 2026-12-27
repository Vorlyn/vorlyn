import { existsSync } from "fs";
import { dirname, join, relative } from "path";
import { findMainCssFiles, importsTailwind, type CssFile } from "./css.js";

export type ThemeStatus =
  | { kind: "present" }
  | { kind: "missing" }
  | { kind: "not-imported"; themePath: string; cssFile: CssFile }
  | { kind: "unknown" };

// Installed in baseDir by the `theme` registry item.
const THEME_FILENAME = "vorlyn-theme.css";

function importsVorlynTheme(css: string): boolean {
  return /@import\s+(?:url\(\s*)?["']?[^"'\s)]*vorlyn-theme\.css/.test(css);
}

export function detectTheme(projectRoot: string, baseDir: string): ThemeStatus {
  const cssFiles = findMainCssFiles(projectRoot, baseDir);
  if (cssFiles.length === 0) return { kind: "unknown" };

  if (cssFiles.some(({ css }) => importsVorlynTheme(css))) {
    return { kind: "present" };
  }

  // --background alone is not enough here: a new Next.js project defines it.
  const themePath = join(projectRoot, baseDir, THEME_FILENAME);
  if (
    existsSync(themePath) &&
    !cssFiles.some(({ css }) => /--primary\s*:/.test(css))
  ) {
    return { kind: "not-imported", themePath, cssFile: cssFiles[0] };
  }

  return cssFiles.some(({ css }) =>
    /--(primary|muted)\s*:/.test(css),
  )
    ? { kind: "present" }
    : { kind: "missing" };
}

function relativePath(from: string, to: string): string {
  return relative(from, to).replaceAll("\\", "/");
}

export function warnThemeNotImported(
  projectRoot: string,
  themePath: string,
  cssFile: CssFile,
): void {
  const fromCss = relativePath(dirname(cssFile.path), themePath);
  const specifier = fromCss.startsWith("../") ? fromCss : `./${fromCss}`;
  const position = importsTailwind(cssFile.css)
    ? 'right after @import "tailwindcss"'
    : "at the top, with any other imports";

  console.log(
    `\n⚠️  Found ${relativePath(projectRoot, themePath)}, but your CSS does not import it, so components will have no colours.\n` +
      `   Add this line to ${relativePath(projectRoot, cssFile.path)}, ${position}:\n` +
      `   @import "${specifier}";`,
  );
}

export function hasOrientationVariants(
  projectRoot: string,
  baseDir: string,
): boolean {
  const css = findMainCssFiles(projectRoot, baseDir)
    .map((file) => file.css)
    .join("\n");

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

export function warnIfOrientationVariantsMissing(
  projectRoot: string,
  baseDir: string,
): void {
  if (hasOrientationVariants(projectRoot, baseDir)) return;

  console.log(
    "\n⚠️  Could not find the data-horizontal and data-vertical variants in your CSS.\n" +
      "   Some Vorlyn components, such as tabs, slider and separator, need them for\n" +
      "   their layout. Before you add one of these, add these two lines to your main\n" +
      "   CSS file, after the imports:\n\n" +
      '   @custom-variant data-horizontal (&:where([data-orientation="horizontal"]));\n' +
      '   @custom-variant data-vertical (&:where([data-orientation="vertical"]));',
  );
}
