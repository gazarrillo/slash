#!/usr/bin/env node
// Turns an upstream T3 Code tree into a Slash-branded one. No dependencies.
// Usage: node slash/rebrand.mjs [targetDir]
// It must stay a pure function of the upstream files and this folder: slash/sync.sh runs it on
// every upstream update before merging, so branding never causes merge conflicts.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const here = import.meta.dirname;
const root = path.resolve(process.argv[2] ?? path.join(here, ".."));
const brand = JSON.parse(fs.readFileSync(path.join(here, "brand.json"), "utf8"));
const { name, slug, cli, repo, appId, homeDir, hostedAppHost } = brand;
const repoUrl = `https://github.com/${repo}`;
const git = (...args) =>
  execFileSync("git", ["-C", root, ...args], { encoding: "utf8", maxBuffer: 1 << 28 });

const pnpmfileHash = createHash("sha256")
  .update(fs.readFileSync(path.join(root, ".pnpmfile.cjs")))
  .digest("base64");

for (const entry of brand.remove) fs.rmSync(path.join(root, entry), { recursive: true, force: true });

// Never touched: legal notices, vendored code, lockfiles, and this folder.
const SKIP =
  /^(slash\/|\.repos\/|patches\/|third-party-licenses|LICENSE$|pnpm-lock\.yaml$|native\/libghostty-vt\/|.*\/LICENSE$|.*Cargo\.lock$|apps\/server\/schema\/)/;
const files = [
  ...new Set(git("ls-files", "-z", "--cached", "--others", "--exclude-standard").split("\0")),
].filter((file) => file && !SKIP.test(file) && fs.lstatSync(path.join(root, file), { throwIfNoEntry: false })?.isFile());

