import { writeFile } from "node:fs/promises";
import path from "node:path";

const configPath = path.join(process.cwd(), "showdown-server", "config", "config.js");
await writeFile(configPath, "exports.subprocesses = 0;\n");
