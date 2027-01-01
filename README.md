# PKMN_Roguedown

An early multiplayer roguelike project built around Pokémon Showdown.

The repository includes the upstream Pokémon Showdown client and server as
Git submodules. The first deployment hosts the upstream client and server with
one Gen 9 Roguedown format and Terastallization disabled. Render serves
the client as a Static Site and runs the battle server as a separate Web
Service. The client is configured for guest access and connects to the server
over HTTPS/WebSocket.

The Showdown client is licensed under AGPL-3.0; the server is licensed under
MIT. The source for the hosted client must be available to its users. Keep this
repository public when deploying the client.

## Local build

Requires Git and Node.js 24.12 or later. In PowerShell, use `npm.cmd` if the
execution policy blocks `npm`.

Initialize the upstream repositories:

```powershell
git submodule update --init --recursive
```

Build the client for a local Showdown server:

```powershell
$env:SHOWDOWN_SERVER_HOST = "localhost"
npm.cmd run build:client
```

In a second terminal, build and start the server:

```powershell
npm.cmd run build:server
npm.cmd run start:server
```

## Render

The Blueprint creates two services in the `PKMN_Roguedown/production`
environment:

- `pkmn-roguedown-client` is the URL players open. It serves the Showdown
  client and uses the server hostname supplied by the Blueprint.
- `pkmn-roguedown` runs the Showdown server and accepts the client's
  WebSocket connection.

Open the Static Site URL to use the client. Both services redeploy when
changes are pushed to the linked branch. The server uses Render's Free plan,
which can sleep after 15 minutes without inbound traffic; waking it can take
about a minute and may interrupt active battles.

Open client tabs check for updates every minute and when the tab becomes
active. When a newer build is available, a centered prompt lets players
reload the latest version.