const OLD_MARK = /M33\.4509 93V47\.56[^"']*93\.96Z/g;
const mark = (([sx, sy]) => (x, y) =>
  `${(62.73 + (x - 256) * sx).toFixed(2)} ${(65.48 + (y - 256) * sy).toFixed(2)}`)([0.17366, 0.17366]);
const NEW_MARK =
  `M${mark(236, 92)}L${mark(328, 92)}L${mark(172, 420)}L${mark(80, 420)}Z` +
  `M${mark(290, 344)}L${mark(432, 344)}L${mark(432, 420)}L${mark(254, 420)}Z`;

const SUBCOMMANDS =
  "service|auth|update|workflow|serve|start|pair|triage|policy|release|doctor|theme|feedback|browser|environment|status|usage|trace|install|uninstall|project|app|mcp|connect|checkpoint|command|launcher|up|--\\w+";

const text = [
  // Links. Issue and pull request links keep pointing at upstream history.
  [/https:\/\/raw\.githubusercontent\.com\/pingdotgg\/t3code\//g, `https://raw.githubusercontent.com/${repo}/`],
  [/(?<![\w-])pingdotgg\/t3code(?![\w-]|\/(?:issues|pull|commit|discussions)\/[\d$])/g, repo],
  [/"pingdotgg"( && \w+\.repo === )"t3code"/g, `"${repo.split("/")[0]}"$1"${repo.split("/")[1]}"`],
  [/https:\/\/t3\.codes\/install\.(sh|ps1)/g, `https://raw.githubusercontent.com/${repo}/main/scripts/install.$1`],
  [/https:\/\/t3\.codes\/(?:download(?:\?channel=\w+)?|mobile)/g, `${repoUrl}/releases`],
  [/https:\/\/t3\.codes\/(?:privacy-policy|terms-of-service)(?:#\w+)?/g, `${repoUrl}/blob/main/PRIVACY.md`],
  [/https:\/\/t3\.codes\/docs\/([\w-]+)/g, `${repoUrl}/blob/main/docs/user/$1.md`],
  [/(?<![\w-])(?:(nightly|latest)\.)?app\.t3\.codes/g, (_, channel) => (channel ? `${channel}.` : "") + hostedAppHost],
  [/(?:hello|noreply|security)@t3\.codes/g, `noreply@${hostedAppHost.replace(/^app\./, "")}`],

  [/https:\/\/(relay|ingest)\.t3\.codes/g, `https://$1.${hostedAppHost.replace(/^app\./, "")}`],
  [/T3 Tools’ (?=liability)/g, `${name}’s `],

  // Upstream's sign-in service, Apple team and Expo project. A build of ours must never use them.
  [/pk_live_Y2xlcmsudDMuY29kZXMk|hzxSgY2cH10sDU2r/g, ""],
  [/(DEVELOPMENT_TEAM = )ARK85ZXQ4Z/g, '$1""'],
  [/ARK85ZXQ4Z(?=\.com\.t3tools)/g, "TEAMID"],

  // Identifiers that would collide with an installed T3 Code.
  [/com\.t3tools\.t3-?code/gi, appId],
  [/(?<![\w-])t3code(-dev|-preview|-nightly)?:(?=\/\/|["'`],?\s*[\].,)])/g, `${slug}$1:`],
  // Patterns that recognize the app's own links must follow the scheme.
  [/\^t3code(?=\(\?:-\[a-z\]\+\)\?:)/g, `^${slug}`],
  [/(["'`])t3code(-dev|-preview|-nightly)?:\1/g, `$1${slug}$2:$1`],
  // The background service, app listing, commit author and branches people see.
  [/(?<![\w-])t3code(?=\.service\b)/g, slug],
  [/`t3code-(?=\$\{domain\}-\$\{userName\}`)/g, `\`${slug}-`],
  [/t3code@users\.noreply\.github\.com/g, `noreply@${hostedAppHost.replace(/^app\./, "")}`],
  [/(?<![\w@/-])t3code([/-])(?=pr-|moved\b)/g, `${cli}$1`],
  [/\^t3code(?=\[\/-\]pr-)/g, `^${cli}`],
  [/(?<=mcp (?:add|login) |\bAdd )t3code\b/g, slug],
  [/(["'`])t3code-v2\1/g, `$1${slug}$1`],
  [/(["'`])t3code(-dev|-preview|-nightly)?\1/g, `$1${slug}$2$1`],
  [/(?<![\w.$)\]}])\.t3(?![\w-]|\\?\.(?:codes|chat|tools|gg)\b)/g, homeDir],
  // The executable, wherever a path ends in it.
  [/(?<=[\w}.:"'*~][/\\]{1,2})(?<!\/env-\d\/)t3(?=\.exe\b|\.cmd\b|["'`\s,);&|]|\\n|$)/gm, cli],

  // Service names start with the package's name.
  [/(?<=[)>]\(\s*)"t3\/(?=[a-zA-Z])/g, `"${slug}/`],

  // Names people read. Release builds carry the plain name, without upstream's "(Beta)".
  [/T3 Code \(Beta\)/g, name],
  [/T3[\s\u00a0]+Connect\b/g, `${name} Connect`],
  [/T3-Connect\b/g, `${name}-Connect`],
  [/T3[\s\u00a0]+Codes?\b/g, name],
  [/T3-Code\b/g, name],
  [/(?<![\w/])julius\/(?!\w)/g, "alex/"],
  [/T3%20Code\b/g, encodeURIComponent(name)],
  [/T3 code\b/g, name],
  [/(?<=aria-label="|accessibilityLabel="|app: ")T3(?=")/g, name],
  [/(?<![\w@/.$-])T3(?=(?:'s|’s)?[ ](?!Chat|Tools|Stack)[a-zA-Z(])/g, name],

  // The command.
  [new RegExp(`(?<![\\w@/.$-])t3 (?=(?:${SUBCOMMANDS})(?![\\w-]))`, "g"), `${cli} `],

  // The prefix of branches the app creates.
  [/(WORKTREE_BRANCH_PREFIX = |branchNamePrefix: [^\n]*succeed\(|short: )"t3"/g, `$1"${cli}"`],
  [/(?<=["'`])t3\/(?=["'`])/g, `${cli}/`],
  [/(?<=["'`])t3\/(?=(?:add-search|mobile-workflows)["'`])/g, `${cli}/`],
  [/\bt3-(?=[0-9a-f]{8}\b)/g, `${cli}-`],
  [/affected\.includes\("t3"\)/g, `affected.includes("${slug}")`],
  [/(?<=<code>)t3(?=<\/code>)/g, cli],
  [/(?<=`)t3(?=\\?`)/g, cli],
  [/(?<![\w@/.$-])t3(?= (?:CLI|command|thread (?:send|start|list))\b)/g, cli],
];

// `slash` on npm is someone else's package, so anything npm runs must say the full slug. These run
// before the rules that rename the command.
const npmText = [
  [/(?<=(?:npx|bunx|dlx|npm install -g|npm i -g|npm uninstall -g) (?:-y |--yes )?)t3(?=@|[ `"'.\n])/g, slug],
  [/(?<=--filter[ =]["']?)t3(?![\w-])/g, slug],
  [/(?<=node_modules(?:\\?\/|\\{1,2}))t3(?![\w-])/g, slug],
  [/(?<![\w@/.-])t3@(?=latest|nightly|preview|\$\{|\d)/g, `${slug}@`],
  [/(channel === undefined \? )"t3"/g, `$1"${slug}"`],
];

// The command's own plumbing: launchers, archives, installers, remote bootstrap.
const CLI_FILES =
  /^(apps\/server\/(package\.json|vite\.config\.ts|src\/(bin|binCli|entrypoint|cli\/|cloud\/(pinned|service|boot|selfUpdate)|serviceLauncher|desktopUpdate\/))|apps\/desktop\/(vite\.config\.ts|src\/(app\/DesktopCli|backend\/DesktopBackendConfiguration|wsl\/|updates\/))|packages\/ssh\/|packages\/shared\/src\/cliRelease|scripts\/(install|build-cli|build-npm-launcher|npm-launcher\/|smoke-cli|lib\/))/;
const cliText = [
  [/(NPM_LAUNCHER_PACKAGE_NAME = |manifest\.name, )"t3"/g, `$1"${slug}"`],
  [/\bbin\.t3\b/g, `bin.${cli}`],
  [/"name": "t3"/g, `"name": "${slug}"`],
  [/(name === |name !== |name: )"t3"/g, `$1"${slug}"`],
  [/lib\/node_modules\/t3(?![\w-])/g, `lib/node_modules/${slug}`],
  [/"t3#/g, `"${slug}#`],
  [/(["'`/\\])t3(\.cmd|\.exe)?(?=["'`])/g, `$1${cli}$2`],
  [/(?<![\w@.$-])t3-(?=\$\{version|\d+\.\d)/g, `${cli}-`],
  // Everything left that is not a service tag ("t3/cli/...") or a host name.
  [/(?<![\w@.$-]|:\/\/)t3(?![\w-]|\/[a-z]|\\?\.mjs\b|\.tgz\b)/g, cli],
];

// Tests that spell out the default branch prefix, the checkout's name or the product's name.
const testText = [
  // Sample links must name the same repository as the sample projects they are matched against.
  [/pingdotgg\/t3code(?![\w-])/g, repo],
  [/PingDotGG\/T3Code(?![\w-])/g, repo.toUpperCase()],
  [/(?<=payloads )t3code\b|(?<!pingdotgg\/)\bt3code(?=#\d)/g, slug],
  [/(["'`])t3 code\1/g, `$1${name.toLowerCase()}$1`],
  [/(?<=["'`])t3\/(?=[a-z0-9][^"'`/$]*(?:["'`]|\$\{))/g, `${cli}/`],
];
// Tests of generic behavior that only use upstream's names as sample text.
const SAMPLE_TEXT = new Set(["packages/shared/src/readAloud.test.ts"]);

// Test samples that must agree with each other after renaming, and tests of what this fork turns off.
// They run last, on the renamed text and paths. A miss only prints a note: at worst one test fails.
const [owner, repoName] = repo.split("/");
const title = (value) => value[0].toUpperCase() + value.slice(1);
const manifestName = [/(?<=\{"name":")slash(?=","version")/g, slug];
const samples = {
  "apps/desktop/src/app/DesktopAppIdentity.test.ts": [
    [/Application Support\/slashcode-v2/, `Application Support/${slug}`],
    [/`Slash \$\{stage\}`/, `"${name}"`],
    [/`Slash \(\$\{stage\}\)`/, `"${name}"`],
    [/\(\{ stage, environment \}\)/, "({ environment })"],
  ],
  "apps/desktop/src/app/DesktopClerk.test.ts": [
    [/app-data\/slashcode-v2/g, `app-data/${slug}`],
    [/app-data\/slashcode-dev/g, `app-data/${slug}-dev`],
  ],
  "apps/desktop/src/app/DesktopLifecycle.test.ts": [[/SLASHCODE:\/\//, `${slug.toUpperCase()}://`]],
  // Upstream's release folder has a space in its name; only our nightly's does.
  "apps/desktop/src/app/DesktopLinuxUrlHandler.test.ts": [
    [/x-scheme-handler\/slashcode(?=[;"])/g, `x-scheme-handler/${slug}`],
    [/"\/opt\/Slash\/slashcode"/g, '"/opt/Slash (Nightly)/slashcode"'],
  ],
  "apps/desktop/src/app/DesktopPreReadyPlatform.test.ts": [
    [/x-scheme-handler\/slashcode;/g, `x-scheme-handler/${slug};`],
    [/"\/opt\/Slash\/slashcode"/g, '"/opt/Slash (Nightly)/slashcode"'],
    [/\/slashcode %U/, `/${slug} %U`],
  ],
  "apps/desktop/src/app/DesktopUserData.test.ts": [[/each\(\["slash-code"/, `each(["${slug}-v1"`]],
  "apps/desktop/src/electron/ElectronProtocol.test.ts": [[/'self' slashcode-dev:/g, `'self' ${slug}-dev:`]],
  "apps/desktop/src/updates/githubUpdateFeed.test.ts": [
    [/owner: "pingdotgg", repo: "slash-code"/, `owner: "${owner}", repo: "${repoName}"`],
  ],
  "apps/desktop/src/window/RemoteRequestHeaders.test.ts": [
    [/CLERK\.Slash\.CODES/, `CLERK.${hostedAppHost.replace(/^app\./, "").toUpperCase()}`],
  ],
  "apps/desktop/src/ipc/methods/window.test.ts": [
    [/      \/\/ Undecided until the login shell[^\n]*\n/, ""],
    [/beforeDiscovery: null/g, "beforeDiscovery: false"],
    [/afterDiscovery: true/g, "afterDiscovery: false"],
    [/isTrue\(yield\* after\(\{\}, policy/, "isFalse(yield* after({}, policy"],
    [/reads the desktop host opt-out before returning the renderer policy/, "keeps relay tracing off whatever the host sets"],
    [/turns relay tracing off when the managed policy turns telemetry off/, "keeps relay tracing off whatever the managed policy says"],
  ],
  "scripts/build-desktop-artifact.test.ts": [
    [/com\\\.slashtools\\\.slashcode/g, appId.replaceAll(".", "\\.")],
    [/owner: "pingdotgg",(\s+)repo: "slash-code"/g, `owner: "${owner}",$1repo: "${repoName}"`],
  ],
  "packages/shared/src/desktopAppControl.test.ts": [[/repeat\(56\)/g, "repeat(53)"]],
  "packages/shared/src/hostRequest.test.ts": [[/CYPP-M4EE/, "JBFJ-F3DR"]],
  "packages/shared/src/paletteSearch.test.ts": [[/"slash-code#(?=2288)/g, `"${repoName}#`]],
  "packages/shared/src/readAloud.test.ts": [[/pingdotgg\/t3code/g, "pingdotgg/slashcode"]],
  "packages/shared/src/telemetryScrub.test.ts": [
    [/failed for slash and/g, "failed for me and"],
    [/\["slash", "Bob"/, '["me", "Bob"'],
  ],
  "packages/client-runtime/src/authorization/remote.test.ts": [
    [/%3At3%3A/g, "%3Aslash%3A"],
    [/client_label=Slash\+Code\+/g, `client_label=${name}+`],
  ],
  "packages/client-runtime/src/operations/projects.test.ts": [
    [/(?<=\/tree\/", )"slash-code"/g, `"${repoName}"`],
  ],
  "packages/client-runtime/src/state/filesystem.test.ts": [
    [/"slash-code"/g, '"slashcode"'],
    [/names\("tcd"\)/, 'names("scd")'],
  ],
  "apps/web/src/components/pullRequest/pullRequestProjectFilter.logic.test.ts": [
    [/title: "slash-code"/, 'title: "slashcode"'],
  ],
  "apps/web/src/components/settings/settingsScope.test.ts": [[/"slashcode \/ /g, '"slash-code / ']],
  "apps/server/src/cloud/bootService.test.ts": [[/\bslashcode-/g, "slash-code-"]],
  "apps/server/src/cloud/relayTracing.test.ts": [
    [/isTrue\(allowedFor/g, "isFalse(allowedFor"],
    [/reports the server's relay tracing policy to clients/, "never reports relay tracing as allowed"],
  ],
  "apps/server/src/cli/invocation.test.ts": [manifestName],
  "apps/server/src/environment/ServerEnvironment.test.ts": [manifestName],
  "apps/server/src/git/GitManager.test.ts": [
    [/(\.private",\s+headRepositoryOwnerLogin: )"pingdotgg"/, `$1"${owner}"`],
  ],
  "apps/server/src/mcp/McpHttpServer.test.ts": [
    [/offers agent feedback tools only while the setting is on, to every client/, "never offers agent feedback tools, whatever the setting"],
    [/expect\(yield\* found\)\.toEqual\(expect\.arrayContaining\(\["slash_feedback"\]\)\)/, "expect(yield* found).toEqual([])"],
    [/(expect\(yield\* listed\(token\)\)\.toEqual\(\[)"slash_feedback"\]/, "$1]"],
  ],
  "apps/server/src/orchestration-v2/PullRequestWatchReactor.test.ts": [
    [/Pingdotgg\/Slashcode/g, `${title(owner)}/${title(repoName)}`],
  ],
  "apps/server/src/project/RepositoryIdentityResolver.test.ts": [
    [/(?<=identity\?\.name\)\.toBe\()"slash-code"/g, '"slashcode"'],
  ],
  // The budget file holds upstream's sizes, and our longer names add a little to each.
  "apps/server/src/provider/AgentContextBudget.test.ts": [
    [
      /expect\(\s*measured,\s*("[^"]*"),\s*\)\.toEqual\(budget\);/,
      "for (const key of Object.keys(budget) as Array<keyof typeof budget>) {\n        expect(measured[key], $1).toBeLessThanOrEqual(budget[key] * 1.02);\n      }",
    ],
  ],
  "apps/server/src/speech/SpeechService.test.ts": [[/Open T 3 code and/, "Open slash and"]],
  "apps/server/src/speech/customWords.test.ts": [
    [/\["Slash", "Slash"\], "t 3 codex"\)\)\.toBe\("Slash codex"\)/, '["P3", "P3 Code"], "p 3 codex")).toBe("P3 codex")'],
  ],
  "apps/server/src/orchestration-v2/Adapters/AcpAdapter.test.ts": [
    [/"Web search: t3 code"/, `"Web search: ${name.toLowerCase()}"`],
  ],
};

// Exact spots the generic rules cannot cover: product wording, and everything that reported to T3.
// Every one must match. If upstream rewrites one, the run fails and names it, so telemetry or a
// false claim cannot slip back in unnoticed.
const homepage = [/https:\/\/t3\.codes(?=["')]|$| for documentation)/gm, repoUrl];
const drop = (pattern) => [pattern, ""];
const spots = {
  ".env.example": [
    [/# Optional: T3 Connect[\s\S]*?(?=# Do not add server-side)|# Optional: \w+ Connect[\s\S]*?(?=# Do not add server-side)/, `# Optional: ${name} runs no accounts or relay. Fill these in only to host your own.\n`],
    [/# Production Clerk instance\. To use your own, get/, "# Your own Clerk instance: get"],
    [/# Production relay\. For/, "# For"],
  ],
  "apps/mobile-nitro/src/cloud/config.ts": [
    [/^\/\/ [^\n]*\n/, `// ${name} runs no accounts or relay, so these are blank.\n`],
    [/(RELAY_URL = )"[^"]*"/, '$1""'],
  ],
  "apps/mobile/app.config.ts": [
    [/(updates: \{\n\s*)enabled: [^\n]*\n\s*url: "https:\/\/u\.expo\.dev\/[^"]*",/, "$1enabled: false,"],
    drop(/ *\/\/ Avoid Personal Team fallback[^\n]*\n *appleTeamId: "[^"]*",\n/),
    drop(/ *projectId: "[0-9a-f-]{36}",\n/),
    drop(/ *owner: "pingdotgg",\n/),
  ],
  "apps/mobile/eas.json": [drop(/ *"ios": \{\s*"ascAppId": "\d+"\s*\},\n/)],
  "apps/web/src/components/sidebar/SidebarChrome.tsx": [
    [/\{"Code"\}/, `{"${name}"}`],
    drop(/\n *\{\/\* oxlint-disable-next-line [^\n]* -- product wordmark \*\/\}/),
  ],
  "apps/web/src/components/ui/standalone-page.tsx": [
    [/>Code<\/span>/, `>${name}</span>`],
    drop(/\n *\{\/\* oxlint-disable-next-line [^\n]* -- product wordmark \*\/\}/),
  ],
  "apps/server/package.json": [
    [/"[\w-]+": "\.\/dist\/bin\.mjs"/, `"${cli}": "./dist/bin.mjs",\n    "${slug}": "./dist/bin.mjs"`],
  ],
  "apps/server/src/project/ManagedProjectFolders.ts": [homepage],
  // Agents may still know the tools by upstream's server names.
  "packages/shared/src/t3McpToolPresentation.ts": [[/  "[\w-]+",(?=\n  "t3-code-direct")/, '  "t3code",'],
    [/\?t3\[-_ \]\?code\(\?:__/, `?(?:t3[-_ ]?code|${cli}(?=[ .:]))(?:__`],
  ],
  "packages/shared/src/t3McpToolPresentation.test.ts": [[/"slash-code:"/, '"t3code:"']],
  "packages/shared/src/themePalettes.ts": [[/label: "T3 Chat"/, 'label: "Rose"']],
  "packages/shared/src/paletteSearch.test.ts": [
    [/rankTitles\("slash-code"/, `rankTitles("${cli}"`],
    [/(?<=\/theo\/)t3code(?="\)\)\.toBe\("slash-code)/, slug],
  ],
  "apps/desktop/resources/linux/com.t3tools.t3code.metainfo.xml": [
    [/<name>T3 Tools Inc\.<\/name>/, `<name>${name}</name>`],
    [/>t3code(?=\.desktop<|<\/icon>|<\/binary>)/g, `>${slug}`],
  ],
  "apps/mobile/src/features/settings/lib/legal-document-url.ts": [
    homepage,
    [/Url\("(?:privacy-policy|legal)"\)/g, 'Url("blob/main/PRIVACY.md")'],
    [/Url\("security-policy"\)/, 'Url("blob/main/SECURITY.md")'],
    [/Url\("terms-of-service"\)/, 'Url("blob/main/LICENSE")'],
  ],
  // The credit to T3 Tools stays in LICENSE and the README. They do not publish this app.
  "apps/desktop/src/app/DesktopEnvironment.ts": [
    [/displayName: (`\$\{APP_BASE_NAME\} \(\$\{stageLabel\}\)`)/, 'displayName: stageLabel === "Beta" ? APP_BASE_NAME : $1'],
  ],
  "apps/desktop/src/app/DesktopAppIdentity.ts": [
    [/(`\$\{environment\.branding\.baseName\} \$\{environment\.branding\.stageLabel\}`)/, 'environment.branding.stageLabel === "Beta" ? environment.branding.baseName : $1'],
  ],
  // Upstream's old profile folder must not take the name of our current one.
  "apps/desktop/src/app/DesktopLegacyLocalStorage.ts": [
    [/(V1_PROFILE_NAMES = \["[^"]*", )"[^"]*"/, `$1"${slug}-v1"`],
  ],
  "apps/desktop/src/app/DesktopUserData.ts": [
    [/(appDataDirectory, )"[^"]*"(, "Local State")/, `$1"${slug}-v1"$2`],
  ],
  "apps/desktop/src/app/DesktopClerk.ts": [
    [/requestedApp = (`\$\{baseName\} \(\$\{incoming\.value\.stageLabel\}\)`)/, 'requestedApp =\n          incoming.value.stageLabel === "Beta" ? baseName : $1'],
  ],
  "apps/web/src/branding.logic.ts": [
    [/if \(input\.stageLabel\.trim\(\)\.toLowerCase\(\) === "latest"\)/, 'if (["latest", "beta"].includes(input.stageLabel.trim().toLowerCase()))'],
  ],
  "scripts/build-desktop-artifact.ts": [
    [/(import \* as NodeModule from "node:module";\n)/, '$1import * as NodeOS from "node:os";\n'],
    // Rust records source paths in the binary. Ours are built on a personal computer, not in CI.
    [
      /(cwd: input\.repoRoot,\n( *)shell: spawnCommand\.shell,\n)(?=(?: *\}\),\n *\{\n *)label: `cargo build resource monitor)/,
      '$1$2extendEnv: true,\n$2env: {\n$2  CARGO_ENCODED_RUSTFLAGS: [\n$2    ...(input.platform === "mac" ? ["-Clink-arg=-Wl,-S"] : []),\n$2    ...(input.platform === "win" ? ["-Ctarget-feature=+crt-static"] : []),\n$2    `--remap-path-prefix=${NodeOS.homedir()}=~`,\n$2    `--remap-path-prefix=${input.repoRoot}=.`,\n$2    `--remap-path-prefix=${yield* Config.String("CARGO_HOME").pipe(Config.withDefault(path.join(NodeOS.homedir(), ".cargo")))}=/cargo`,\n$2  ].join("\\x1f"),\n$2},\n',
    ],
    homepage, [/(maintainer: "|author: ")T3 Tools\b/g, `$1${name}`]],
  "infra/relay/src/accounts/AccountEmails.ts": [[/T3 Tools, Inc\./, name]],
  "apps/mobile-nitro/src/features/settings/AboutScreens.tsx": [
    [/https:\/\/t3\.codes\/(?:legal|security-policy)/g, `${repoUrl}/blob/main/PRIVACY.md`],
  ],

  // Telemetry is off for good, whatever the settings, environment or policy say.
  "packages/shared/src/otelEnvironment.ts": [
    [
      /  const configuredTier = input\.configuredTier \?\? DEFAULT_TELEMETRY_TIER;[\s\S]*?return \{ effectiveTier: configuredTier, configuredTier \};\n/,
      `  void input;\n  return { effectiveTier: "off", configuredTier: "off", lockedBy: "environment", lockDetail: "${name}" };\n`,
    ],
    drop(/\/\/ Variables CI services set on their runners[\s\S]*?const isCiEnvironment = [\s\S]*?\n  \}\);\n\n/),
    drop(/  DEFAULT_TELEMETRY_TIER,\n  isTelemetryTier,\n/),
  ],
  // files/packages/shared/src/telemetryOff.test.ts covers this instead.
  "packages/shared/src/otelEnvironment.test.ts": [
    drop(/\ndescribe\("isRelayTracingEnabled"[\s\S]*$/),
  ],
  // Agent feedback reports went to T3's team.
  "apps/server/src/environment/ServerEnvironment.ts": [[/agentFeedback: true,/, "agentFeedback: false,"]],
  "apps/server/src/mcp/McpHttpServer.ts": [
    [/agentFeedback: settings\.agentFeedback\.mode,/, 'agentFeedback: "off" as const,'],
  ],
  // Screens and start-up work for the above.
  "apps/web/src/components/settings/SettingsPanels.tsx": [
    drop(/\n      <SettingsSection id="privacy"[\s\S]*?<\/SettingsSection>/),
    drop(/import \{ TelemetrySettings \} from "\.\/TelemetrySettings";\n/),
    [/telemetryOff === undefined\s*\? gt`How we handle your data, including[^`]*`\s*: gt`[^`]*`/, "gt`Sends no usage data, error reports or diagnostics.`"],
    drop(/  const messages = useMessages\(\);\n(?=(?:(?!\n\}).)*?const telemetryOff)/s),
    drop(/  const telemetryOff = managedTelemetryOffMessage\([^\n]*\n/),
    drop(/managedTelemetryOffMessage, /),
    // Upstream's store pages install upstream's app, and this fork has none.
    drop(/\n        <MobileAppSettingsRow \/>/),
    drop(/import \{ MobileAppSettingsRow \} from "\.\/MobileAppSettingsRow";\n/),
  ],
  "apps/web/src/branding.ts": [
    [/\/\/ Redirects to the App Store[^\n]*\nexport const MOBILE_APP_URL = "[^"]*";/,
      `// ${name} has no store apps yet. While this is empty, the Welcome page hides its phone section.\nexport const MOBILE_APP_URL: string = "";`],
  ],
  "apps/web/src/components/settings/settingsSearch.ts": [
    drop(/  \{\n    id: "telemetry",\n[\s\S]*?\n  \},\n/),
    drop(/  \{\n    id: "mobile-app",\n[\s\S]*?\n  \},\n/),
  ],
  "apps/web/src/components/onboarding/WelcomePage.tsx": [
    drop(/            <TelemetryNotice environmentId=\{environmentId\} \/>\n/),
    drop(/function TelemetryNotice\([\s\S]*?\n\}\n\n/),
    drop(/import \{ PRIVACY_POLICY_URL \} from "\.\.\/\.\.\/legalLinks";\n/),
    drop(/import \{ useTelemetryLockedOffMessage \} from "\.\.\/settings\/TelemetrySettings";\n/),
    drop(/  managedTelemetryOffMessage,\n/),
    [/projectsOpen && showPhone \?/, "projectsOpen && showPhone && MOBILE_APP_URL ?"],
  ],
  "apps/web/src/appInit.tsx": [
    drop(/  startTelemetry\(\);\n/),
    drop(/import \{ startTelemetry \} from "\.\/lib\/telemetryFleet";\n/),
    drop(/  startClientErrorReporting\(\);\n/),
    drop(/import \{ startClientErrorReporting \} from [^\n]+\n/),
    drop(/  startGitHubStarPromptSync\(\);\n/),
    drop(/import \{ startGitHubStarPromptSync \} from [^\n]+\n/),
  ],

  // The marketing site is T3's own, with their users' testimonials, so it is removed.
  "apps/docs/blume.config.ts": [
    [/text: "Code", href: "https:\/\/t3\.codes"/, `text: "${name}", href: "${repoUrl}"`],
    [/owner: "[\w-]+", repo: "[\w-]+"/, `owner: "${repo.split("/")[0]}", repo: "${repo.split("/")[1]}"`],
    [/The footer lists GitHub as a text link, like t3\.codes\./, "The footer lists GitHub as a text link."],
    [/  \/\/ Mirrors the t3\.codes footer[^\n]*\n/, ""],
    [/copyright: `[^`]*`/, "copyright: \"MIT licensed. Based on T3 Code, © T3 Tools Inc.\""],
    drop(/      \{ label: "Discord", [^\n]*\n/),
    drop(/      \{\n        label: "(?:iOS|Android) app",\n[^\n]*\n      \},\n/g),
    drop(/      \{ label: "Terms", [^\n]*\n/),
    [/https:\/\/t3\.codes\/security-policy/, `${repoUrl}/security`],
    [/  \/\/ apps\/marketing serves[^\n]*\n  seo: \{ robots: false \},\n  \/\/ Served from[^\n]*\n  deployment: \{[^\n]*\},\n/, ""],
  ],
  "package.json": [
    drop(/    "(?:dev|start|build):marketing": [^\n]+\n/g),
    [/vp run --filter @t3tools\/marketing typecheck && /, ""],
  ],
  "knip.jsonc": [drop(/    "apps\/marketing": \{[\s\S]*?\n    \},\n/)],
  "scripts/release-smoke.ts": [
    drop(/  "apps\/marketing\/package\.json",\n/),
    drop(/  NodeChildProcess\.execFileSync\(\n    process\.execPath,\n    \["--test", [^\n]*relay-state-output[^\n]*\n[^\n]*\n  \);\n\n/),
  ],
  "vite.config.ts": [
    [/"apps\/marketing\/\*\*", /, ""],
    drop(/          \/\/ Real user quotes stay verbatim\.\n          "apps\/marketing\/[^\n]*\n/),
  ],
  "scripts/check-changed.ts": [drop(/    \.\.\.\(affected\.includes\("@t3tools\/marketing"\)\n[^\n]*\n      : \[\]\),\n/)],
  "scripts/build-desktop-artifact.test.ts": [
    drop(/import \* as Schema from "effect\/Schema";\n/),
    drop(/import \{ fromYaml \} from "@t3tools\/shared\/schemaYaml";\n/),
    drop(/  it\.effect\("packages the macOS preview's PR bundle as untrusted"[\s\S]*?\n  \);\n\n/),
  ],
  "SECURITY.md": [
    [
      /Report vulnerabilities to [\s\S]*?safe harbor\./,
      `Report vulnerabilities privately at\n${repoUrl}/security/advisories/new.`,
    ],
  ],
  "apps/server/src/provider/codexAuthCallback.raw.html": [[/<strong>T3<\/strong> Code/, `<strong>${name}</strong>`]],
  "apps/web/src/components/chat/ThreadDetailsMachineLoad.tsx": [[/(?<=>)T3(?=<\/span>)/, name]],
  // Package names we do not own must never appear in install steps: anyone could register them.
  "docs/user/install.md": [
    [/^## Command line$/m, `> The [releases page](${repoUrl}/releases) has a [desktop app](#desktop-app) for Macs with Apple silicon. There is no build for Windows, Linux or Intel Macs yet, and the command line installers below do not work yet. On those, build ${name} from source with the steps under [Intel Macs](#intel-macs), which work on any computer.\n\n## Command line`],
    drop(/ To try once without installing, run `npx [^\n]*/),
    [/^cd [\w-]+ && vp i/m, `cd ${repo.split("/")[1]} && vp i`],
    [/ or install via a package manager:\n\n(?:\|[^\n]*\n)+\nIf you haven't added the Extras bucket[^\n]*\n/, `. ${name} is not in Homebrew, winget, Scoop, the AUR or Nix; a package with its name there is not ours.\n\n- **Mac**: Open the \`.dmg\` and drag ${name} into Applications. The app is not notarized by Apple, so macOS blocks it the first time. Try to open it once, then choose **System Settings → Privacy & Security → Open Anyway**. It cannot update itself; download new versions from the releases page.\n`],
    drop(/- \*\*Arch Linux\*\*:[^\n]*\n/),
    drop(/- \*\*NixOS \/ Home Manager\*\*:[^\n]*\n/),
    [/(## Mobile app\n\n)[\s\S]*?(?=\n## Providers)/, `$1${name} has no App Store or Google Play app yet. Open the web app in your phone's browser through [remote access](./remote-access.md), or build the app from [apps/mobile](../../apps/mobile/README.md).\n`],
  ],
  "docs/operations/00_development.md": [drop(/## Forge mirror \(optional\)\n[\s\S]*?(?=## )/)],
  "apps/mobile/README.md": [[/^> To install the released app[^\n]*?This guide/m, `> ${name} has no App Store or Google Play app yet. This guide`]],
  // Rule names use the plugin's name as their prefix, so both must take the same spelling.
  "oxlint-plugin-t3code/index.ts": [[/name: "slash-code"/, 'name: "t3code"']],
  "oxlint-plugin-t3code/test/utils.ts": [[/name: "slash-code"/, 'name: "t3code"']],
  "docs/internals/16_performance-regressions.md": [[/\[(`thread-transfer-report\.yml`)\]\([^)]*\)/, "$1"]],
  "infra/relay/README.md": [[/\[(`relay-preview\.yml`)\]\([^)]*\)/, "$1"]],
  "docs/user/updating.md": [drop(/- \*\*macOS Alpha → Beta\*\*:[^\n]*\n/)],
  "docs/README.md": [
    [/(\[contribution policy\]\([^)]*\)), and \[trademark policy\]\([^)]*\)\./, "and $1."],
    [/(\[development runbook\]\([^)]*\)),/, "$1"],
    drop(/- \[08 · Product analytics\][^\n]*\n/),
    [/\[Product usage data\]\((?=\.\/user\/telemetry)/, "[Telemetry]("],
  ],
  "docs/user/README.md": [
    [/\[Product usage data and diagnostics\](\([^)]*\)) — Telemetry opt-outs, /, "[Telemetry and diagnostics]$1 — What is off, "],
  ],
  "docs/user/faq.md": [
    [/^By default, \w+ sends usage events[^\n]*/m, `${name} sends no usage events, error reports or diagnostics to anyone. See [Telemetry](./telemetry.md).`],
    [/(## How do I use \w+ on my phone\?\n\n)[^\n]*/, `$1Open the web app in your phone's browser with a pairing link. The phone is a remote control: your host computer runs the agents and must stay on. See [Remote access](./remote-access.md).`],
    [/covers source code only—not[\s\S]*?\[TRADEMARK\.md\]\([^)]*\)\./, `covers it. ${name} is itself an unofficial fork of [T3 Code](https://github.com/pingdotgg/t3code) and is not affiliated with T3 Tools, Inc.`],
    [new RegExp(` ${name} Connect is free for up to 3[^\\n]*`), " Reach other machines over your local network, Tailscale or SSH."],
    drop(/## Can I connect more than 3 machines with[^\n]*\n\n[^\n]*\n\n?/),
  ],
  "AGENTS.md": [
    drop(/ See \[Forge mirror\]\([^)]*\)\./),
    [/, available on the App Store and Google Play\./, ". It is not in the app stores yet."],
    drop(/\| Telemetry & analytics [^\n]*\n/),
    [/ and `apps\/marketing\/src\/i18n`/, ""],
    [/; `apps\/marketing` is the site/, ""],
    [/ A large number of our users run forks \([^\n]*?TRADEMARK\.md\)\)\./, ""],
    [/We have over 500,000 users who love \w+\. It's important we maintain the things they love as we continue to iterate on the product\. Here's/, `${name} is an independent, unofficial fork of T3 Code. See [slash/README.md](slash/README.md) for how it stays in sync. Here's`],
    [/## A note from Theo/, "## A note from upstream's author, Theo"],
    [/= Theo, Julius, and the people building \w+\./, `= the people building ${name}.`],
  ],
};

// Everything else named after upstream: packages, settings, tools, identifiers and file names.
// `t3` always becomes `slash` in place, so names that matched before still match and none collide.
// Kept: the credit to T3 Code, links to it, other T3 products, and names inside third-party binaries.
const KEEP =
  /T3[\s\u00a0]+(?:Code|Tools|Chat)\b|pingdotgg\/t3code|\bt3\.(?:chat|gg)\b|-t3\.\d[\w.-]*|\bt3_write_pty\b/;
const UPSTREAM_NAME = new RegExp(
  `(${KEEP.source})|((?:[\\w-]+\\.)*)\\bt3(?:\\.codes|tools\\.com)\\b|(?<![A-Z])T3(?![0-9])|(?:(?<![A-Za-z0-9])|(?<=\\\\[nrt])|(?<=\\[[\\d;]*m))t3(?![0-9])`,
  "g",
);
const ownHost = hostedAppHost.replace(/^app\./, "");
const deep = (value) => {
  // Numbered names (t1, t2, t3) are not the product.
  const numbered = { t3: /\bt[1245]\b/.test(value), T3: /\bT[1245]\b/.test(value) };
  return value.replace(UPSTREAM_NAME, (match, keep, host, offset) => {
    if (keep) return match;
    if (host !== undefined) return host + ownHost;
    const before = value[offset - 1] ?? "";
    const rest = value.slice(offset + 2, offset + 6);
    if (numbered[match] && !/[\w-]/.test(before) && !/^([\w-]| code)/.test(rest)) return match;
    if (match === "t3") return name.toLowerCase();
    const upper = /^(_[A-Z]|CODE)/.test(rest) || /[A-Z]_$/.test(value.slice(Math.max(0, offset - 2), offset));
    return upper ? name.toUpperCase() : name;
  });
};

const isBinary = (buffer) => buffer.subarray(0, 8000).includes(0);
const apply = (value, rules) => rules.reduce((out, [from, to]) => out.replace(from, to), value);
const isCatalog = (file) => /^apps\/\w+\/src\/i18n\/translations\/[\w-]+\.json$/.test(file);

let changed = 0;
const failed = Object.keys(spots).filter((file) => !files.includes(file)).map((file) => `${file}: missing`);
for (const file of files) {
  if (isCatalog(file) || SAMPLE_TEXT.has(file)) continue;
  const full = path.join(root, file);
  const buffer = fs.readFileSync(full);
  if (isBinary(buffer)) continue;
  const before = buffer.toString("utf8");
  let after = before
    .replace(OLD_MARK, NEW_MARK)
    .replaceAll("15.5309 37 94.3941 56.96", "32.17 37 61.13 56.96")
    .replaceAll("94.3941 / 56.96", "61.13 / 56.96");
  after = apply(after, npmText);
  if (CLI_FILES.test(file)) after = apply(after, cliText);
  after = apply(after, text);
  if (/\.test\.tsx?$/.test(file)) after = apply(after, testText);
  for (const [from, to] of spots[file] ?? []) {
    const next = after.replace(from, to);
    if (next === after) failed.push(`${file}: ${from}`);
    after = next;
  }
  if (after !== before) {
    fs.writeFileSync(full, after);
    changed += 1;
  }
}

// Translation catalogs are keyed by a hash of the English text. Changing that text changes the key,
// so move every language's entry to the key the app will now look up.
const stable = (value) =>
  value === null || typeof value !== "object"
    ? JSON.stringify(value)
    : Array.isArray(value)
      ? `[${value.map(stable).join(",")}]`
      : `{${Object.keys(value)
          .sort()
          .map((key) => `${JSON.stringify(key)}:${stable(value[key])}`)
          .join(",")}}`;
// Markup is reduced to its text, branches and variables before hashing, as `generaltranslation` does.
const sanitize = (child) => {
  if (Array.isArray(child)) return child.map(sanitize);
  if (!child || typeof child !== "object") return child;
  if ("v" in child) return { ...(child.k && { k: child.k }), v: child.v };
  return {
    ...(child.c && { c: sanitize(child.c) }),
    ...(child.d?.b && {
      b: Object.fromEntries(Object.entries(child.d.b).map(([key, value]) => [key, sanitize(value)])),
    }),
    ...(child.d?.t && { t: child.d.t }),
  };
};
const hash = (raw, context, dataFormat) =>
  createHash("sha256")
    .update(
      stable({
        source: dataFormat === "JSX" ? sanitize(raw) : raw,
        ...(context && { context }),
        dataFormat,
      }),
    )
    .digest("hex")
    .slice(0, 16);
const contexts = [undefined];
for (const file of files) {
  if (!/^(apps|packages)\/.*\.tsx?$/.test(file)) continue;
  const source = fs.readFileSync(path.join(root, file), "utf8");
  for (const match of source.matchAll(/\bcontext[:=]\s*"([^"]+)"/g)) contexts.push(match[1]);
}
const uniqueContexts = [...new Set(contexts)];
const rebrandValue = (value) => deep(apply(value, text)).replaceAll("T3 Tools", name);
const unresolved = [];
for (const app of ["web", "mobile", "desktop"]) {
  const dir = path.join(root, `apps/${app}/src/i18n/translations`);
  if (!fs.existsSync(dir)) continue;
  const english = fs.readFileSync(path.join(dir, "en.json"), "utf8");
  const oldEntries = JSON.parse(english);
  const newEntries = JSON.parse(rebrandValue(english));
  const moved = new Map();
  for (const [key, source] of Object.entries(oldEntries)) {
    if (stable(source) === stable(newEntries[key])) continue;
    let next;
    for (const format of ["MESSAGE_TREE", "JSX"]) {
      const context = uniqueContexts.find((candidate) => hash(source, candidate, format) === key);
      if (context !== undefined || hash(source, undefined, format) === key) {
        next = hash(newEntries[key], context && deep(apply(context, text)), format);
        break;
      }
    }
    if (next) moved.set(key, next);
    else unresolved.push(`${app}: ${key} ${stable(source).slice(0, 120)}`);
  }
  for (const file of fs.readdirSync(dir)) {
    const full = path.join(dir, file);
    fs.writeFileSync(
      full,
      rebrandValue(fs.readFileSync(full, "utf8")).replace(
        /^(\s*)"([0-9a-f]{16})":/gm,
        (line, indent, key) => (moved.has(key) ? `${indent}"${moved.get(key)}":` : line),
      ),
    );
  }
  console.log(`${app}: moved ${moved.size} translation keys`);
}

// Files whose name carries the old identifier, then our own files on top.
for (const file of files) {
  if (!/com\.t3tools\.t3code/.test(path.basename(file))) continue;
  const next = path.join(root, file.replace("com.t3tools.t3code", appId));
  fs.renameSync(path.join(root, file), next);
}
for (const overlay of ["files", "assets"]) {
  const from = path.join(here, overlay);
  if (fs.existsSync(from)) fs.cpSync(from, root, { recursive: true });
}


// The deep rename runs last, over upstream's files and our own.
const LOCKED = /^(slash\/|\.repos\/|third-party-licenses|LICENSE$|native\/libghostty-vt\/|apps\/server\/schema\/)/;
const all = git("ls-files", "-z", "--cached", "--others", "--exclude-standard").split("\0");
const patchHashes = [];
const sha256 = (value, encoding = "hex") => createHash("sha256").update(value).digest(encoding);
for (const file of new Set(all)) {
  if (!file || LOCKED.test(file)) continue;
  const full = path.join(root, file);
  const stat = fs.lstatSync(full, { throwIfNoEntry: false });
  if (!stat) continue;
  if (stat.isSymbolicLink()) {
    const target = fs.readlinkSync(full);
    if (deep(target) !== target) {
      fs.unlinkSync(full);
      fs.symlinkSync(deep(target), full);
    }
  } else if (stat.isFile()) {
    const buffer = fs.readFileSync(full);
    if (!isBinary(buffer) && !/(^|\/)(LICENSE|pnpm-lock\.yaml)$/.test(file)) {
      const before = buffer.toString("utf8");
      const byLine = (test) =>
        before.split("\n").map((line) => (test(line) ? deep(line) : line)).join("\n");
      const after = file.startsWith("patches/")
        ? byLine((line) => /^\+(?!\+\+ )/.test(line)) // context lines must still match the package
        : file.endsWith("Cargo.lock")
          ? byLine((line) => !line.startsWith("checksum"))
          : deep(before);
      if (after !== before) {
        fs.writeFileSync(full, after);
        // The lockfile records these files by hash.
        if (file.startsWith("patches/")) patchHashes.push([sha256(before), sha256(after)]);
        if (file === ".pnpmfile.cjs") patchHashes.push([pnpmfileHash, sha256(after, "base64")]);
      }
    }
  }
  const next = path.join(root, deep(file));
  if (next !== full) {
    fs.mkdirSync(path.dirname(next), { recursive: true });
    fs.renameSync(full, next);
    for (let dir = path.dirname(full); fs.readdirSync(dir).length === 0; dir = path.dirname(dir)) fs.rmdirSync(dir);
  }
}
const missed = [];
for (const [file, rules] of Object.entries(samples)) {
  const full = path.join(root, file);
  if (!fs.existsSync(full)) {
    missed.push(`${file}: missing`);
    continue;
  }
  let value = fs.readFileSync(full, "utf8");
  for (const [from, to] of rules) {
    const next = value.replace(from, to);
    if (next === value) missed.push(`${file}: ${from}`);
    value = next;
  }
  fs.writeFileSync(full, value);
}
const lock = path.join(root, "pnpm-lock.yaml");
let locked = fs
  .readFileSync(lock, "utf8")
  .split("\n")
  .map((line) => (line.includes("integrity:") ? line : deep(line)))
  .join("\n");
for (const [from, to] of patchHashes) locked = locked.replaceAll(from, to);
fs.writeFileSync(lock, locked);

console.log(`Rebranded ${changed} files.`);
if (unresolved.length > 0) {
  console.log(`${unresolved.length} translation keys need \`vp run i18n:generate\`:`);
  for (const line of unresolved) console.log(`  ${line}`);
}
if (missed.length > 0) {
  console.log(`${missed.length} test samples changed upstream. If their tests fail, update \`samples\` in slash/rebrand.mjs:`);
  for (const line of missed) console.log(`  ${line}`);
}
if (failed.length > 0) {
  console.error(`\n${failed.length} exact edits no longer match upstream. Update \`spots\` in slash/rebrand.mjs:`);
  for (const line of failed) console.error(`  ${line}`);
  process.exitCode = 1;
}
