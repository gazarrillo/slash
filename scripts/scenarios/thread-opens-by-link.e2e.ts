import { expect } from "e2e";

import { test, WEB } from "./slash.ts";

test(
  "A seeded thread opens by its link and shows its history",
  WEB,
  async ({ slash, app, screen }) => {
    const project = await slash.project("demo");
    const thread = await slash.thread({
      project,
      title: "Earlier work",
      messages: ["first", "second"],
    });
    await slash.open(thread);

    await expect(screen.getByText("second fixture turn complete", { exact: false })).toBeVisible();
    await app.screenshot("thread");
  },
);
