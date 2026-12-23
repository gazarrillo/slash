#import <React/RCTUIManager.h>
#import <React/RCTViewManager.h>

@interface SlashSourceTextManager : RCTViewManager
@end

@implementation SlashSourceTextManager

RCT_EXPORT_MODULE(SlashSourceText)

- (UIView *)view {
  return [[UIView alloc] init];
}

@end

@interface SlashSourceTextRunManager : RCTViewManager
@end

@implementation SlashSourceTextRunManager

RCT_EXPORT_MODULE(SlashSourceTextRun)

- (UIView *)view {
  return nil;
}

@end
