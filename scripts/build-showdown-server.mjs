import { spawnSync } from "node:child_process";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const serverRoot = path.join(repoRoot, "showdown-server");
const formatsPath = path.join(serverRoot, "sim", "dex-formats.ts");
const patchPath = "../patches/showdown-server-sockjs.patch";
const npmCli = process.env.npm_execpath;

if (!npmCli) {
  throw new Error("Run this script with `npm run build:server`.");
}

function run(command, args, cwd = repoRoot, allowFailure = false) {
  const result = spawnSync(command, args, {
    cwd,
    stdio: allowFailure ? "ignore" : "inherit"
  });

  if (result.error) {
    throw result.error;
  }
  if (result.status !== 0 && !allowFailure) {
    throw new Error(`${command} exited with status ${result.status ?? result.signal}.`);
  }

  return result.status === 0;
}

let appliedDependencyPatch = false;
let originalFormatsSource;
try {
  if (!run("git", ["-C", "showdown-server", "apply", "--reverse", "--check", patchPath], repoRoot, true)) {
    run("git", ["-C", "showdown-server", "apply", "--check", patchPath]);
    run("git", ["-C", "showdown-server", "apply", patchPath]);
    appliedDependencyPatch = true;
  }

  run(process.execPath, [npmCli, "ci", "--omit=dev"], serverRoot);
  run(process.execPath, ["scripts/prepare-showdown-server.mjs"], repoRoot);
  originalFormatsSource = await readFile(formatsPath, "utf8");
  const formatMerge = "\t\tif (customFormats) Formats = mergeFormatLists(Formats as any, customFormats);";
  if (originalFormatsSource.split(formatMerge).length !== 2) {
    throw new Error("The Showdown format loader no longer matches the expected source.");
  }
  const lineEnding = originalFormatsSource.includes("\r\n") ? "\r\n" : "\n";
  const roguedownFormats = [
    "\t\tFormats = [{",
    "\t\t\tname: 'Roguedown',",
    "\t\t\tmod: 'gen9',",
    "\t\t\truleset: ['Standard', 'Terastal Clause'],",
    "\t\t}];"
  ].join(lineEnding);
  await writeFile(formatsPath, originalFormatsSource.replace(formatMerge, `${roguedownFormats}${lineEnding}${formatMerge}`));
  run(process.execPath, [npmCli, "run", "build"], serverRoot);
  run(process.execPath, [npmCli, "prune", "--omit=dev", "--omit=optional"], serverRoot);
} finally {
  if (originalFormatsSource !== undefined) {
    await writeFile(formatsPath, originalFormatsSource);
  }
  if (appliedDependencyPatch) {
    run("git", ["-C", "showdown-server", "apply", "--reverse", patchPath]);
  }
}
