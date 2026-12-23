<p align="center"><img src="./assets/prod/logo.svg" width="80" height="80" alt="Slash logo" /></p>

<h1 align="center">Slash</h1>

<p align="center">One fast, private interface for the coding agents on your machine.</p>

Slash runs Claude Code, Codex, OpenCode and any [ACP](./docs/user/providers-acp.md) agent you already use, in a desktop or web app. It sends no telemetry.

> **Slash is an unofficial fork of [T3 Code](https://github.com/pingdotgg/t3code).** It is not affiliated with, endorsed by, or maintained by T3 Tools, Inc.

## Download

Get the Mac app (Apple silicon) from the [releases page](https://github.com/gazarrillo/slash/releases/latest). It is not notarized by Apple, so macOS blocks it the first time: try to open it once, then choose **System Settings → Privacy & Security → Open Anyway**.

## Run it from source

Install [Vite+](https://viteplus.dev/guide/), then:

```sh
vp i
vp run dev          # web app and server
vp run dev:desktop  # desktop app
```

Build a macOS app with `vp run dist:desktop:dmg`. Slash keeps its data in `~/.slash`, so it can sit beside T3 Code.

## What is different from T3 Code

- No analytics, crash reports, connection traces, feedback reports or star prompt.
- No hosted account or relay. Reach another machine over your local network, Tailscale or SSH.
- Its own name, icons, app identifiers, data folder, command (`slash`) and update source.

## Updates from upstream

```sh
slash/sync.sh
```

See [slash/README.md](./slash/README.md).

## License

[MIT](./LICENSE). Original source code © T3 Tools Inc.
