import * as NodeFS from "node:fs";
import * as NodePath from "node:path";

import { defineConfig } from "blume";

const DOCS_ROOT = NodePath.resolve(import.meta.dirname, "../../docs/user");

// The sidebar follows the "Documentation index" section of README.md.
function sidebarFromReadme() {
  const readme = NodeFS.readFileSync(NodePath.join(DOCS_ROOT, "README.md"), "utf8");
  const groups: { label: string; items: string[] }[] = [];
  let inIndex = false;
  for (const rawLine of readme.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (/^##\s+Documentation index$/i.test(line)) {
      inIndex = true;
      continue;
    }
    if (!inIndex) continue;
    if (/^##\s/.test(line)) break;
    const heading = /^###\s+(.+)$/.exec(line);
    if (heading?.[1]) {
      groups.push({ label: heading[1], items: [] });
      continue;
    }
    const slug = /^-\s+\[[^\]]+\]\(\.\/([^)#]+)\.md/.exec(line)?.[1];
    if (slug) groups.at(-1)?.items.push(`/${slug}`);
  }
  return ["/", ...groups];
}

export default defineConfig({
  title: "Slash Docs",
  description:
    "How to install, use, and run Slash, the open-source control plane for coding agents.",
  logo: { image: "/logo.svg", text: "Slash", href: "https://github.com/gazarrillo/slash-code" },
  github: { owner: "gazarrillo", repo: "slash-code", dir: "apps/docs" },
  theme: { mode: "dark", toggle: false },
  content: { root: DOCS_ROOT },
  navigation: {
    sidebar: sidebarFromReadme(),
    actions: [{ href: "https://github.com/gazarrillo/slash-code/releases", label: "Download" }],
    // The footer lists GitHub as a text link.
    repo: false,
  },
  footer: {
    copyright: "MIT licensed. Based on T3 Code, © T3 Tools Inc.",
    links: [
      { label: "GitHub", href: "https://github.com/gazarrillo/slash-code" },
      { label: "Download", href: "https://github.com/gazarrillo/slash-code/releases" },
      { label: "Privacy", href: "https://github.com/gazarrillo/slash-code/blob/main/PRIVACY.md" },
      { label: "Security", href: "https://github.com/gazarrillo/slash-code/security" },
    ],
  },
  ai: { openInChat: false },
  feedback: false,
});
