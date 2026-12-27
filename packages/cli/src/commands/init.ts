import { join } from "path";
import prompts from "prompts";
import {
  configExists,
  loadConfig,
  saveConfig,
  normalizeAlias,
  normalizeBaseDir,
  DEFAULT_CONFIG,
  type VorlynConfig,
  detectAliasConfigured,
} from "../config.js";
import { warnIfTailwindUnsupported } from "../utils/tailwind.js";
import { findPackageJsonDir } from "../utils/package-json.js";
import {
  detectTheme,
  warnIfOrientationVariantsMissing,
  warnThemeNotImported,
} from "../utils/theme.js";
import { findInstalledFiles } from "../registry/installed-files.js";
import { installComponent } from "../registry/installer.js";
import { resolveComponents } from "../registry/resolver.js";

async function confirm(
  message: string,
  initial: boolean,
): Promise<boolean | undefined> {
  const { value } = (await prompts({
    type: "confirm",
    name: "value",
    message,
    initial,
  })) as { value?: boolean };
  return value;
}

// Every prompt returns undefined when it is cancelled with Ctrl+C.
async function askTheme(
  projectRoot: string,
  baseDir: string,
): Promise<boolean | undefined> {
  const status = detectTheme(projectRoot, baseDir);

  if (status.kind === "present") {
    console.log(
      "\nTheme variables already found in your CSS, skipping the Vorlyn theme.",
    );
    warnIfOrientationVariantsMissing(projectRoot, baseDir);
    return false;
  }

  // Importing the theme also adds the orientation variants.
  if (status.kind === "not-imported") {
    warnThemeNotImported(projectRoot, status.themePath, status.cssFile);
    return false;
  }

  const addTheme = await confirm(
    status.kind === "unknown"
      ? "Could not find your main CSS file. Add the Vorlyn theme (vorlyn-theme.css) anyway?"
      : "Add the Vorlyn theme (vorlyn-theme.css)?",
    status.kind === "missing",
  );

  if (addTheme === false) {
    console.log("You can add it later with `vorlyn add theme`.");
  }
  return addTheme;
}

async function askSettings(
  defaults: VorlynConfig,
): Promise<VorlynConfig | undefined> {
  const response = (await prompts([
    {
      type: "text",
      name: "baseDir",
      message:
        'Which folder should components be installed in? (Enter "." to use the project root.)',
      initial: defaults.baseDir,
    },
    {
      type: "text",
      name: "alias",
      message: "What import alias would you like to use?",
      initial: defaults.alias,
    },
  ])) as Partial<VorlynConfig>;

  if (response.baseDir === undefined || response.alias === undefined) {
    return undefined;
  }
  return {
    baseDir: normalizeBaseDir(response.baseDir),
    alias: normalizeAlias(response.alias),
  };
}

async function confirmChange(
  projectRoot: string,
  current: VorlynConfig,
  next: VorlynConfig,
): Promise<boolean | undefined> {
  const baseDirChanged =
    join(projectRoot, current.baseDir, "/") !==
    join(projectRoot, next.baseDir, "/");
  const aliasChanged = current.alias !== next.alias;
  if (!baseDirChanged && !aliasChanged) return true;

  const installed = findInstalledFiles(projectRoot, current);
  if (installed.length === 0) return true;

  console.log(
    `\n⚠️  This project already has ${installed.length} Vorlyn file(s) in "${current.baseDir || "."}".`,
  );
  if (baseDirChanged) {
    console.log(`   baseDir: "${current.baseDir}" → "${next.baseDir}"`);
  }
  if (aliasChanged) {
    console.log(`   alias: "${current.alias}" → "${next.alias}"`);
  }
  console.log(
    "   Existing components are not moved or updated, and keep their old imports.\n",
  );
  return confirm("Save the new settings anyway?", false);
}

function warnIfAliasMissing(projectRoot: string, config: VorlynConfig): void {
  if (detectAliasConfigured(projectRoot, config.alias)) return;

  const aliasKey = config.alias.replace(/\/$/, "");
  const targetDir = config.baseDir ? `./${config.baseDir}` : ".";
  console.log(
    `\n⚠️  Could not confirm "${config.alias}*" is configured for module resolution.`,
  );
  console.log(`   Make sure it's set up in BOTH:`);
  console.log(`   1. tsconfig.json (for TypeScript):`);
  console.log(`      "paths": { "${config.alias}*": ["${targetDir}/*"] }`);
  console.log(`   2. vite.config.ts (for the bundler, if using Vite):`);
  console.log(
    `      resolve: { alias: { "${aliasKey}": path.resolve(__dirname, "${targetDir}") } }`,
  );
}

function loadExistingConfig(projectRoot: string): VorlynConfig {
  try {
    return loadConfig(projectRoot);
  } catch (error) {
    const reason =
      error instanceof Error ? error.message : "Could not read vorlyn.json.";
    console.error(`\n❌ ${reason}`);
    process.exit(1);
  }
}

export async function initCommand(cwd: string = process.cwd()): Promise<void> {
  const projectRoot = findPackageJsonDir(cwd);
  if (projectRoot === null) {
    console.error(
      "\n❌ No package.json found in this folder or any parent folder.\n" +
        "   Run `vorlyn init` inside your project.",
    );
    process.exit(1);
  }
  if (projectRoot !== cwd) {
    console.log(`Using project root: ${projectRoot}\n`);
  }

  const exists = configExists(projectRoot);
  let config = exists ? loadExistingConfig(projectRoot) : DEFAULT_CONFIG;
  let shouldSave: boolean | undefined = true;

  if (exists) {
    console.log("vorlyn.json already exists:");
    console.log(`  baseDir: "${config.baseDir}"`);
    console.log(`  alias: "${config.alias}"\n`);
    shouldSave = await confirm("Change these settings?", false);
  }

  if (shouldSave) {
    const answers = await askSettings(config);
    if (answers === undefined) {
      console.log("\nInit cancelled.");
      return;
    }
    if (exists) {
      shouldSave = await confirmChange(projectRoot, config, answers);
      if (shouldSave === false) {
        console.log("\nNothing changed in vorlyn.json.");
        return;
      }
    }
    config = answers;
  }

  if (shouldSave === undefined) {
    console.log("\nInit cancelled.");
    return;
  }

  warnIfAliasMissing(projectRoot, config);

  // Ask before saving, so cancelling this prompt writes nothing either.
  const addTheme = await askTheme(projectRoot, config.baseDir);
  if (addTheme === undefined) {
    console.log("\nInit cancelled.");
    return;
  }

  if (shouldSave) saveConfig(projectRoot, config);
  if (addTheme) {
    await installComponent(resolveComponents(["theme"]), projectRoot);
  }

  warnIfTailwindUnsupported(projectRoot);

  if (!shouldSave) {
    console.log("\nNothing changed in vorlyn.json.");
  } else {
    console.log(`\n✅ vorlyn.json ${exists ? "updated" : "created"}.`);
  }
}
