import { assert, describe, it } from "@effect/vitest";

import { isRelayTracingEnabled, resolveTelemetryStatus } from "./otelEnvironment.ts";

describe("Slash telemetry", () => {
  it.each([
    {},
    { SLASHCODE_TELEMETRY_ENABLED: "true" },
    { SLASHCODE_TELEMETRY_TIER: "full" },
    { SLASHCODE_OTEL_SDK_DISABLED: "false" },
  ])("stays off with %o", (env) => {
    assert.strictEqual(resolveTelemetryStatus({ env, configuredTier: "full" }).effectiveTier, "off");
    assert.isFalse(isRelayTracingEnabled(env));
  });
});
