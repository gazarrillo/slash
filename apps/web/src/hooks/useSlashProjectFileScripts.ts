import {
  SLASH_PROJECT_FILE_NAME,
  type EnvironmentId,
  type SlashProjectFile,
  type SlashProjectFileScript,
} from "@slashtools/contracts";
import { parseSlashProjectFile } from "@slashtools/shared/slashProjectFile";

import { useProjectFileQuery } from "~/components/files/projectFilesQueryState";

const NO_SCRIPTS: ReadonlyArray<SlashProjectFileScript> = [];

export interface SlashProjectFileState {
  status: "loading" | "missing" | "invalid" | "valid";
  file: SlashProjectFile | null;
  scripts: ReadonlyArray<SlashProjectFileScript>;
  refresh: () => void;
}

export function useSlashProjectFileState(
  environmentId: EnvironmentId,
  cwd: string | null,
): SlashProjectFileState {
  const query = useProjectFileQuery(environmentId, cwd ?? "", SLASH_PROJECT_FILE_NAME, cwd !== null);
  const contents = query.data && !query.data.truncated ? query.data.contents : null;
  const isPending = query.isPending;
  const refresh = query.refresh;
  if (contents === null) {
    return {
      status: isPending ? "loading" : "missing",
      file: null,
      scripts: NO_SCRIPTS,
      refresh,
    } as const;
  }
  const file = parseSlashProjectFile(contents);
  if (file === null) {
    return { status: "invalid", file: null, scripts: NO_SCRIPTS, refresh } as const;
  }
  return { status: "valid", file, scripts: file.scripts ?? NO_SCRIPTS, refresh } as const;
}
