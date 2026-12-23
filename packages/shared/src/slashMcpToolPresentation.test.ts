import { describe, expect, it } from "vite-plus/test";

import {
  SLASH_MCP_TOOL_NAMES,
  resolveSlashMcpSummaryAction,
  resolveSlashMcpToolPresentation,
} from "./slashMcpToolPresentation.ts";

describe("resolveSlashMcpToolPresentation", () => {
  it("recognizes every Slash tool across provider prefixes and completion suffixes", () => {
    for (const tool of SLASH_MCP_TOOL_NAMES) {
      const presentation = resolveSlashMcpToolPresentation(tool);
      for (const prefix of [
        "mcp__slash-code__",
        "mcp__slash_code__",
        "mcp__slashcode__",
        "Slash-code.",
        "slashcode.",
        "slash-code-direct.",
        "mcp__slash_code_direct__",
        "slash_code/",
        "slashcode:",
        "mcp_slash-code_",
        "Slash ",
        "slash-code · ",
      ]) {
        expect(resolveSlashMcpToolPresentation(`${prefix}${tool} completed`), tool).toEqual(
          presentation,
        );
      }
      expect(resolveSlashMcpToolPresentation(`mcp__another-server__${tool}`), tool).toBeNull();
    }
  });
});

describe("resolveSlashMcpSummaryAction", () => {
  it("summarizes an action tool by the action each call ran", () => {
    expect(resolveSlashMcpSummaryAction("mcp__slash-code__slash_queue", { action: "list" })).toBe(
      "queue-list",
    );
    expect(resolveSlashMcpSummaryAction("slash_queue", { action: "edit" })).toBe("queue-edit");
    expect(resolveSlashMcpSummaryAction("slash_thread_transfer", { action: "status" })).toBe(
      "thread-transfers",
    );
    expect(resolveSlashMcpSummaryAction("slash_thread_configure", {})).toBe("thread-configuration");
    expect(
      resolveSlashMcpSummaryAction("slash_thread_configure", {
        toolName: "slash_thread_configure",
        args: { modelSelection: { provider: "codex", model: "gpt-5" } },
      }),
    ).toBe("thread-configure");
    expect(resolveSlashMcpSummaryAction("schedule_task", { scheduledTaskId: "task-1" })).toBe(
      "schedule-update",
    );
    expect(resolveSlashMcpSummaryAction("delegate_task", { task: "x" })).toBe("delegate");
  });
});
