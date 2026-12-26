import { existsSync, readFileSync } from "fs";
import { join } from "path";
import type { VorlynConfig } from "../config.js";
import { rewriteAlias } from "./installer.js";
import { getAllRegistryFiles } from "./resolver.js";

// A matching path is not enough: shadcn/ui also uses components/ui/button.tsx.
export function findInstalledFiles(
  projectRoot: string,
  config: VorlynConfig,
): string[] {
  const installed = new Set<string>();

  for (const { target, content } of getAllRegistryFiles()) {
    if (!/\.tsx?$/.test(target)) continue;
    const fullPath = join(projectRoot, config.baseDir, target);
    if (!existsSync(fullPath)) continue;

    const current = readFileSync(fullPath, "utf-8");
    if (
      target.startsWith("components/shared/") ||
      current.includes("@vorlyn/") ||
      current === rewriteAlias(content, config.alias)
    ) {
      installed.add(target);
    }
  }

  return [...installed];
}
