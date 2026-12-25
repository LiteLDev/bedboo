# bedboo

[![CI](https://github.com/LiteLDev/bedboo/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/LiteLDev/bedboo/actions/workflows/ci.yml)
[![Docs](https://img.shields.io/badge/docs-levimc.org%2Fbedboo-blue.svg?style=flat-square)](https://levimc.org/bedboo/)
[![license: LGPL-3.0-only](https://img.shields.io/badge/license-LGPL--3.0--only-blue.svg?style=flat-square)](COPYING.LESSER)

bedboo (Bedrock + Bangboo) is named after the Bangboo of Zenless Zone Zero: a Bangboo goes into the Hollows on a
Proxy's behalf, your bot goes into a Bedrock server on yours.

A Minecraft Bedrock Edition bot library with a mineflayer-compatible API.

bedboo offers the same `createBot()`, `bot.*` properties, methods and events, TypeScript types and plugin system as
[mineflayer](https://github.com/PrismarineJS/mineflayer) 4.39.0, but talks to a **Bedrock Dedicated Server** (BDS)
through [bedrock-protocol](https://github.com/PrismarineJS/bedrock-protocol). Bots written for mineflayer, and
mineflayer plugins such as mineflayer-pathfinder, run against BDS. The only differences are inherent Java/Bedrock
ones, and each of them is documented.

- Supported servers: every stable BDS from 1.26.42.1 (August 7, 2026) to 1.26.63.1 (November 6, 2026) and 1.26.71.1, in five
  protocol families ([supported versions](https://levimc.org/bedboo/reference/versions/)):

  | family (`bot.version`) | protocol | BDS builds |
  |---|---|---|
  | `1.26.40` | 2168 | 1.26.42.1, 1.26.43.1, 1.26.44.3 |
  | `1.26.45` | 2169 | 1.26.45.1 |
  | `1.26.51` (default) | 2193 | 1.26.50.5, 1.26.51.1, 1.26.52.3 |
  | `1.26.60` | 2225 | 1.26.60.6, 1.26.61.1, 1.26.62.1, 1.26.63.1 |
  | `1.26.70` | 2259 | 1.26.71.1 |

  `createBot({ version })` takes the family or the BDS build (`'1.26.62.1'`); without it the bot speaks 1.26.51
  (1.26.60 with `transport: 'bedd'`).
  `bot.version` is the family.
- Transport: **RakNet** by default; **NetherNet** with `transport: 'nethernet'`; a real client hosted by
  [Be.D.D.](https://levimc.org/BeDD/) 0.4.0 or newer with `transport: 'bedd'`
  ([guide](https://levimc.org/bedboo/guide/bedd)).
- Auth: `auth: 'offline'` (default) or `auth: 'microsoft'` (Xbox Live).

**Documentation: https://levimc.org/bedboo/**

## Install

bedboo is not published to npm yet: a few fixes to its dependencies are pnpm patches in [`patches/`](patches) that
apply inside this workspace, so use it from the monorepo (Node.js ≥ 24; RakNet needs x64):

```sh
git clone https://github.com/LiteLDev/bedboo && cd bedboo
corepack enable && pnpm install
```

Then add your bot as a workspace package; see the tutorial [Your first bedboo bot](https://levimc.org/tutorials/automate/first-bedboo-bot/).

## Usage

Bot code written for mineflayer runs unchanged; only the `require` changes:

```js
const bedboo = require('bedboo') // instead of require('mineflayer')
const { pathfinder, Movements, goals } = require('mineflayer-pathfinder')

const bot = bedboo.createBot({
  host: '127.0.0.1', // your BDS
  port: 19132,
  username: 'Bot',
  auth: 'offline' // 'microsoft' to sign in with Xbox Live (online-mode=true servers)
})

bot.loadPlugin(pathfinder)

bot.on('chat', async (username, message) => {
  if (username === bot.username) return
  if (message !== 'come') return bot.chat(message) // echo

  const target = bot.players[username]?.entity
  if (!target) return bot.chat("I can't see you")
  const { x, y, z } = target.position
  bot.pathfinder.setMovements(new Movements(bot))
  try {
    await bot.pathfinder.goto(new goals.GoalNear(x, y, z, 1))
    bot.chat('here!')
  } catch (err) {
    bot.chat(`I can't get there: ${err.message}`) // no path, or a new "come" changed the goal
  }
})

bot.on('kicked', console.log)
bot.on('error', console.log)
```

The runnable copy is [`packages/bedboo/examples/readme_quickstart.js`](packages/bedboo/examples/readme_quickstart.js):
`node packages/bedboo/examples/readme_quickstart.js <host> <port>`. The server needs `transport=raknet`,
`online-mode=false` and `allow-list=false` in `server.properties` for this bot; see
[Server settings](https://levimc.org/bedboo/guide/connecting#prepare-the-server).

## Packages

| package | |
|---|---|
| [`packages/bedboo`](packages/bedboo) | the bedboo library |
| [`packages/bedrock-data`](packages/bedrock-data) | `@bedboo/bedrock-data`: the Bedrock data overlays for minecraft-data, one per supported family |
| [`packages/agent`](packages/agent) | `@bedboo/agent`: a scripted survival agent built on bedboo |

## Contributing

Questions and bug reports go to [GitHub issues](https://github.com/LiteLDev/bedboo/issues); pull requests are welcome.
See [CONTRIBUTING.md](CONTRIBUTING.md).

## Acknowledgements

bedboo builds on, and partly adapts, the work of others:

- [mineflayer](https://github.com/PrismarineJS/mineflayer) — MIT, Copyright (c) 2013 Andrew Kelley. Plugins adapted
  from it keep an attribution header.
- [bedrock-protocol](https://github.com/PrismarineJS/bedrock-protocol), [node-nethernet](https://github.com/PrismarineJS/node-nethernet),
  prismarine-auth, -block, -chat, -chunk, -entity, -item, -nbt, -physics (forked in `lib/physics/`), -recipe,
  -registry, -windows, -world, [minecraft-data](https://github.com/PrismarineJS/minecraft-data) — MIT, PrismarineJS
  contributors. The Bedrock 1.26.51 blocks, block states and items come from minecraft-data
  [PR #1335](https://github.com/PrismarineJS/minecraft-data/pull/1335), those of 1.26.40, 1.26.45, 1.26.60 and 1.26.70
  from minecraft-data 3.120.0 (MIT).
- [CloudburstMC/Data](https://github.com/CloudburstMC/Data) — Apache License 2.0, Copyright CloudburstMC: block
  runtime ids, collision boxes, friction, foods, creative items, biomes (see
  [packages/bedrock-data/NOTICE.md](packages/bedrock-data/NOTICE.md)).
- [pmmp/BedrockData](https://github.com/pmmp/BedrockData) — CC0 1.0: biome ids and item tags.
- [Sandertv/gophertunnel](https://github.com/Sandertv/gophertunnel) — MIT: sound event and effect ids.

## License

[LGPL-3.0-only](COPYING.LESSER) © 2026 LiteLDev and bedboo contributors

bedboo is licensed under the GNU Lesser General Public License v3.0 only. See [COPYING](COPYING) and
[COPYING.LESSER](COPYING.LESSER) for the full terms. Code and data adapted from other projects keep their original
licenses and notices (see [Acknowledgements](#acknowledgements)).

Minecraft is a trademark of Mojang Synergies AB; bedboo is not affiliated with Mojang or Microsoft.
