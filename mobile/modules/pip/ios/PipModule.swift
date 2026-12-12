import ExpoModulesCore
import FoundationModels

public class PipModule: Module {
  public func definition() -> ModuleDefinition {
    Name("Pip")
    AsyncFunction("answer") { (prompt: String) async throws -> String in
      guard #available(iOS 26.0, *),
            case .available = SystemLanguageModel.default.availability else {
        throw NSError(domain: "Pip", code: 1, userInfo: [
          NSLocalizedDescriptionKey: "Use an Apple Intelligence capable iPad with iPadOS 26 or later. Enable Apple Intelligence and finish downloading its model online."
        ])
      }
      let session = LanguageModelSession(instructions:
        "You are Pip, a patient programming tutor for children. Explain one step at a time. Use fenced code blocks. Never claim to have run code or awarded progress.")
      return try await session.respond(to: prompt).content
    }
  }
}
