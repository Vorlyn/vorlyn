import { existsSync, readFileSync } from "fs";
import { dirname, join, posix } from "path";
import { fileURLToPath } from "url";
import { preProcessFile } from "typescript";
import { getPackageName } from "../src/utils/package-json.js";
import { getDependencyRange } from "./dependency-ranges";
import { registryConfig } from "./registry-config";

type RegistryItem = (typeof registryConfig)[number];

const __dirname = dirname(fileURLToPath(import.meta.url));
const ALIAS = "@/";
const RESOLVE_SUFFIXES = ["", ".ts", ".tsx", "/index.ts", "/index.tsx"];
// Every project that uses the registry already has these.
const ASSUMED_PACKAGES = new Set(["react", "react-dom"]);

const itemsByName = new Map(registryConfig.map((item) => [item.name, item]));

function getClosure(root: RegistryItem): Set<RegistryItem> {
  const closure = new Set<RegistryItem>();
  const queue = [root];
  for (const item of queue) {
    if (closure.has(item)) continue;
    closure.add(item);
    for (const name of item.registryDependencies) {
      const dependency = itemsByName.get(name);
      if (dependency) queue.push(dependency);
    }
  }
  return closure;
}

function toPackageName(specifier: string): string {
  return specifier
    .split("/")
    .slice(0, specifier.startsWith("@") ? 2 : 1)
    .join("/");
}

function checkDependency(dependency: string): string | null {
  const name = getPackageName(dependency);
  let range: string;
  try {
    range = getDependencyRange(name);
  } catch (error) {
    return error instanceof Error ? error.message : String(error);
  }
  return dependency === name
    ? null
    : `remove the version from "${dependency}": packages/react uses "${range}", and generate-registry adds it`;
}

function checkItem(item: RegistryItem): string[] {
  const problems: string[] = [];
  const closure = Array.from(getClosure(item));
  const targets = new Set(
    closure.flatMap(({ files }) => files.map((file) => file.targetPath)),
  );
  const packages = new Set(
    closure.flatMap(({ dependencies }) => dependencies.map(getPackageName)),
  );

  for (const name of item.registryDependencies) {
    if (!itemsByName.has(name)) {
      problems.push(`registry dependency "${name}" does not exist`);
    }
  }

  for (const dependency of item.dependencies) {
    const problem = checkDependency(dependency);
    if (problem !== null) problems.push(problem);
  }

  for (const { sourcePath, targetPath } of item.files) {
    const fullPath = join(__dirname, sourcePath);
    if (!existsSync(fullPath)) {
      problems.push(`source file not found: ${sourcePath}`);
      continue;
    }
    if (!/\.tsx?$/.test(targetPath)) continue;

    const { importedFiles } = preProcessFile(readFileSync(fullPath, "utf-8"));
    const specifiers = Array.from(
      new Set(importedFiles.map((file) => file.fileName)),
    );

    for (const specifier of specifiers) {
      const isAlias = specifier.startsWith(ALIAS);
      if (isAlias || specifier.startsWith(".")) {
        const path = isAlias
          ? posix.normalize(specifier.slice(ALIAS.length))
          : posix.join(posix.dirname(targetPath), specifier);
        if (!RESOLVE_SUFFIXES.some((suffix) => targets.has(path + suffix))) {
          problems.push(`${targetPath}: "${specifier}" is not installed`);
        }
        continue;
      }

      const packageName = toPackageName(specifier);
      if (!ASSUMED_PACKAGES.has(packageName) && !packages.has(packageName)) {
        problems.push(`${targetPath}: package "${packageName}" is not declared`);
      }
    }
  }

  return problems;
}

let problemCount = 0;
let failedItems = 0;

for (const item of registryConfig) {
  const problems = checkItem(item);
  if (problems.length === 0) continue;
  problemCount += problems.length;
  failedItems += 1;
  console.error(`\n${item.name}`);
  for (const problem of problems) console.error(`  - ${problem}`);
}

if (problemCount > 0) {
  console.error(
    `\n❌ Found ${problemCount} problem(s) in ${failedItems} registry item(s)`,
  );
  process.exit(1);
}

console.log(`✅ Checked ${registryConfig.length} registry item(s)`);
