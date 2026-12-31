# PKMN_Roguedown

Code name for a planned multiplayer roguelike built around Pokémon Showdown.

This starter serves a Vite-built client and a Node.js/Socket.IO server from one
process. It only verifies HTTP and realtime connectivity; no game or Showdown
integration has been implemented.

## Run locally

Requires Node.js 22 or later.

In Windows PowerShell, use `npm.cmd` to avoid the blocked `npm.ps1` shim:

```powershell
npm.cmd ci
npm.cmd run build
npm.cmd start
```

On macOS/Linux, use `npm` instead of `npm.cmd`.

Open `http://localhost:3000`. The page reports whether its Socket.IO connection
is active. The health endpoint is `http://localhost:3000/healthz`.

## Deploy to Render

1. Push this project to a Git repository supported by Render.
2. In the Render Dashboard, use the workspace-level **+ New > Blueprint**
   action. Do not use **Create new service** from the project overview.
3. Connect this repository and select the branch containing `render.yaml`.
   The Blueprint assigns its web service to the `PKMN_Roguedown` project's
   `production` environment on the Free plan. Each commit pushed to that
   branch triggers a Render deploy.
4. Review the proposed changes before deploying. The Free service can spin down
   after 15 minutes without inbound traffic and may take about a minute to wake
   when a new request arrives. It is not always-on.
5. After deployment, open the generated `onrender.com` URL. The page should
   show that the realtime server is connected.

The server binds to `0.0.0.0` using Render's `PORT` environment variable, serves
the built client, and exposes `/healthz` for deploy health checks. The starter
keeps no game or player state; add persistent storage before relying on it for
real multiplayer sessions.
