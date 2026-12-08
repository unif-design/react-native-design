import { ArrowLeftOutlined, CameraOutlined } from '@unif/react-native-icons';
import React from 'react';
import {
  AccessibilityInfo,
  Platform,
  StyleSheet,
  Text,
  View as NativeView,
} from 'react-native';
import type { ReactTestInstance } from 'react-test-renderer';
import { fireEvent, render, waitFor } from '@testing-library/react-native';
import * as LiquidGlass from '@callstack/liquid-glass';
import {
  Button,
  Carousel,
  EntryCard,
  GlassLayer,
  NavBar,
  Search,
  Stepper,
  Tabs,
  ThemeProvider,
  VersionPill,
  lightColors,
} from '@unif/react-native-design';

jest.mock('react-native-reanimated-carousel', () => {
  const ReactModule = jest.requireActual<typeof import('react')>('react');
  const { View } =
    jest.requireActual<typeof import('react-native')>('react-native');
  return {
    Carousel: ({
      data,
      renderItem,
    }: {
      data: string[];
      renderItem: (value: {
        item: string;
        index: number;
        relativeProgress: { value: number };
      }) => React.ReactNode;
    }) =>
      ReactModule.createElement(
        View,
        null,
        data.map((item, index) =>
          ReactModule.createElement(
            ReactModule.Fragment,
            { key: item },
            renderItem({ item, index, relativeProgress: { value: 0 } })
          )
        )
      ),
    Pagination: () => ReactModule.createElement(View),
  };
});

afterEach(() => jest.restoreAllMocks());

const Theme = ({ children }: { children: React.ReactNode }) => (
  <ThemeProvider>{children}</ThemeProvider>
);

function expectMaterialAncestorsOpaque(layer: ReactTestInstance) {
  for (let node: ReactTestInstance | null = layer; node; node = node.parent) {
    for (const pressed of [false, true]) {
      const style =
        typeof node.props.style === 'function'
          ? node.props.style({ pressed })
          : node.props.style;
      expect(StyleSheet.flatten(style)?.opacity ?? 1).toBe(1);
    }
  }
}

test.each(['light', 'dark'] as const)(
  'NavBar %s 显式玻璃保持操作，brand和transparent继续原语义',
  (scheme) => {
    const onPress = jest.fn();
    const content = (variant: 'default' | 'brand' | 'transparent') => (
      <ThemeProvider forceScheme={scheme}>
        <NavBar
          title="拍摄"
          subtitle="照片登记"
          variant={variant}
          right={<Text>已就绪</Text>}
          left={{
            icon: ArrowLeftOutlined,
            accessibilityLabel: '返回',
            onPress,
          }}
        />
      </ThemeProvider>
    );
    const page = render(content('default'));
    expect(page.getAllByRole('header')).toHaveLength(1);
    expect(page.getByRole('header', { name: '拍摄' })).toBeOnTheScreen();
    expect(page.getByText('照片登记')).toBeOnTheScreen();
    expect(page.getByText('已就绪')).toBeOnTheScreen();
    expectMaterialAncestorsOpaque(page.UNSAFE_getByType(GlassLayer));
    fireEvent.press(page.getByRole('button', { name: '返回' }));
    expect(onPress).toHaveBeenCalledTimes(1);
    page.rerender(content('brand'));
    expect(page.getByRole('header', { name: '拍摄' })).toBeOnTheScreen();
    expect(page.UNSAFE_queryAllByType(GlassLayer)).toHaveLength(0);
    page.rerender(content('transparent'));
    expect(page.getByRole('header', { name: '拍摄' })).toBeOnTheScreen();
    expect(page.UNSAFE_queryAllByType(GlassLayer)).toHaveLength(0);
  }
);

test.each(['light', 'dark'] as const)(
  'NavBar %s 不传 variant 时透明无底线并保留标题与操作',
  (scheme) => {
    const onPress = jest.fn();
    const page = render(
      <ThemeProvider forceScheme={scheme}>
        <NavBar
          title="当前页面"
          testID="transparent-navbar"
          left={{
            icon: ArrowLeftOutlined,
            accessibilityLabel: '返回',
            onPress,
          }}
        />
      </ThemeProvider>
    );
    expect(page.UNSAFE_queryAllByType(GlassLayer)).toHaveLength(0);
    expect(page.getByTestId('transparent-navbar')).toHaveStyle({
      backgroundColor: 'transparent',
      borderBottomWidth: 0,
    });
    expect(page.getByRole('header', { name: '当前页面' })).toBeOnTheScreen();
    fireEvent.press(page.getByRole('button', { name: '返回' }));
    expect(onPress).toHaveBeenCalledTimes(1);
  }
);

