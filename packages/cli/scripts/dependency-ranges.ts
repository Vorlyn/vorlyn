import { existsSync, readdirSync, readFileSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";

interface PackageJson {
  name: string;
  version: string;
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
}

const PACKAGES_DIR = join(dirname(fileURLToPath(import.meta.url)), "../..");

function readPackageJson(folder: string): PackageJson {
  const path = join(PACKAGES_DIR, folder, "package.json");
  return JSON.parse(readFileSync(path, "utf-8")) as PackageJson;
}

const reactPackage = readPackageJson("react");
const reactRanges = new Map([
  ...Object.entries(reactPackage.devDependencies ?? {}),
  ...Object.entries(reactPackage.dependencies ?? {}),
]);

const workspaceVersions = new Map(
  readdirSync(PACKAGES_DIR)
    .filter((folder) => existsSync(join(PACKAGES_DIR, folder, "package.json")))
    .map(readPackageJson)
    .map(({ name, version }) => [name, version]),
);

/**
 * The range packages/react uses for a package, which is the one the registry
 * installs. Workspace packages get the range of their published version.
 */
export function getDependencyRange(name: string): string {
  const range = reactRanges.get(name);
  if (range === undefined) {
    throw new Error(`package "${name}" is not in packages/react/package.json`);
  }
  if (!range.startsWith("workspace:")) return range;

  const version = workspaceVersions.get(name);
  if (version === undefined) {
    throw new Error(`workspace package "${name}" was not found in packages/`);
  }
  return `^${version}`;
}
