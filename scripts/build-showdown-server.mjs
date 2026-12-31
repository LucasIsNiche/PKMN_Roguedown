import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const serverRoot = path.join(repoRoot, "showdown-server");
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

let appliedHere = false;
if (!run("git", ["-C", "showdown-server", "apply", "--reverse", "--check", patchPath], repoRoot, true)) {
  run("git", ["-C", "showdown-server", "apply", "--check", patchPath]);
  run("git", ["-C", "showdown-server", "apply", patchPath]);
  appliedHere = true;
}

try {
  run(process.execPath, [npmCli, "ci", "--omit=dev"], serverRoot);
  run(process.execPath, ["scripts/prepare-showdown-server.mjs"], repoRoot);
  run(process.execPath, [npmCli, "run", "build"], serverRoot);
  run(process.execPath, [npmCli, "prune", "--omit=dev", "--omit=optional"], serverRoot);
} finally {
  if (appliedHere) {
    run("git", ["-C", "showdown-server", "apply", "--reverse", patchPath]);
  }
}
