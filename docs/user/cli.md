# CLI reference (`slash`)

The `slash` command runs and manages Slash servers, background services, remote access, threads, workflows, and diagnostics. Run `slash --help` or `slash <command> --help` for full flags.

See [Install Slash](./install.md#command-line) for installation (`curl -fsSL https://raw.githubusercontent.com/gazarrillo/slash/main/scripts/install.sh | sh`, `irm https://raw.githubusercontent.com/gazarrillo/slash/main/scripts/install.ps1 | iex`, or `npx slash-code@latest`).

## Running and connecting

| Command                  | Description                                                                                                                      |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------------- |
| `slash [path]` / `slash start` | Start a foreground server and open the web app (optionally in a project directory).                                              |
| `slash serve`               | Start the server without opening a browser (`--lan`, `--tailscale-serve`, `--host`, `--port`, `--base-dir`).                     |
| `slash app [path]`          | Open a directory as a project/thread in the running desktop app.                                                                 |
| `slash up`                  | Interactive setup for remote access (Slash Connect and/or LAN) plus background service (`--connect`, `--lan`, `--no-lan`, `--yes`). |
| `slash connect`             | Manage Slash Connect (`slash connect`, `--for <email>`, `request`, `status`, `login`, `logout`, `link`, `unlink`).                     |
| `slash status`              | Show how other devices can reach this host (`--json`).                                                                           |
| `slash pair`                | Generate a one-time pairing URL / QR code (`--tailscale`, `--scope <scope>`).                                                    |

## Background service and updates

| Command               | Description                                                                                                                                         |
| --------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `slash service`          | Manage the background service (`install`, `status`, `restart`, `uninstall`, `protect [--undo]`). See [Background service](./background-service.md). |
| `slash update [version]` | Update `slash` and the service (`--channel nightly`, `--allow-downgrade`, `--yes`).                                                                    |
| `slash install`          | Install this version as the `slash` command. To install the background service, run `slash service install`.                                              |
| `slash uninstall`        | Remove the launcher, background service, and downloaded versions (keeps `~/.slash/userdata` and `service.env`).                                        |

## Threads, projects, and workflows

| Command       | Description                                                                                                                                                                                                                |
| ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `slash thread`   | Script threads on the host (`start`, `send`, `show`, `configure`, `list`; supports `--wait`, `--json`, `--worktree`, `--provider`, `--model`, `--option`). See [Host scripts](./outside-agents.md#host-scripts-slash-thread). |
| `slash project`  | Manage projects on the host (e.g. `slash project add <path> --track <folder>`).                                                                                                                                               |
| `slash workflow` | Start and steer durable workflows (`start`, `list`, `show`, `resume`, `cancel`, `questions`, `signal`, `withdraw`, `hooks`, `store`). See [Workflows](./workflows.md).                                                     |

## Environments, auth, themes, and policy

| Command          | Description                                                                                                                                                                           |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `slash environment` | Name this environment on every device (`slash environment name "Big Box"`, `--reset`), or link peer environments (`link <addr> --pairing-code <code> --access <mode>`, `--from <file>`). |
| `slash auth`        | Manage pairing codes, sessions, and Slash Connect device approvals (`pairing create`, `session list/revoke/issue`, `connect-device list/approve/revoke`).                                |
| `slash theme`       | Manage server-published themes (`set <id>`, `clear`, `show`). See [Appearance](./appearance.md#environment-themes).                                                                   |
| `slash policy`      | Validate, inspect, sign, and generate MDM/GPO templates for [managed policies](./managed-policy.md) (`check`, `show`, `settings`, `templates`, `sign`).                               |

## Diagnostics and maintenance

| Command            | Description                                                                                                |
| ------------------ | ---------------------------------------------------------------------------------------------------------- |
| `slash doctor`        | Inspect database size and reclaim disk space (`--dry-run`, `--fix`); names a settings file it cannot read. |
| `slash browser setup` | One-time Linux host setup (AppArmor sandbox profile, libraries, fonts) for the headless preview browser.   |
| `slash browser open`  | Open a URL in the thread's built-in browser or the default browser; Linux terminals use it as `BROWSER`.   |
| `slash trace summary` | Summarize local server trace latency and errors (`--since 30m`, `--limit 50`).                             |
| `slash triage`        | Launch Claude Code, Codex, or Antigravity in your terminal with the Slash triage playbook.                    |
| `slash feedback`      | Send or inspect agent feedback reports (`list [--json]`, `--kind`, `--subject`, `--expected`, `--actual`). |