test('NavBar 左右动作宽度不同时仍对齐整条导航栏中心，变化后重新平衡', () => {
  const leftPress = jest.fn();
  const rightPress = jest.fn();
  const page = render(
    <ThemeProvider fontScale={1.3}>
      <NavBar
        title="很长的蓝牙设备标题也不能挤占两侧按钮"
        left={
          <Text accessibilityRole="button" onPress={leftPress}>
            设置
          </Text>
        }
        right={
          <Text accessibilityRole="button" onPress={rightPress}>
            展开和关闭
          </Text>
        }
      />
    </ThemeProvider>
  );
  const measurements = page
    .UNSAFE_getAllByType(NativeView)
    .filter((node) => typeof node.props.onLayout === 'function');
  expect(measurements).toHaveLength(2);
  const [leftContent, rightContent] = measurements;
  if (!leftContent || !rightContent) throw new Error('missing action layout');
  const measure = (content: ReactTestInstance, width: number) => {
    fireEvent(content, 'layout', {
      nativeEvent: { layout: { x: 0, y: 0, width, height: 44 } },
    });
  };
  const frameWidth = (content: ReactTestInstance) => {
    let node = content.parent;
    while (node) {
      const width = StyleSheet.flatten(node.props.style)?.width;
      if (typeof width === 'number') return width;
      node = node.parent;
    }
    throw new Error('missing action frame');
  };
  measure(leftContent, 44);
  measure(rightContent, 96);
  expect(frameWidth(leftContent)).toBe(96);
  expect(frameWidth(rightContent)).toBe(96);
  measure(rightContent, 44);
  expect(frameWidth(leftContent)).toBe(44);
  expect(frameWidth(rightContent)).toBe(44);
  measure(leftContent, 120);
  expect(frameWidth(leftContent)).toBe(120);
  expect(frameWidth(rightContent)).toBe(120);
  measure(leftContent, 120);
  expect(page.getByRole('header')).toHaveProp('numberOfLines', 1);
  fireEvent.press(page.getByRole('button', { name: '设置' }));
  fireEvent.press(page.getByRole('button', { name: '展开和关闭' }));
  expect(leftPress).toHaveBeenCalledTimes(1);
  expect(rightPress).toHaveBeenCalledTimes(1);
});

test('NavBar 自定义内容保留输入、取消、ref和状态，材质切换不重挂载', () => {
  const input = React.createRef<React.ComponentRef<typeof Search>>();
  const mounted = jest.fn();
  const unmounted = jest.fn();
  const cancel = jest.fn();
  function SearchContent() {
    const [value, setValue] = React.useState('');
    React.useEffect(() => {
      mounted();
      return unmounted;
    }, []);
    return (
      <>
        <Search
          ref={input}
          value={value}
          onChangeText={setValue}
          placeholder="搜索会话"
        />
        <Button
          label="取消"
          variant="text"
          accessibilityHint="返回当前聊天"
          onPress={cancel}
        />
      </>
    );
  }
  const content = (variant?: 'default' | 'transparent') => (
    <Theme>
      <NavBar
        variant={variant}
        style={{ height: 'auto' }}
        testID="custom-navbar"
      >
        <SearchContent />
      </NavBar>
    </Theme>
  );
  const page = render(content());
  expect(page.queryAllByRole('header')).toHaveLength(0);
  expect(page.getByTestId('custom-navbar')).toHaveStyle({ height: 'auto' });
  fireEvent.changeText(page.getByPlaceholderText('搜索会话'), '客户');
  expect(page.getByDisplayValue('客户')).toBeOnTheScreen();
  const field = input.current;
  expect(field).not.toBeNull();
  fireEvent.press(page.getByRole('button', { name: '取消' }));
  expect(cancel).toHaveBeenCalledTimes(1);
  for (const variant of ['default', 'transparent'] as const) {
    page.rerender(content(variant));
    expect(input.current).toBe(field);
    expect(page.getByDisplayValue('客户')).toBeOnTheScreen();
    expect(page.queryAllByRole('header')).toHaveLength(0);
  }
  expect(mounted).toHaveBeenCalledTimes(1);
  expect(unmounted).not.toHaveBeenCalled();
  page.unmount();
  expect(unmounted).toHaveBeenCalledTimes(1);
});

