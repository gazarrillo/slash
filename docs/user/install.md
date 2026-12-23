# Install Slash

Slash runs coding agents on your computer (or server) and lets you control them from the desktop app, web app, or mobile app. Install Slash on the machine where your agents will run first.

## Requirements

You need at least one installed, authenticated coding agent (provider) before starting a thread. You can launch Slash first and set up providers from the [Welcome page](./welcome-page.md) or **Settings → Providers**.

> The [releases page](https://github.com/gazarrillo/slash/releases) has a [desktop app](#desktop-app) for Macs with Apple silicon. There is no build for Windows, Linux or Intel Macs yet, and the command line installers below do not work yet. On those, build Slash from source with the steps under [Intel Macs](#intel-macs), which work on any computer.

## Command line

Install the `slash` command to `~/.local/bin`:

```bash
# macOS / Linux
curl -fsSL https://raw.githubusercontent.com/gazarrillo/slash/main/scripts/install.sh | sh
```

```powershell
# Windows (PowerShell)
irm https://raw.githubusercontent.com/gazarrillo/slash/main/scripts/install.ps1 | iex
```

Set `SLASHCODE_CHANNEL=nightly` for nightly builds or `SLASHCODE_VERSION=<ver>` to pin a version.

| Task                          | Command                                                                 |
| ----------------------------- | ----------------------------------------------------------------------- |
| Start server and open web app | `slash` (or `slash ./my-project`)                                             |
| Start server without browser  | `slash serve`                                                              |
| Set up remote access          | `slash up` ([Remote access](./remote-access.md))                           |
| Run in the background         | `slash service install` ([Background service](./background-service.md))    |
| Update                        | `slash update`                                                             |
| Reclaim database space        | `slash doctor` ([Details](./background-service.md#reclaim-database-space)) |
| Uninstall                     | `slash uninstall`                                                          |

If `slash` reports a server is already running, connect with `slash pair` or pass a separate `--base-dir`. Run `slash --help` for all commands.

### Intel Macs

There is no standalone `slash` binary for Intel Macs—use the desktop app, or build a server from source with `vp` ([development runbook](https://github.com/gazarrillo/slash/blob/main/docs/operations/00_development.md#first-checkout)):

```bash
git clone https://github.com/gazarrillo/slash
cd slash && vp i && vp run build:desktop
node apps/server/dist/bin.mjs
```

## Desktop app

Choose your installer on the [download page](https://github.com/gazarrillo/slash/releases). Slash is not in Homebrew, winget, Scoop, the AUR or Nix; a package with its name there is not ours.

- **Mac**: Open the `.dmg` and drag Slash into Applications. The app is not notarized by Apple, so macOS blocks it the first time. Try to open it once, then choose **System Settings → Privacy & Security → Open Anyway**. It cannot update itself; download new versions from the releases page.

- **Ubuntu and Debian**: Install the `.deb` package. Slash asks for your password when it installs an update.
- **Linux AppImage**: Make the file executable and run it directly (`chmod +x ./Slash-*.AppImage && ./Slash-*.AppImage`). Extracted copies cannot update themselves. If you already extracted the app, point your shortcut to the original AppImage. On Ubuntu or Debian, you can also install the `.deb` and use its launcher.

### The `slash` command

The desktop app bundles `slash` and sets it up on first launch (manage anytime under **Settings → About → slash command**). Use **Add to PATH** if needed, then open a new terminal.

- **Open a folder in the running desktop app**: Run `slash app` (or `slash app ../my-project`) from a terminal, or drag folders from your file manager onto the desktop sidebar.

### Windows Subsystem for Linux

Select a WSL distro in **Settings → Sharing & access** to run agents and projects inside WSL (install provider CLIs inside that distro). Slash manages its own server runtime inside WSL automatically. With **WSL only** on, the `slash` command installs inside that distro, where it uses the same server and data as the app.

## Mobile app

Slash has no App Store or Google Play app yet. Open the web app in your phone's browser through [remote access](./remote-access.md), or build the app from [apps/mobile](../../apps/mobile/README.md).

## Providers

Open **Settings → Providers** (web or desktop), select the environment, and enable the providers you use. Installation and sign-in always happen on the **environment's machine**.

| Provider         | Install and authenticate                                                                                                                | Guide                                     |
| ---------------- | --------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| **Codex**        | **Set up** on the Welcome page installs [Codex CLI](https://developers.openai.com/codex/cli) and signs in, or run `codex login`.        | [Codex](./providers-codex.md)             |
| **Claude**       | **Set up** on the Welcome page installs [Claude Code](https://claude.com/product/claude-code) and signs in, or run `claude auth login`. | [Claude](./providers-claude.md)           |
| **Grok Build**   | Enable Grok Build and sign in in Settings, or set `CURSOR_API_KEY`.                                                                     | [Grok Build](./providers-grok.md)         |
| **Antigravity**  | **Set up** on the Welcome page installs Google's CLI (or the managed runtime) and signs in with Google.                                 | [Antigravity](./providers-antigravity.md) |
| **OpenCode**     | Install [OpenCode](https://opencode.ai) and run `opencode auth login`.                                                                  | [OpenCode](./providers-opencode.md)       |
| **Kiro**         | Install [Kiro CLI](https://kiro.dev/docs/cli/) and run `kiro-cli login`.                                                                | [Kiro](./providers-kiro.md)               |
| **Pi**           | Install [Pi](./providers-pi.md) (Node.js 22.19+) and run `pi` → `/login`.                                                               | [Pi](./providers-pi.md)                   |
| **Muse Code**    | Install [Muse Code](https://dev.meta.ai/docs/muse-code) and run `muse login`.                                                           | [Muse Code](./providers-muse.md)          |
| **fx**           | Install [fx](https://fx.sh) and run `fx login`.                                                                                         | [fx](./providers-fx.md)                   |
| **ACP Registry** | Add GitHub Copilot and other agents in **Settings → Providers → Add provider → Show more**.                                             | [ACP](./providers-acp.md)                 |

- **Binary path**: If a CLI isn't on the server's `PATH` (common with version managers), set **Binary path** in the provider's settings.
- **Updates**: Click **Update now** on outdated provider cards (supports Homebrew, mise `latest`, npm/pnpm/Yarn/Bun/Volta/Vite+, or the CLI's own updater; update Nix, Chocolatey, or pinned mise installs manually).
- **Multiple instances**: Add extra provider instances for separate accounts, API keys, or custom endpoints (mark secret env vars as sensitive).

### Provider check timeouts

If a working CLI times out during Slash's readiness check, increase its probe deadline (in milliseconds) in the server's environment (or systemd override / `service.env`) and restart:

```bash
SLASHCODE_CODEX_PROBE_TIMEOUT_MS=60000 SLASHCODE_CLAUDE_PROBE_TIMEOUT_MS=60000 slash serve
```

| Provider     | Environment variable                   |
| ------------ | -------------------------------------- |
| Codex        | `SLASHCODE_CODEX_PROBE_TIMEOUT_MS`        |
| Claude       | `SLASHCODE_CLAUDE_PROBE_TIMEOUT_MS`       |
| Grok Build   | `SLASHCODE_CURSOR_PROBE_TIMEOUT_MS`       |
| Antigravity  | `SLASHCODE_ANTIGRAVITY_PROBE_TIMEOUT_MS`  |
| Kiro         | `SLASHCODE_KIRO_PROBE_TIMEOUT_MS`         |
| fx           | `SLASHCODE_FX_PROBE_TIMEOUT_MS`           |
| Pi           | `SLASHCODE_PI_PROBE_TIMEOUT_MS`           |
| Muse Code    | `SLASHCODE_MUSE_PROBE_TIMEOUT_MS`         |
| OpenCode     | `SLASHCODE_OPENCODE_PROBE_TIMEOUT_MS`     |
| ACP Registry | `SLASHCODE_ACP_REGISTRY_PROBE_TIMEOUT_MS` |

## Next steps

- [User guide index](./README.md): overview of how Slash works.
- [Working with threads](./thread-sidebar.md): start tasks and organize parallel work.
- [Permission modes](./permission-modes.md): control when agents ask before acting.
- [Remote access](./remote-access.md): connect from another device.
- [Updating Slash](./updating.md): keep apps, servers, and providers up to date.
