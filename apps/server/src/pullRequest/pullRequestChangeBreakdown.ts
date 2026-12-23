import type { PullRequestChangeBreakdown } from "@slashtools/contracts";
import { summarizeChangedFiles } from "@slashtools/shared/changedFileKind";
import type { ProviderFileStats } from "@slashtools/source-control-core/server/PullRequestProvider";

export function toChangeBreakdown(stats: ProviderFileStats): PullRequestChangeBreakdown {
  if (stats.truncated) return null;
  return summarizeChangedFiles(stats.files);
}
