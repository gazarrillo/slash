#pragma once

#include <SlashHighlights/HybridSlashHighlightsSpec.hpp>

namespace margelo::nitro::app::slashhighlights {

class HybridSlashHighlights : public HybridSlashHighlightsSpec {
public:
  HybridSlashHighlights() = default;

  std::optional<ArrayBuffer> tokenize(const std::string& source, double language) override;
};

} // namespace margelo::nitro::app::slashhighlights
