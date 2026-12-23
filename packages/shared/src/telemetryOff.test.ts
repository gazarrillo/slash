import { assert, describe, it } from "@effect/vitest";

import { isRelayTracingEnabled, resolveTelemetryStatus } from "./otelEnvironment.ts";

describe("Slash telemetry", () => {
  it.each([
    {},
    { T3CODE_TELEMETRY_ENABLED: "true" },
    { T3CODE_TELEMETRY_TIER: "full" },
    { T3CODE_OTEL_SDK_DISABLED: "false" },
  ])("stays off with %o", (env) => {
    assert.strictEqual(resolveTelemetryStatus({ env, configuredTier: "full" }).effectiveTier, "off");
    assert.isFalse(isRelayTracingEnabled(env));
  });
});
