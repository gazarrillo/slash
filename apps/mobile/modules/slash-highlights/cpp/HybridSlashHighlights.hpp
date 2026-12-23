#pragma once

#include "HybridSlashHighlightsSpec.hpp"

namespace margelo::nitro::slashhighlights {

class HybridSlashHighlights : public HybridSlashHighlightsSpec {
public:
  HybridSlashHighlights() : HybridObject(TAG) {}

  std::optional<std::shared_ptr<ArrayBuffer>> tokenize(SourceText source,
                                                       double language) override;
};

} // namespace margelo::nitro::slashhighlights
