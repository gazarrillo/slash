import {
  threadRuntimeCanArchive,
  type ThreadRuntimeSummary,
} from "@slashtools/client-runtime/state/models";

export function threadCanArchive(runtime: ThreadRuntimeSummary | null | undefined): boolean {
  return threadRuntimeCanArchive(runtime);
}
