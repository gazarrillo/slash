import { AgentFeedbackKind, AgentFeedbackTrace } from "@slashtools/contracts";
import { resolveSlashMcpToolId } from "@slashtools/shared/slashMcpToolPresentation";
import * as Effect from "effect/Effect";
import * as Schema from "effect/Schema";
import * as Struct from "effect/Struct";

// Code points, as the scrubber caps them, so a valid input stays a valid report after redaction.
const FeedbackText = Schema.String.check(Schema.isMaxCodePoints(300));

/** Turns the outline of a requested report covers at least. */
export const FEEDBACK_TRACE_TURNS = 5;

const reportFields = {
  kind: AgentFeedbackKind,
  subject: Schema.String.annotate({ description: "Slash tool name, `slash` command, or `general`." }),
  expected: FeedbackText,
  actual: FeedbackText,
  workaround: FeedbackText.annotate({ description: "What you did instead, or empty." }),
  // Annotate before the default: an annotation after it never reaches the JSON schema.
  userRequested: Schema.Boolean.annotate({ description: "The user asked for this report." }).pipe(
    Schema.withDecodingDefaultKey(Effect.succeed(false)),
  ),
};

export const FeedbackInput = Schema.Struct({
  ...reportFields,
  turns: Schema.Int.check(Schema.isGreaterThanOrEqualTo(1))
    .annotate({
      description: "How many recent turns, counting this one, the problem spans.",
    })
    .pipe(Schema.withDecodingDefaultKey(Effect.succeed(1))),
});

export const FeedbackTrace = AgentFeedbackTrace;
export type FeedbackTrace = AgentFeedbackTrace;

const storedFields = {
  id: Schema.String,
  threadId: Schema.NullOr(Schema.String),
  createdAt: Schema.String,
  source: Schema.Literals(["mcp", "cli"]),
  sent: Schema.Boolean,
};

export const FeedbackReport = Schema.Struct({
  ...reportFields,
  ...storedFields,
  trace: Schema.NullOr(FeedbackTrace),
});

export const automaticFeedbackNote = (sent: boolean) =>
  sent
    ? "Queued metadata for delivery, including kind and subject. The report text (expected, actual, workaround), threadId, id and createdAt stayed local. No conversation was sent."
    : "Saved locally. Nothing was sent.";

/** The local report and delivery status for automatic feedback. */
export const FeedbackSubmitResult = Schema.Struct({
  ...reportFields,
  ...storedFields,
  note: Schema.optionalKey(Schema.String),
  trace: Schema.NullOr(FeedbackTrace.mapFields(Struct.omit(["entries"]))),
});

export const FEEDBACK_AWAITING_APPROVAL_NOTE =
  "The user sees this report in a card and chooses there whether to send it and whether to include the conversation. Nothing is sent until they do, and you will not learn their choice. Do not wait for it or send it another way. Call again only if the user asks to change it; that shows a new card.";

/** What `slash_feedback` answers for a requested report: shown to the user, not yet sent. */
export const FeedbackAwaitingApproval = Schema.Struct({
  status: Schema.Literal("awaiting_approval"),
  note: Schema.String,
});
export type FeedbackAwaitingApproval = typeof FeedbackAwaitingApproval.Type;

export const FEEDBACK_OFF_MESSAGE =
  "Agent feedback is off. Turn it on in Slash under Settings > Maintenance, then try again.";

export class FeedbackOffError extends Schema.TaggedError<FeedbackOffError>()(
  "FeedbackOffError",
  {},
) {
  override get message() {
    return FEEDBACK_OFF_MESSAGE;
  }
}

export type FeedbackSource = "mcp" | "cli";

// Requested reports count when their card is shown, unprompted ones when stored.
export const MAX_REPORTS_PER_TURN = 3;
// Reports from no turn, such as `slash feedback`, have no turn to count in.
export const MAX_REPORTS_OUTSIDE_TURNS_PER_HOUR = 10;

// One machine sends a problem (a subject and the failed call it follows) once in this long, so a
// day's reports of a problem count machines. Repeats are kept here and not sent.
export const REPEAT_REPORT_WINDOW_HOURS = 24;

export class FeedbackLimitError extends Schema.TaggedError<FeedbackLimitError>()(
  "FeedbackLimitError",
  { scope: Schema.Literals(["turn", "hour", "cards"]) },
) {
  override get message() {
    switch (this.scope) {
      case "turn":
        return `This turn already sent ${MAX_REPORTS_PER_TURN} agent feedback reports; nothing was sent.`;
      case "cards":
        return `This turn already showed the user ${MAX_REPORTS_PER_TURN} agent feedback reports to approve; nothing was shown.`;
      case "hour":
        return `This machine already sent ${MAX_REPORTS_OUTSIDE_TURNS_PER_HOUR} agent feedback reports outside a turn in the last hour; nothing was sent.`;
    }
  }
}

