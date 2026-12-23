# How Slash is made

Slash is T3 Code with this folder applied on top.

| File | What it does |
| --- | --- |
| `brand.json` | Name, command, repository, app identifier, data folder, and upstream paths that are removed |
| `rebrand.mjs` | Applies the brand to an upstream tree, and removes telemetry, feedback reports and the star prompt |
| `files/` | Files that replace upstream's, such as the README and the analytics service |
| `assets/` | Generated icons, copied over upstream's |
| `brand/` | The logo as SVG |
| `render-assets.mjs` | Regenerates `assets/` after a logo or color change (macOS) |
| `sync.sh` | Pulls in upstream changes |

## Updating from upstream

Commit your work, then run `slash/sync.sh`. It fetches upstream, rebrands it on `vendor/slash`, and merges that into your branch.

- **"exact edits no longer match upstream"**: upstream rewrote a line that `rebrand.mjs` edits by hand, often near telemetry. The sync stops before changing anything. Update the named entry in `spots` and run it again.
- **Merge conflict**: you and upstream changed the same code. Resolve it as usual and commit.

T3 Code's own history is not copied here; each `vendor/slash` commit names the upstream commit it came from. Push both `main` and `vendor/slash`, because the next sync builds on it.

Never edit `vendor/slash` by hand. To change the brand, edit this folder, commit, and run `slash/sync.sh` again.

## What still says T3

The last step of `rebrand.mjs` renames everything named after T3, down to packages, settings and file names. Upstream is renamed the same way on every sync, so this causes no conflicts. What stays:

- `LICENSE`, which the MIT License requires, and the credit in the README.
- Links to T3 Code's own issues and pull requests.
- "T3 Chat", a separate T3 product. It only appears in hosted account features, which are off.
- Names inside third-party packages and prebuilt binaries.

Because the names changed, Slash reads `slash.json` project files and `SLASHCODE_*` environment variables, not T3 Code's `t3.json` and `T3CODE_*`.

## Brand

- **Mark:** a slash and a cursor, `/_`. Use it in one flat color, with clear space of at least the cursor's height on every side.
- **Name:** Slash. The repository and command are `slash`; the npm package is `slash-code`, because `slash` is taken there.
- **Colors:** ink `#0B0B0C`, paper `#FAFAF9`. Nightly builds use indigo `#4F46E5` and development builds use orange `#EA580C`.
- **Voice:** short and plain. Say what it does.
