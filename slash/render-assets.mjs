#!/usr/bin/env node
// Renders slash/assets from the mark below. macOS only (uses sips). Run after changing the logo,
// then run slash/rebrand.mjs to copy the results into place.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const out = path.join(import.meta.dirname, "assets");
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "slash-assets-"));
const MARK = "M236 92h92L172 420H80zM290 344h142v76H254z";
const VARIANTS = {
  prod: { bg: "#0B0B0C", fg: "#FAFAF9", prefix: "t3-black", app: "black" },
  nightly: { bg: "#4F46E5", fg: "#FFFFFF", prefix: "nightly", app: "nightly" },
  dev: { bg: "#EA580C", fg: "#FFFFFF", prefix: "blueprint", app: "blueprint" },
};

const markPath = (fg, scale, cx = 512, cy = 512) =>
  `<path fill="${fg}" transform="translate(${cx} ${cy}) scale(${scale}) translate(-256 -256)" d="${MARK}"/>`;
const svg = (body, w = 1024, h = 1024) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`;
const rounded = ({ bg, fg }) => svg(`<rect width="1024" height="1024" rx="228" fill="${bg}"/>${markPath(fg, 1.36)}`);
const square = ({ bg, fg }) => svg(`<rect width="1024" height="1024" fill="${bg}"/>${markPath(fg, 1.36)}`);
// Classic macOS safe area: an 824px body inset 100px.
const macos = ({ bg, fg }) =>
  svg(`<rect x="100" y="100" width="824" height="824" rx="185" fill="${bg}"/>${markPath(fg, 1.09)}`);
// Small sizes get a larger mark so it stays legible.
const small = ({ bg, fg }) => svg(`<rect width="1024" height="1024" rx="200" fill="${bg}"/>${markPath(fg, 1.9)}`);

let counter = 0;
function png(source, width, height = width) {
  const input = path.join(tmp, `${(counter += 1)}.svg`);
  const output = input.replace(".svg", ".png");
  fs.writeFileSync(input, source);
  execFileSync("sips", ["-s", "format", "png", "-z", `${height}`, `${width}`, input, "--out", output], { stdio: "ignore" });
  return fs.readFileSync(output);
}
function write(file, data) {
  const full = path.join(out, file);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, data);
}
function ico(variant) {
  const sizes = [16, 24, 32, 48, 64, 128, 256];
  const images = sizes.map((size) => png(size <= 32 ? small(variant) : rounded(variant), size));
  const header = Buffer.alloc(6 + 16 * sizes.length);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(sizes.length, 4);
  let offset = header.length;
  sizes.forEach((size, index) => {
    const at = 6 + index * 16;
    header[at] = size === 256 ? 0 : size;
    header[at + 1] = header[at];
    header.writeUInt16LE(1, at + 4);
    header.writeUInt16LE(32, at + 6);
    header.writeUInt32LE(images[index].length, at + 8);
    header.writeUInt32LE(offset, at + 12);
    offset += images[index].length;
  });
  return Buffer.concat([header, ...images]);
}

for (const [dir, variant] of Object.entries(VARIANTS)) {
  const icon = ico(variant);
  const web = {
    "favicon.ico": icon,
    "favicon-16x16.png": png(small(variant), 16),
    "favicon-32x32.png": png(small(variant), 32),
    "apple-touch-icon.png": png(square(variant), 180),
    "icon-192x192.png": png(rounded(variant), 192),
    "icon-512x512.png": png(rounded(variant), 512),
  };
  for (const [name, data] of Object.entries(web)) {
    const source = name.replace("apple-touch-icon.png", "apple-touch-180.png");
    write(`assets/${dir}/${variant.prefix}-web-${source}`, data);
    // Upstream ships the development set in apps/web/public and swaps it at build time.
    if (dir === "dev") write(`apps/web/public/${name}`, data);
  }
  write(`assets/${dir}/${variant.app}-ios-1024.png`, png(square(variant), 1024));
  write(`assets/${dir}/${variant.app}-macos-1024.png`, png(macos(variant), 1024));
  write(`assets/${dir}/${variant.app}-universal-1024.png`, png(rounded(variant), 1024));
  write(`assets/${dir}/${dir === "prod" ? "t3-black" : variant.app}-windows.ico`, icon);
  // Icon Composer project: one flat fill and the mark.
  const [r, g, b] = [1, 3, 5].map((at) => (Number.parseInt(variant.bg.slice(at, at + 2), 16) / 255).toFixed(5));
  write(
    `assets/${dir}/app-icon.icon/icon.json`,
    `${JSON.stringify(
      {
        fill: { solid: `srgb:${r},${g},${b},1.00000` },
        groups: [
          {
            layers: [{ "image-name": "text.svg", name: "Mark", position: { scale: 8.5, "translation-in-points": [0, 0] } }],
            shadow: { kind: "neutral", opacity: 0.5 },
            translucency: { enabled: true, value: 0.2 },
          },
        ],
        "supported-platforms": { circles: ["watchOS"], squares: "shared" },
      },
      null,
      2,
    )}\n`,
  );
  const plain = `<svg width="128" height="128" viewBox="0 0 128 128" xmlns="http://www.w3.org/2000/svg"><path fill="${variant.bg}" d="M0 0h128v128H0z"/></svg>\n`;
  const empty = `<svg width="128" height="128" viewBox="0 0 128 128" xmlns="http://www.w3.org/2000/svg"/>\n`;
  if (dir !== "prod") write(`assets/${dir}/app-icon.icon/Assets/background.svg`, plain);
  if (dir === "dev") write(`assets/dev/app-icon.icon/Assets/annotations.svg`, empty);
  if (dir === "nightly")
    for (const cloud of ["upper-right", "lower-left"]) write(`assets/nightly/app-icon.icon/Assets/cloud-${cloud}.svg`, empty);
}

const { prod } = VARIANTS;
write("assets/prod/logo.svg", svg(`<rect width="128" height="128" rx="28" fill="${prod.bg}"/>${markPath(prod.fg, 0.17, 64, 64)}`, 128, 128));
write("apps/docs/public/apple-touch-icon.png", png(square(prod), 180));
write("apps/docs/public/favicon.ico", ico(prod));

// Mobile: Android keeps art inside the central 72/108 of the canvas.
const clear = (fg, scale) => svg(markPath(fg, scale));
for (const file of ["android-icon-foreground", "android-icon-mark"]) write(`apps/mobile/assets/${file}.png`, png(clear("#FFFFFF", 1), 432));
write("apps/mobile-nitro/android/app/src/main/res/drawable-nodpi/ic_launcher_foreground.png", png(clear("#FFFFFF", 1), 432));
write("apps/mobile/assets/android-notification-icon.png", png(clear("#FFFFFF", 2.4), 96));
for (const dir of ["dev", "nightly"])
  write(`apps/mobile/assets/android-icon-background-${dir}.png`, png(svg(`<rect width="1024" height="1024" fill="${VARIANTS[dir].bg}"/>`), 432));
const welcome = (fg) => png(svg(markPath(fg, 0.9, 210, 162), 420, 324), 420, 324);
write("apps/mobile/assets/welcome-motion/mark.png", welcome("#FFFFFF"));
write("apps/mobile/assets/welcome-motion/light/mark.png", welcome("#0B0B0C"));
const splash = (bg, fg) => svg(`<rect width="1920" height="1140" fill="${bg}"/>${markPath(fg, 0.7, 960, 520)}`, 1920, 1140);
write("apps/mobile/assets/splash/welcome-dark.png", png(splash("#0B0B0C", "#FAFAF9"), 1920, 1140));
write("apps/mobile/assets/splash/welcome-light.png", png(splash("#FAFAF9", "#0B0B0C"), 1920, 1140));
const poster = path.join(tmp, "poster.png");
fs.writeFileSync(poster, png(splash("#0B0B0C", "#FAFAF9"), 1920, 1140));
execFileSync("sips", ["-s", "format", "jpeg", poster, "--out", path.join(out, "apps/mobile/assets/welcome.jpg")], { stdio: "ignore" });
fs.rmSync(tmp, { recursive: true });
console.log("Rendered slash/assets.");