test('NavBar 自定义文字内容使用原生 Text 且不附加标题语义', () => {
  const page = render(<NavBar>自定义导航内容</NavBar>, { wrapper: Theme });
  expect(page.getByText('自定义导航内容')).toBeOnTheScreen();
  expect(page.queryAllByRole('header')).toHaveLength(0);
});

test('Tabs 默认材质保留选中和禁用，不把前景透明度应用到玻璃', () => {
  const onChange = jest.fn();
  const page = render(
    <Tabs
      value="a"
      onChange={onChange}
      items={[
        { id: 'a', label: '全部' },
        { id: 'b', label: '待处理', disabled: true },
        { id: 'c', label: '完成' },
      ]}
    />,
    { wrapper: Theme }
  );
  expectMaterialAncestorsOpaque(page.UNSAFE_getByType(GlassLayer));
  expect(page.getByRole('tab', { name: '全部', selected: true })).toBeTruthy();
  fireEvent.press(page.getByRole('tab', { name: '待处理', disabled: true }));
  expect(onChange).not.toHaveBeenCalled();
  fireEvent.press(page.getByRole('tab', { name: '完成' }));
  expect(onChange).toHaveBeenCalledWith('c');
});

test.each(['xs', 'sm', 'md'] as const)(
  'Stepper %s 共用视觉材质，边界禁用不影响材质与原命中框',
  (size) => {
    const onChange = jest.fn();
    const page = render(
      <Stepper
        value={0}
        min={0}
        max={3}
        onChange={onChange}
        accessibilityLabel="数量"
        size={size}
      />,
      { wrapper: Theme }
    );
    expectMaterialAncestorsOpaque(page.UNSAFE_getByType(GlassLayer));
    const minus = page.getByRole('button', { name: '数量，减少' });
    const plus = page.getByRole('button', { name: '数量，增加' });
    expect(minus).toBeDisabled();
    expect(StyleSheet.flatten(plus.props.style).height).toBeGreaterThanOrEqual(
      44
    );
    if (size !== 'xs') {
      expect(StyleSheet.flatten(plus.props.style).width).toBeGreaterThanOrEqual(
        44
      );
    }
    fireEvent.press(minus);
    expect(onChange).not.toHaveBeenCalled();
    fireEvent.press(plus);
    expect(onChange).toHaveBeenCalledWith(1);
  }
);