export class FeedbackNotRequestedError extends Schema.TaggedError<FeedbackNotRequestedError>()(
  "FeedbackNotRequestedError",
  { source: Schema.Literals(["mcp", "cli"]) },
) {
  override get message() {
    return this.source === "cli"
      ? "Agent feedback is set to When I ask: ask your agent in a thread to send it, so you can approve what is sent."
      : "Agent feedback is set to When I ask: send a report only when the user asks for one.";
  }
}

export class FeedbackStorageError extends Schema.TaggedError<FeedbackStorageError>()(
  "FeedbackStorageError",
  { cause: Schema.Defect() },
) {
  override get message() {
    return "Could not save agent feedback.";
  }
}

/** The MCP client label `slash feedback` signs in with, so its reports count as `cli`. */
export const FEEDBACK_CLI_CLIENT_LABEL = "slash feedback cli";

/** Listed `slash` command paths a report may name. */
const SLASH_CLI_COMMANDS: ReadonlyArray<string> = [
  "slash",
  "slash help",
  "slash serve",
  "slash app",
  "slash pair",
  "slash auth",
  "slash auth connect-device",
  "slash auth connect-device approve",
  "slash auth connect-device list",
  "slash auth connect-device revoke",
  "slash auth pairing",
  "slash auth pairing create",
  "slash auth pairing list",
  "slash auth pairing revoke",
  "slash auth session",
  "slash auth session issue",
  "slash auth session list",
  "slash auth session revoke",
  "slash environment",
  "slash environment name",
  "slash environment link",
  "slash environment list",
  "slash environment unlink",
  "slash mcp",
  "slash mcp url",
  "slash browser",
  "slash browser open",
  "slash browser setup",
  "slash project",
  "slash project add",
  "slash project remove",
  "slash project rename",
  "slash thread",
  "slash thread list",
  "slash thread start",
  "slash thread send",
  "slash thread show",
  "slash thread configure",
  "slash usage",
  "slash usage limits",
  "slash usage tokens",
  "slash usage cost",
  "slash feedback",
  "slash feedback list",
  "slash workflow",
  "slash workflow start",
  "slash workflow list",
  "slash workflow show",
  "slash workflow resume",
  "slash workflow cancel",
  "slash workflow signal",
  "slash workflow withdraw",
  "slash workflow questions",
  "slash workflow hooks",
  "slash workflow store",
  "slash workflow store list",
  "slash workflow store set",
  "slash workflow store delete",
  "slash up",
  "slash status",
  "slash service",
  "slash service install",
  "slash service restart",
  "slash service uninstall",
  "slash service status",
  "slash service protect",
  "slash update",
  "slash install",
  "slash uninstall",
  "slash theme",
  "slash theme set",
  "slash theme clear",
  "slash theme show",
  "slash trace",
  "slash trace summary",
  "slash doctor",
  "slash policy",
  "slash policy show",
  "slash policy check",
  "slash policy templates",
  "slash policy settings",
  "slash policy sign",
  "slash triage",
  "slash connect",
  "slash connect link",
  "slash connect login",
  "slash connect logout",
  "slash connect publish",
  "slash connect request",
  "slash connect request status",
  "slash connect request cancel",
  "slash connect status",
  "slash connect unlink",
];

export type FeedbackInput = typeof FeedbackInput.Type;
export type FeedbackReport = typeof FeedbackReport.Type;

// The shared resolver knows the presented tools; the prefix covers the rest, such as these.
// Codex also registers `slash-code-direct` for Slash tools it keeps out of Code Mode.
const SLASH_PREFIX = /^(?:mcp[-_]{1,2})?slash[-_]?code(?:[-_]direct)?(?:_{1,2}|[.:/])/iu;

/** The bare name of a registered Slash tool however a provider prefixed it, else undefined. */
export const resolveSlashToolName = (name: string, toolNames: ReadonlyArray<string>) => {
  const tool = resolveSlashMcpToolId(name) ?? name.replace(SLASH_PREFIX, "");
  if (toolNames.includes(tool)) return tool;
  // OpenCode 2 prefixes tools with `slash-code-<thread>_`, underscores and all: the longest name wins.
  if (!/^slash-code-/iu.test(name)) return undefined;
  return toolNames
    .filter((candidate) => name.endsWith(`_${candidate}`))
    .toSorted((a, b) => b.length - a.length)[0];
};

/**
 * The stored subject: a Slash tool, a `slash` command, or `general` for anything else. An agent names
 * what it had trouble with, such as a bundled CLI; refusing that loses the report, and storing it
 * would send its free text.
 */
export const resolveFeedbackSubject = (value: string, toolNames: ReadonlyArray<string>) => {
  const subject = value.trim();
  if (SLASH_CLI_COMMANDS.includes(subject)) return subject;
  return resolveSlashToolName(subject, toolNames) ?? "general";
};
