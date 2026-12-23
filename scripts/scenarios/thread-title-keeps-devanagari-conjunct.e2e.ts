import { expect } from "e2e";

import { test, WEB } from "./slash.ts";

test(
  "An automatic thread title keeps a Devanagari conjunct intact",
  WEB,
  async ({ slash, app, screen }) => {
    await slash.project("demo");
    await slash.open();

    const prefix = "Please review the changes we made in the module";
    const composer = screen.getByRole("textbox");
    await composer.fill(`${prefix} क्षमा before publishing the release notes`);
    await composer.press("Enter");

    const title = screen.getByRole("heading", new RegExp(`^${prefix}`));
    await title.waitFor();
    await app.screenshot("first-message-title");
    expect(await title.textContent()).toBe(`${prefix}...`);
  },
);
