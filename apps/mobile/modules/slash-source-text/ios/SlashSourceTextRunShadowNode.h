#pragma once

#include <react/renderer/components/SlashSourceTextSpec/EventEmitters.h>
#include <react/renderer/components/SlashSourceTextSpec/Props.h>
#include <react/renderer/components/SlashSourceTextSpec/States.h>
#include <react/renderer/components/view/ConcreteViewShadowNode.h>

namespace facebook::react {
extern const char SlashSourceTextRunComponentName[];

using SlashSourceTextRunShadowNode =
    ConcreteViewShadowNode<SlashSourceTextRunComponentName, SlashSourceTextRunProps,
                           SlashSourceTextRunEventEmitter, SlashSourceTextRunState>;
} // namespace facebook::react
