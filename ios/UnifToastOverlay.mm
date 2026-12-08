#import "UnifToastOverlay.h"
#import <react/renderer/components/UnifDesignSpec/ComponentDescriptors.h>
#import <react/renderer/components/UnifDesignSpec/Props.h>
#import <React/RCTConversions.h>

using namespace facebook::react;

// 提示窗口只绘制；绝不成为 key window 或拦截下面页面、键盘的输入。
@interface UnifToastWindow : UIWindow
@end
@implementation UnifToastWindow
- (BOOL)canBecomeKeyWindow { return NO; }
- (UIView *)hitTest:(CGPoint)point withEvent:(UIEvent *)event { return nil; }
@end

@implementation UnifToastOverlay {
  UnifToastWindow *_toastWindow;
  UIView *_container;
  BOOL _active;
}

+ (ComponentDescriptorProvider)componentDescriptorProvider {
  return concreteComponentDescriptorProvider<UnifToastOverlayComponentDescriptor>();
}

- (instancetype)initWithFrame:(CGRect)frame {
  if ((self = [super initWithFrame:frame])) {
    _props = std::make_shared<const UnifToastOverlayProps>();
    _container = [UIView new];
    _container.backgroundColor = UIColor.clearColor;
    _container.userInteractionEnabled = NO;
  }
  return self;
}

- (void)didMoveToWindow {
  [super didMoveToWindow];
  if (self.window && !_toastWindow) {
    _toastWindow = [[UnifToastWindow alloc] initWithWindowScene:self.window.windowScene];
    _toastWindow.windowLevel = UIWindowLevelNormal + 1;
    _toastWindow.backgroundColor = UIColor.clearColor;
    UIViewController *controller = [UIViewController new];
    controller.view = _container;
    _toastWindow.rootViewController = controller;
    _toastWindow.hidden = !_active;
  }
}

- (void)updateProps:(Props::Shared const &)props oldProps:(Props::Shared const &)oldProps {
  const auto &next = *std::static_pointer_cast<const UnifToastOverlayProps>(props);
  _active = next.active;
  _toastWindow.hidden = !_active;
  [super updateProps:props oldProps:oldProps];
}

- (void)updateLayoutMetrics:(LayoutMetrics const &)metrics oldLayoutMetrics:(LayoutMetrics const &)oldMetrics {
  [super updateLayoutMetrics:metrics oldLayoutMetrics:oldMetrics];
  if (_toastWindow) _toastWindow.frame = self.window ? self.window.bounds : _toastWindow.windowScene.coordinateSpace.bounds;
}

- (void)mountChildComponentView:(UIView<RCTComponentViewProtocol> *)child index:(NSInteger)index {
  [_container insertSubview:child atIndex:index];
}

- (void)unmountChildComponentView:(UIView<RCTComponentViewProtocol> *)child index:(NSInteger)index {
  [child removeFromSuperview];
}

- (void)prepareForRecycle {
  _toastWindow.hidden = YES;
  _toastWindow.rootViewController = nil;
  _toastWindow = nil;
  _active = NO;
  [super prepareForRecycle];
}

- (void)dealloc { _toastWindow.hidden = YES; }
@end
