import { cp, copyFile, mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import path from "node:path";

const repoRoot = process.cwd();
const clientRoot = path.join(repoRoot, "showdown-client");
const clientSite = path.join(clientRoot, "play.pokemonshowdown.com");
const publishDirectory = path.join(repoRoot, "showdown-static");
const serverHost = process.env.SHOWDOWN_SERVER_HOST;

if (!serverHost || !/^[a-z\d.-]+$/i.test(serverHost)) {
  throw new Error("SHOWDOWN_SERVER_HOST must be a hostname.");
}

const indexTemplate = path.join(clientSite, "caches", "index-new.html");
const indexHtml = await readFile(indexTemplate, "utf8");
const configScriptPattern = /<script defer src="\/config\/config\.js\?[^"]*"><\/script>/;
if (!configScriptPattern.test(indexHtml)) {
  throw new Error("The Showdown client index no longer has its expected config script.");
}

await rm(publishDirectory, { recursive: true, force: true });
const clientConfig = path.join(clientSite, "config");
await cp(clientSite, publishDirectory, {
  recursive: true,
  dereference: true,
  filter: source => path.resolve(source) !== clientConfig
});
const publishConfig = path.join(publishDirectory, "config");
const sourceConfig = path.join(clientRoot, "config");
await mkdir(publishConfig, { recursive: true });
const availableConfig = new Set(await readdir(sourceConfig));

for (const filename of ["coil.json", "colors.json", "config-test.js", "config.js"]) {
  const destination = path.join(publishConfig, filename);
  await rm(destination, { force: true });
  if (availableConfig.has(filename)) {
    await copyFile(path.join(sourceConfig, filename), destination);
  }
}

const localServer = serverHost === "localhost" || serverHost === "127.0.0.1";
const buildId = randomUUID();
const serverConfig = {
  id: "roguedown",
  host: serverHost,
  port: localServer ? 8000 : 443,
  ...(localServer ? {} : { httpport: 8000 }),
  altport: 80,
  registered: false
};
await writeFile(
  path.join(publishDirectory, "config", "config-roguedown.js"),
  `Config.defaultserver = ${JSON.stringify(serverConfig)};\n`
);

const indexWithServerConfig = indexHtml.replace(
  configScriptPattern,
  match => `${match}\n\t<script defer src="/config/config-roguedown.js"></script>`
);
const updateAssets = [
  `<link rel="stylesheet" href="/roguedown-update.css?v=${buildId}">`,
  `<meta name="roguedown-build" content="${buildId}">`,
  `<script defer src="/roguedown-update.js?v=${buildId}"></script>`
].join("\n\t");
const updatedIndex = indexWithServerConfig.replace("</head>", `\t${updateAssets}\n</head>`);
if (updatedIndex === indexWithServerConfig) {
  throw new Error("The Showdown client index has no closing head tag.");
}

await copyFile(
  path.join(repoRoot, "scripts", "roguedown-update.js"),
  path.join(publishDirectory, "roguedown-update.js")
);
await copyFile(
  path.join(repoRoot, "scripts", "roguedown-update.css"),
  path.join(publishDirectory, "roguedown-update.css")
);
await writeFile(path.join(publishDirectory, "index.html"), updatedIndex);
