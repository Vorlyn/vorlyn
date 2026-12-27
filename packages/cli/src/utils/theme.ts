import { findMainCssFiles } from "./css.js";

export type ThemeStatus = "present" | "missing" | "unknown";

function importsVorlynTheme(css: string): boolean {
  return /@import\s+(?:url\(\s*)?["']?[^"'\s)]*vorlyn-theme\.css/.test(css);
}

export function detectTheme(projectRoot: string, baseDir: string): ThemeStatus {
  const cssFiles = findMainCssFiles(projectRoot, baseDir);
  if (cssFiles.length === 0) return "unknown";

  const hasTheme = cssFiles.some(
    ({ css }) =>
      importsVorlynTheme(css) || /--(primary|muted|background)\s*:/.test(css),
  );
  return hasTheme ? "present" : "missing";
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
