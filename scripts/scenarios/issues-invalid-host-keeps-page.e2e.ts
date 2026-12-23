import { expect } from "e2e";

import { test, WEB } from "./slash.ts";

test("An invalid host filter keeps the Issues page open", WEB, async ({ slash, app, browser }) => {
  await slash.project("demo");
  await slash.open("/issues?host=true");

  await app.screenshot("issues-invalid-host");
  await expect(browser.locator("h1")).toHaveText("Issues");
});
