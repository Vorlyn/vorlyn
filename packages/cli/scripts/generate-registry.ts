import { readFileSync, writeFileSync, mkdirSync, rmSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";
import { getDependencyRange } from "./dependency-ranges";
import { registryConfig } from "./registry-config";

const __dirname = dirname(fileURLToPath(import.meta.url));
const REGISTRY_OUTPUT_DIR = join(__dirname, "../registry/react");

rmSync(REGISTRY_OUTPUT_DIR, { recursive: true, force: true });
mkdirSync(REGISTRY_OUTPUT_DIR, { recursive: true });

for (const component of registryConfig) {
  const files = component.files.map((file) => {
    const fullPath = join(__dirname, file.sourcePath);
    const content = readFileSync(fullPath, "utf-8");
    return {
      path: file.targetPath,
      content,
      target: file.targetPath,
    };
  });

  const output = {
    name: component.name,
    type: component.type,
    dependencies: component.dependencies.map(
      (name) => `${name}@${getDependencyRange(name)}`,
    ),
    registryDependencies: component.registryDependencies,
    message: component.message,
    files,
  };

  writeFileSync(
    join(REGISTRY_OUTPUT_DIR, `${component.name}.json`),
    JSON.stringify(output, null, 2),
  );
}

console.log(`✅ Generated ${registryConfig.length} registry file(s)`);
