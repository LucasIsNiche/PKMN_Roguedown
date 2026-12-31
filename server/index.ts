import { createServer } from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import { Server } from "socket.io";

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer);
const clientDirectory = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../client"
);

app.get("/healthz", (_request, response) => {
  response.status(200).json({ status: "ok" });
});

app.use(express.static(clientDirectory));
app.get(/.*/, (_request, response) => {
  response.sendFile(path.join(clientDirectory, "index.html"));
});

const port = Number(process.env.PORT ?? 3000);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error(`Invalid PORT value: ${process.env.PORT}`);
}

httpServer.listen(port, "0.0.0.0", () => {
  console.log(`PKMN_Roguedown listening on port ${port}`);
});
