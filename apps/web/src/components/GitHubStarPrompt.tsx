import type { EnvironmentId } from "@t3tools/contracts";

/** Slash does not ask for GitHub stars. Upstream's composer still calls this after each prompt. */
export async function recordPromptSent(_environmentId: EnvironmentId): Promise<void> {}
