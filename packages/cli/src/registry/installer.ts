import { existsSync, mkdirSync, writeFileSync } from "fs";
import { dirname, join } from "path";
import { execSync } from "child_process";
import prompts from "prompts";
import { findProjectRoot, loadConfig } from "../config.js";
import { getPackageName, readDependencies } from "../utils/package-json.js";

interface RegistryFile {
  path: string;
  content: string;
  target: string;
}

interface ResolvedRegistry {
  files: RegistryFile[];
  dependencies: string[];
  messages: string[];
}

type PackageManager = "pnpm" | "yarn" | "npm" | "bun";

// Bun before 1.2 wrote a binary bun.lockb instead of bun.lock.
function hasBunLockfile(dir: string): boolean {
  return (
    existsSync(join(dir, "bun.lock")) || existsSync(join(dir, "bun.lockb"))
  );
}

function findLockfileDir(startDir: string): string {
  let dir = startDir;
  while (true) {
    if (
      existsSync(join(dir, "pnpm-lock.yaml")) ||
      existsSync(join(dir, "yarn.lock")) ||
      hasBunLockfile(dir)
    ) {
      return dir;
    }
    const parent = dirname(dir);
    if (parent === dir) return startDir;
    dir = parent;
  }
}

function detectPackageManager(cwd: string): PackageManager {
  const dir = findLockfileDir(cwd);
  if (existsSync(join(dir, "pnpm-lock.yaml"))) return "pnpm";
  if (existsSync(join(dir, "yarn.lock"))) return "yarn";
  if (hasBunLockfile(dir)) return "bun";
  return "npm";
}

function getInstallCommand(
  pm: PackageManager,
  packages: string[],
  atWorkspaceRoot = false,
): string {
  const pkgList = packages.join(" ");
  switch (pm) {
    case "pnpm":
      return `pnpm add ${atWorkspaceRoot ? "-w " : ""}${pkgList}`;
    case "yarn":
      return `yarn add ${pkgList}`;
    case "npm":
      return `npm install ${pkgList}`;
    case "bun":
      return `bun add ${pkgList}`;
  }
}

export function rewriteAlias(content: string, alias: string): string {
  if (alias === "@/") return content;
  return content.replaceAll('"@/', `"${alias}`).replaceAll("'@/", `'${alias}`);
}

async function confirmOverwrite(existingFiles: string[]): Promise<boolean> {
  console.log("\nThe following files already exist:");
  for (const file of existingFiles) {
    console.log(`  - ${file}`);
  }
  const { overwrite } = (await prompts({
    type: "confirm",
    name: "overwrite",
    message: `Overwrite ${existingFiles.length} existing file(s)?`,
    initial: false,
  })) as { overwrite?: boolean };
  return Boolean(overwrite);
}

async function confirmInstall(dependencies: string[]): Promise<boolean> {
  console.log("\nThe following packages will be installed:");
  for (const dep of dependencies) {
    console.log(`  - ${dep}`);
  }
  const { install } = (await prompts({
    type: "confirm",
    name: "install",
    message: `Install ${dependencies.length} package(s)?`,
    initial: true,
  })) as { install?: boolean };
  return Boolean(install);
}

function printFileGroup(title: string, files: string[]): void {
  if (files.length === 0) return;
  console.log(`\n${title} (${files.length}):`);
  for (const file of files) {
    console.log(`  ✅ ${file}`);
  }
}

function printMessages(messages: string[]): void {
  if (messages.length === 0) return;
  console.log("\nNext steps:");
  for (const message of messages) {
    console.log(`  - ${message}`);
  }
}

export async function installComponent(
  registry: ResolvedRegistry,
  cwd: string = process.cwd(),
): Promise<void> {
  const projectRoot = findProjectRoot(cwd);
  if (projectRoot !== cwd) {
    console.log(`Using project root: ${projectRoot}\n`);
  }
  const config = loadConfig(projectRoot);

  const existingFiles = registry.files.filter((file) =>
    existsSync(join(projectRoot, config.baseDir, file.target)),
  );

  const existingTargets = new Set(existingFiles.map((f) => f.target));

  let filesToWrite = registry.files;

  if (existingFiles.length > 0) {
    const shouldOverwrite = await confirmOverwrite(
      existingFiles.map((f) => join(config.baseDir, f.target)),
    );
    if (!shouldOverwrite) {
      filesToWrite = registry.files.filter(
        (f) => !existingTargets.has(f.target),
      );
      console.log(`\nSkipping ${existingFiles.length} existing file(s).`);
      if (filesToWrite.length === 0) {
        console.log("No new files to add.");
      }
    }
  }

  const overwritten: string[] = [];
  const created: string[] = [];

  for (const file of filesToWrite) {
    const fullPath = join(projectRoot, config.baseDir, file.target);
    const content = rewriteAlias(file.content, config.alias);
    mkdirSync(dirname(fullPath), { recursive: true });
    writeFileSync(fullPath, content);
    const displayPath = join(config.baseDir, file.target);
    if (existingTargets.has(file.target)) {
      overwritten.push(displayPath);
    } else {
      created.push(displayPath);
    }
  }

  printFileGroup("Overwritten", overwritten);
  printFileGroup("Created", created);

  const installed = new Map(Object.entries(readDependencies(projectRoot)));
  const alreadyInstalled: string[] = [];
  const missingDependencies: string[] = [];
  for (const dep of registry.dependencies) {
    const name = getPackageName(dep);
    const installedRange = installed.get(name);
    if (installedRange !== undefined) {
      alreadyInstalled.push(`${name}@${installedRange}`);
    } else {
      missingDependencies.push(dep);
    }
  }

  if (alreadyInstalled.length > 0) {
    console.log("\nAlready in your package.json:");
    for (const dep of alreadyInstalled) {
      console.log(`  - ${dep}`);
    }
  }

  if (missingDependencies.length > 0) {
    const pm = detectPackageManager(projectRoot);
    const atWorkspaceRoot = existsSync(
      join(projectRoot, "pnpm-workspace.yaml"),
    );
    const shouldInstall = await confirmInstall(missingDependencies);
    if (shouldInstall) {
      const failed: string[] = [];
      for (const dep of missingDependencies) {
        const command = getInstallCommand(pm, [dep], atWorkspaceRoot);
        console.log(`\nRunning: ${command}`);
        try {
          execSync(command, { cwd: projectRoot, stdio: "inherit" });
        } catch {
          failed.push(dep);
        }
      }
      if (failed.length > 0) {
        console.error(`\n⚠️  Failed to install: ${failed.join(", ")}`);
        console.error(
          "Install them manually:\n  " +
            getInstallCommand(pm, failed, atWorkspaceRoot),
        );
      }
    } else {
      console.log(
        "\nSkipped dependency install. Run manually:\n  " +
          getInstallCommand(pm, missingDependencies, atWorkspaceRoot),
      );
    }
  } else if (registry.dependencies.length > 0) {
    console.log("\nNo new packages to install.");
  }
  printMessages(registry.messages);
}
