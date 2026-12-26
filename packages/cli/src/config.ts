import { existsSync, readFileSync, writeFileSync } from "fs";
import { join, dirname } from "path";
import { parseJsonc } from "./utils/jsonc.js";

export interface VorlynConfig {
  baseDir: string;
  alias: string;
}

export const DEFAULT_CONFIG: VorlynConfig = {
  baseDir: "src",
  alias: "@/",
};

const CONFIG_FILENAME = "vorlyn.json";

interface TsConfigLike {
  compilerOptions?: {
    paths?: Record<string, string[]>;
  };
  references?: { path: string }[];
}

export function findConfigDir(cwd: string): string | null {
  let dir = cwd;
  while (true) {
    if (existsSync(join(dir, CONFIG_FILENAME))) return dir;
    const parent = dirname(dir);
    if (parent === dir) return null;
    dir = parent;
  }
}

export function findProjectRoot(cwd: string): string {
  return findConfigDir(cwd) ?? cwd;
}

export function normalizeBaseDir(baseDir: string): string {
  const trimmed = baseDir.trim();
  return /^\.?\/*$/.test(trimmed) ? "" : trimmed;
}

export function normalizeAlias(alias: string): string {
  const trimmed = alias.trim();
  return trimmed === "" ? trimmed : trimmed.replace(/\/*$/, "/");
}

function readConfigFile(cwd: string): Partial<VorlynConfig> | null {
  const configPath = join(cwd, CONFIG_FILENAME);
  if (!existsSync(configPath)) return null;

  let parsed: unknown;
  try {
    parsed = JSON.parse(readFileSync(configPath, "utf-8"));
  } catch {
    throw new Error(`${CONFIG_FILENAME} is not valid JSON. Fix or delete it.`);
  }
  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
    throw new Error(`${CONFIG_FILENAME} must contain a JSON object.`);
  }
  return parsed;
}

export function configExists(cwd: string): boolean {
  return existsSync(join(cwd, CONFIG_FILENAME));
}

export function loadConfig(cwd: string): VorlynConfig {
  const config = { ...DEFAULT_CONFIG, ...readConfigFile(cwd) };
  return { ...config, alias: normalizeAlias(config.alias) };
}

export function saveConfig(cwd: string, config: VorlynConfig): void {
  const configPath = join(cwd, CONFIG_FILENAME);
  const merged = { ...readConfigFile(cwd), ...config };
  writeFileSync(configPath, JSON.stringify(merged, null, 2) + "\n");
}

export function detectAliasConfigured(cwd: string, alias: string): boolean {
  const aliasKey = alias.replace(/\/$/, "") + "/*";
  const aliasPrefix = alias.replace(/\/$/, "");

  const visited = new Set<string>();

  function checkTsConfig(filename: string): boolean {
    const filePath = join(cwd, filename);
    if (visited.has(filePath)) return false;
    visited.add(filePath);
    if (!existsSync(filePath)) return false;

    try {
      const raw = readFileSync(filePath, "utf-8");
      const parsed = parseJsonc(raw) as TsConfigLike;
      const paths = parsed.compilerOptions?.paths ?? {};

      if (Object.keys(paths).some((key) => key === aliasKey)) {
        return true;
      }

      const references = parsed.references ?? [];
      for (const reference of references) {
        if (!reference.path) continue;
        const referencePath = reference.path.endsWith(".json")
          ? reference.path
          : `${reference.path}.json`;
        if (checkTsConfig(referencePath)) return true;
      }
    } catch {
      return false;
    }
    return false;
  }

  function checkViteConfig(): boolean {
    for (const filename of ["vite.config.ts", "vite.config.js"]) {
      const filePath = join(cwd, filename);
      if (!existsSync(filePath)) continue;

      try {
        const content = readFileSync(filePath, "utf-8");
        if (content.includes("resolve") && content.includes(aliasPrefix)) {
          return true;
        }
      } catch {
        continue;
      }
    }
    return false;
  }

  const tsConfigured =
    checkTsConfig("tsconfig.json") || checkTsConfig("jsconfig.json");
  const viteExists =
    existsSync(join(cwd, "vite.config.ts")) ||
    existsSync(join(cwd, "vite.config.js"));

  if (viteExists) {
    return tsConfigured && checkViteConfig();
  }

  return tsConfigured;
}
