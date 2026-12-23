import * as AzureDevOps from "@slashtools/source-control-azure-devops/shared/definition";
import * as Bitbucket from "@slashtools/source-control-bitbucket/shared/definition";
import { makeSourceControlDefinitionRegistry } from "@slashtools/source-control-core/shared/definition";
import * as CursorOrigin from "@slashtools/source-control-cursor-origin/shared/definition";
import * as Forgejo from "@slashtools/source-control-forgejo/shared/definition";
import * as GitCafe from "@slashtools/source-control-gitcafe/shared/definition";
import * as GitHub from "@slashtools/source-control-github/shared/definition";
import * as GitLab from "@slashtools/source-control-gitlab/shared/definition";
import * as TanStackSource from "@slashtools/source-control-tanstack-source/shared/definition";

export { canonicalizePullRequestUrl as canonicalizeGitCafePullRequestUrl } from "@slashtools/source-control-gitcafe/shared/definition";

/**
 * GitHub comes first as the client default for unknown hosts. GitCafe, TanStack Source and Origin
 * claim URLs first: GitHub and Forgejo accept the same routes on any hostname. GitLab's `/-/` routes
 * claim before GitHub's, which a nested project path can also match. TanStack Source is a
 * private beta: every reader knows its URLs, and only a server with its flag on offers the forge.
 */
export const builtInSourceControlDefinitions = makeSourceControlDefinitionRegistry(
  [
    GitHub.definition,
    CursorOrigin.definition,
    GitLab.definition,
    GitCafe.definition,
    TanStackSource.definition,
    Forgejo.definition,
    Bitbucket.definition,
    AzureDevOps.definition,
  ],
  {
    claimChangeRequestUrlsFirst: [
      GitCafe.definition.kind,
      TanStackSource.definition.kind,
      CursorOrigin.definition.kind,
      AzureDevOps.definition.kind,
      GitLab.definition.kind,
    ],
    recognizeRemotesIn: [
      GitCafe.definition.kind,
      TanStackSource.definition.kind,
      CursorOrigin.definition.kind,
      Forgejo.definition.kind,
      GitHub.definition.kind,
      GitLab.definition.kind,
      AzureDevOps.definition.kind,
      Bitbucket.definition.kind,
    ],
  },
);
