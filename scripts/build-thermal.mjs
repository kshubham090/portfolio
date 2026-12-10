import { existsSync, mkdirSync, copyFileSync, readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const source = resolve(root, "content/thermal");
const target = resolve(root, "public/thermal");
// Keep turbine dependencies and bundle isolated from the portfolio application.
if (!existsSync(resolve(source, "node_modules/esbuild"))) {
  execFileSync("npm", ["ci", "--no-audit", "--no-fund"], { cwd: source, stdio: "inherit" });
}
execFileSync("npm", ["run", "build"], { cwd: source, stdio: "inherit" });
const files = ["index.html", "app.bundle.js", "style.css", "command-center.css",
  "historian-sample.csv", "sample-sensors.json", "README.md", "site-description.txt"];
const names = ["machine.png", "body.png", "body-mask.png",
  ...["intake", "compressor", "combustor", "turbine", "exhaust"]
    .flatMap(name => [name + "-clean.png", name + "-mask.png"])];
files.push(...names.map(name => "assets/" + name));
const manifest = {};
for (const name of files) {
  const input = resolve(source, name), output = resolve(target, name);
  mkdirSync(dirname(output), { recursive: true });
  copyFileSync(input, output);
  manifest[name] = createHash("sha256").update(readFileSync(input)).digest("hex");
}
writeFileSync(resolve(target, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n");
console.log(`Thermal: built ${files.length} files for /thermal/`);
