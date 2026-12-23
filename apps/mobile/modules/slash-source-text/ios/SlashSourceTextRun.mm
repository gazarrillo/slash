#import "SlashSourceTextRun.h"
#import <React/RCTFabricComponentsPlugins.h>
#import "SlashSourceTextRunComponentDescriptor.h"
#import <react/renderer/components/SlashSourceTextSpec/Props.h>
#import <react/renderer/components/SlashSourceTextSpec/RCTComponentViewHelpers.h>

using namespace facebook::react;

@interface SlashSourceTextRun () <RCTT3SourceTextRunViewProtocol>

@end

@implementation SlashSourceTextRun {
  NSString *_text;
}

+ (ComponentDescriptorProvider)componentDescriptorProvider {
  return concreteComponentDescriptorProvider<
      SlashSourceTextRunComponentDescriptor>();
}

- (instancetype)initWithFrame:(CGRect)frame {
  if (self = [super initWithFrame:frame]) {
    static const auto defaultProps =
        std::make_shared<const SlashSourceTextRunProps>();
    _props = defaultProps;
  }
  return self;
}

- (void)updateProps:(Props::Shared const &)props
           oldProps:(Props::Shared const &)oldProps {
  const auto &oldViewProps =
      *std::static_pointer_cast<SlashSourceTextRunProps const>(_props);
  const auto &newViewProps =
      *std::static_pointer_cast<SlashSourceTextRunProps const>(props);

  if (newViewProps.text != oldViewProps.text) {
    NSString *text = [NSString stringWithUTF8String:newViewProps.text.c_str()];
    _text = text;
  }

  [super updateProps:props oldProps:oldProps];
}

+ (BOOL)shouldBeRecycled {
  return NO;
}

Class<RCTComponentViewProtocol> SlashSourceTextRunCls(void) {
  return SlashSourceTextRun.class;
}

@end
