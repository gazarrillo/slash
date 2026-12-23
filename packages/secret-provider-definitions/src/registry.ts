import { makeSecretProviderDefinitionRegistry } from "@slashtools/secret-provider-core/shared/definition";
import * as OnePassword from "@slashtools/secret-provider-onepassword/shared/definition";

export const builtInSecretProviderDefinitions = makeSecretProviderDefinitionRegistry([
  OnePassword.definition,
]);
