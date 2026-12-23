import Foundation

/// Hands an intent to the app's JS runtime and waits for its answer.
///
/// Intents never go through the public URL scheme: any web page can open `slashnitro://`, and these
/// send prompts and run tasks. The app installs `handler` at launch; extensions leave it nil.
nonisolated enum SlashIntentDispatch {
  nonisolated(unsafe) static var handler: (@Sendable (String) async throws -> String)?

  struct Reply: Decodable {
    var ok: Bool
    var message: String?
  }

  static func perform(_ request: [String: String]) async throws -> String? {
    guard let handler else { throw SlashIntentError.appUnavailable }
    let data = try JSONSerialization.data(withJSONObject: request)
    let replyJSON = try await handler(String(decoding: data, as: UTF8.self))
    guard let reply = try? JSONDecoder().decode(Reply.self, from: Data(replyJSON.utf8)) else {
      throw SlashIntentError.failed(nil)
    }
    guard reply.ok else { throw SlashIntentError.failed(reply.message) }
    return reply.message
  }
}

nonisolated enum SlashIntentError: Error, CustomLocalizedStringResourceConvertible {
  case appUnavailable
  case timedOut
  case failed(String?)

  var localizedStringResource: LocalizedStringResource {
    switch self {
    case .appUnavailable: "Open Slash and try again."
    case .timedOut: "Slash didn't answer in time. Check that your environment is connected."
    case .failed(let message?): "\(message)"
    case .failed(nil): "Slash couldn't do that."
    }
  }
}
