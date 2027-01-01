import { spawnSync } from "node:child_process";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const clientRoot = path.join(repoRoot, "showdown-client");
const sourcePath = path.join(clientRoot, "play.pokemonshowdown.com", "src", "panel-mainmenu.tsx");
const npmCli = process.env.npm_execpath;

if (!npmCli) {
  throw new Error("Run this script with `npm run build:client`.");
}

function run(command, args, cwd) {
  const result = spawnSync(command, args, { cwd, stdio: "inherit" });
  if (result.error) throw result.error;
  if (result.status !== 0) {
    throw new Error(`${command} exited with status ${result.status ?? result.signal}.`);
  }
}

run(process.execPath, [npmCli, "ci"], clientRoot);

const originalSource = await readFile(sourcePath, "utf8");
const replacements = [
  ["if (!id.startsWith('gen')) {", "if (!id.startsWith('gen') && name !== 'Roguedown') {"],
  ["TL`Find a random opponent`", "TL`Start a Roguedown Run`"]
];
let modifiedSource = originalSource;

for (const [before, after] of replacements) {
  if (modifiedSource.split(before).length !== 2) {
    throw new Error(`Expected one occurrence of ${JSON.stringify(before)} in the Showdown client.`);
  }
  modifiedSource = modifiedSource.replace(before, after);
}

try {
  await writeFile(sourcePath, modifiedSource);
  run(process.execPath, ["build"], clientRoot);
  run(process.execPath, ["scripts/prepare-showdown-client.mjs"], repoRoot);
} finally {
  await writeFile(sourcePath, originalSource);
}