test.each([
  [true, 'light'],
  [true, 'dark'],
  [false, 'light'],
  [false, 'dark'],
] as const)(
  'Stepper iOS 原生玻璃=%s、%s 主题只淡化加减符号，边界切换保留整条表面',
  async (supported, scheme) => {
    jest.replaceProperty(Platform, 'OS', 'ios');
    jest.replaceProperty(
      LiquidGlass as { isLiquidGlassSupported: boolean },
      'isLiquidGlassSupported',
      supported
    );
    jest
      .spyOn(AccessibilityInfo, 'isReduceTransparencyEnabled')
      .mockResolvedValue(false);
    const onChange = jest.fn();
    const content = (value: number, disabled = false) => (
      <ThemeProvider forceScheme={scheme}>
        <Stepper
          value={value}
          min={0}
          max={2}
          disabled={disabled}
          onChange={onChange}
          accessibilityLabel="箱数"
          size="xs"
          formatValue={(count) => `${count} 箱`}
          testID="stepper"
        />
      </ThemeProvider>
    );
    const page = render(content(0));
    await waitFor(() =>
      expect(
        page.UNSAFE_getByType(LiquidGlass.LiquidGlassView).props.effect
      ).toBe(supported ? 'regular' : 'none')
    );
    const materialStyle = StyleSheet.flatten(
      page.UNSAFE_getByType(LiquidGlass.LiquidGlassView).props.style
    );
    const expectForeground = (symbol: string, opacity: number) => {
      const text = page.getByText(symbol, { includeHiddenElements: true });
      expect(StyleSheet.flatten(text.props.style).opacity ?? 1).toBe(opacity);
      expectMaterialAncestorsOpaque(
        page.getByTestId(
          `stepper-${symbol === '−' ? 'decrement' : 'increment'}-visual`,
          { includeHiddenElements: true }
        )
      );
    };

    expectForeground('−', 0.4);
    expectForeground('+', 1);
    fireEvent.press(page.getByRole('button', { name: '箱数，减少' }));
    expect(onChange).not.toHaveBeenCalled();
    fireEvent.press(page.getByRole('button', { name: '箱数，增加' }));
    expect(onChange).toHaveBeenLastCalledWith(1);

    page.rerender(content(1));
    expectForeground('−', 1);
    expectForeground('+', 1);
    expect(
      page.getByText('1 箱', { includeHiddenElements: true })
    ).toBeTruthy();
    const plus = page.getByRole('button', { name: '箱数，增加' });
    const touch = {
      currentTarget: 1,
      persist() {},
      nativeEvent: { pageX: 0, pageY: 0, timestamp: 0 },
    };
    fireEvent(plus, 'responderGrant', touch);
    expectForeground('+', 0.7);
    fireEvent(plus, 'responderRelease', touch);
    await waitFor(() => expectForeground('+', 1));
    expect(onChange).toHaveBeenLastCalledWith(2);

    page.rerender(content(2));
    expectForeground('−', 1);
    expectForeground('+', 0.4);
    expect(page.getByRole('button', { name: '箱数，增加' })).toBeDisabled();
    page.rerender(content(1, true));
    expectForeground('−', 0.4);
    expectForeground('+', 0.4);
    onChange.mockClear();
    fireEvent.press(page.getByRole('button', { name: '箱数，减少' }));
    fireEvent.press(page.getByRole('button', { name: '箱数，增加' }));
    expect(onChange).not.toHaveBeenCalled();
    expect(page.getByRole('adjustable', { name: '箱数' })).toBeDisabled();
    expect(
      StyleSheet.flatten(
        page.UNSAFE_getByType(LiquidGlass.LiquidGlassView).props.style
      )
    ).toEqual(materialStyle);
  }
);

test('Carousel 只有媒体上的浮动分页使用材质，隐藏分页不留下表面', () => {
  const content = (
    indicatorPosition: 'bottom' | 'overlay-bottom-right',
    showIndicator = true
  ) => (
    <Carousel
      data={['第一张', '第二张']}
      keyExtractor={(item) => item}
      renderItem={({ item }) => <Text>{item}</Text>}
      height={80}
      itemSize={240}
      indicatorPosition={indicatorPosition}
      showIndicator={showIndicator}
    />
  );
  const page = render(content('bottom'), { wrapper: Theme });
  expect(page.UNSAFE_queryAllByType(GlassLayer)).toHaveLength(0);
  page.rerender(content('overlay-bottom-right'));
  expectMaterialAncestorsOpaque(page.UNSAFE_getByType(GlassLayer));
  expect(page.getByText('第一张')).toBeTruthy();
  expect(page.queryAllByRole('button')).toHaveLength(0);
  page.rerender(content('overlay-bottom-right', false));
  expect(page.UNSAFE_queryAllByType(GlassLayer)).toHaveLength(0);
});

test('EntryCard 默认材质不随按压淡化，入口仍交付一次', () => {
  const onPress = jest.fn();
  const page = render(
    <EntryCard
      icon={CameraOutlined}
      title="拍照"
      sub="拍摄照片"
      onPress={onPress}
    />,
    { wrapper: Theme }
  );
  expectMaterialAncestorsOpaque(page.UNSAFE_getByType(GlassLayer));
  fireEvent.press(page.getByRole('button', { name: '拍照,拍摄照片' }));
  expect(onPress).toHaveBeenCalledTimes(1);
});

test('VersionPill 默认材质保留状态说明且不新增动作', () => {
  const page = render(
    <VersionPill
      version="1.2.3"
      status={{ label: '等待升级', color: lightColors.error }}
    />,
    { wrapper: Theme }
  );
  expectMaterialAncestorsOpaque(page.UNSAFE_getByType(GlassLayer));
  expect(page.getByLabelText(/等待升级/)).toBeTruthy();
  expect(page.queryAllByRole('button')).toHaveLength(0);
});
