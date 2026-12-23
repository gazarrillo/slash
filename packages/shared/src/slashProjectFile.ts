import * as Exit from "effect/Exit";
import * as Schema from "effect/Schema";

import { SlashProjectFile, SLASH_PROJECT_FILE_SCHEMA_URL } from "@slashtools/contracts";

import { fromLenientJson } from "./schemaJson.ts";

export const SlashProjectFileFromJson = fromLenientJson(SlashProjectFile);

const decodeSlashProjectFile = Schema.decodeExit(SlashProjectFileFromJson);

export function parseSlashProjectFile(contents: string): SlashProjectFile | null {
  const decoded = decodeSlashProjectFile(contents);
  return Exit.isSuccess(decoded) ? decoded.value : null;
}

export function buildSlashProjectFileJsonSchema(): Record<string, unknown> {
  const document = Schema.toJsonSchemaDocument(SlashProjectFile, { onExcessProperty: "error" });
  const jsonSchema: Record<string, unknown> = {
    $schema: "https://json-schema.org/draft/2020-12/schema",
    $id: SLASH_PROJECT_FILE_SCHEMA_URL,
    ...document.schema,
  };
  if (document.definitions && Object.keys(document.definitions).length > 0) {
    jsonSchema.$defs = document.definitions;
  }
  return jsonSchema;
}
