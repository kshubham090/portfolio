// Run after the isolated Vite build with --base=/for-lifeatlas/.
import { createHash } from "node:crypto";
import {
  readdir,
  readFile,
  mkdir,
  copyFile,
  writeFile,
  rm,
} from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
const dist = fileURLToPath(new URL("./dist/", import.meta.url));
const gate = fileURLToPath(
  new URL("../../content/lifeatlas/", import.meta.url),
);
const html = await readFile(join(dist, "index.html"), "utf8");
if (!html.includes('"/for-lifeatlas/assets/'))
  throw Error("Build with the hosted preview base first.");
const names = [
  "index.html",
  ...(await readdir(join(dist, "assets"))).sort().map((n) => "assets/" + n),
];
const dest = join(gate, "active"),
  old = JSON.parse(await readFile(join(gate, "active-manifest.json"), "utf8")),
  hashes = {};
await mkdir(join(dest, "assets"), { recursive: true });
for (const name of names) {
  if (name !== "index.html" && !/^assets\/[A-Za-z0-9._-]+$/.test(name))
    throw Error("Unexpected build asset: " + name);
  const bytes = await readFile(join(dist, name));
  hashes[name] = createHash("sha256").update(bytes).digest("hex");
  await copyFile(join(dist, name), join(dest, name));
}
await writeFile(
  join(gate, "active-manifest.json"),
  JSON.stringify(hashes, null, 2) + "\n",
);
for (const name of Object.keys(old))
  if (!names.includes(name) && /^assets\/[A-Za-z0-9._-]+$/.test(name))
    await rm(join(dest, name), { force: true });
