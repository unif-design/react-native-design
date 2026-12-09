---
sidebar_position: 1
title: 颜色
description: '主题颜色的语义角色、亮暗切换与取色方法。'
---

<!-- Generated from @unif/react-native-design; edit source documentation. -->

# 颜色

Unif Design 的颜色是 **role-based(角色化)token**:role 名固定(`primary` / `surface` / `foreground`…),亮 / 暗主题切换时,改的是 role 指向哪个 hex,组件代码不动。具体值见 `src/theme/colors.ts`。

下方色块和表格展示 `lightColors`／`darkColors` 的基础值。不支持原生玻璃的 iOS／Android 浅色主题会采用 `nativeFallbackColors.ts` 中的柔雾白表面与边线；实际界面取色以 `useColors()` 的当前结果为准。

:::info 取色只走 hook,不要顶层 import
在组件内用 `useColors()` 或 `useTheme().colors` 读取当前主题颜色。组合颜色与阴影的样式使用 `useThemedStyles`。下方色块的 `hex` 供查阅，应用代码优先使用颜色角色。

`ThemeProvider` 接受可选的 `themeColor`，例如 `themeColor="#2468AC"` 会将该子树的 `primary` 设为蓝色。浅色和深色均采用该主色，普通正文仍按当前明暗模式取 `foreground`。省略参数时 `primary` 使用默认品牌橙 `#EB6E00`。
:::

## 取色优先级链 {#取色优先级链}

从语义匹配度由高到低,**不跳级**:

1. **角色 token** —— `useColors()` 返回的 `c.primary` / `c.surface` / `c.foreground` 等。语义对得上就用它,自动亮 / 暗。
2. **静态 palettes** —— 渐变序列(`avatarGradient`、`warmOrangePalette`),塞不进单值 role 的"色组 / 渐变",见[间距·圆角·阴影](spacing-radii-shadows.md)与下文。
3. **新增 token** —— 现有 role 都对不上时,在 `colors.ts` 给 `lightColors` 和 `darkColors` **同时**加同名 key(TS 编译期强制两套键集合对齐,少一个就报错)。

`warmOrangePalette.resolve(scheme)` 返回当前平台的四段背景配色，供页面与导出图片共同使用。无原生玻璃的 iOS／Android 浅色采用柔雾白；原生玻璃、Web 和深色保留原值。已有 `light`／`dark` 数组仍是固定参考色，组件内使用 `useTheme().scheme` 调用 `resolve`；渐变位置、透明度和布局继续由原组件维护。装饰 halo 使用 `useColors().heroHalo`，品牌前景仍使用 `primary`。

**永远不要内联 `#EB6E00` / `rgba(...)`。** 新硬编码颜色会被 CI 拦下。唯一例外:视觉锁定(QR 白卡、固定商标色),且必须加注释说明锁定理由。

## 品牌 / Brand {#品牌}

品牌橙 `#EB6E00` 是 Unif 的核心识别色。**亮 / 暗共用同一 hex** —— 在 `#0A0A0A` 暗底上对比度仍过 WCAG AA,brand identity 不随主题变。

<Swatches
  items={[
    { name: 'primary', hex: '#EB6E00', desc: '主品牌橙(亮/暗共用)' },
    { name: 'primaryPressed', hex: '#D06200', desc: '按下态(亮/暗共用)' },
    { name: 'primaryContainer', hex: '#FFF5EB', desc: '亮:高亮选中背景' },
    {
      name: 'primaryContainerSubtle',
      hex: '#FFF8F0',
      desc: '亮:Card 选中背景',
    },
    { name: 'onPrimary', hex: '#FFFFFF', desc: '品牌底上的内容色' },
  ]}
/>

| role                     | light                    | dark                     | 用途                                 |
| ------------------------ | ------------------------ | ------------------------ | ------------------------------------ |
| `primary`                | `#EB6E00`                | `#EB6E00`                | 主按钮、用户气泡、活动标签、关键强调 |
| `primaryPressed`         | `#D06200`                | `#D06200`                | 按下态                               |
| `primaryContainer`       | `#FFF5EB`                | `#3D1F00`                | 高亮选中背景                         |
| `primaryContainerSubtle` | `#FFF8F0`                | `#2A1500`                | Card 选中背景                        |
| `onPrimary`              | `#FFFFFF`                | `#FFFFFF`                | 品牌底上的内容色                     |
| `onPrimaryMuted`         | `rgba(255,255,255,0.85)` | `rgba(255,255,255,0.85)` | 品牌底上的次级文字                   |

**品牌渐变**(数组,不暴露为 role):`avatarGradient = ['#F49443', '#EB6E00']`(135°,Me hero 头像;亮 / 暗共用)。渐变属于明确的组件能力；使用时保留其主题与平台边界。

## 语义色 / Semantic {#语义色}

<Swatches
  items={[
    { name: 'success', hex: '#52C41A', desc: '成功 / 完成' },
    { name: 'error', hex: '#F4511E', desc: '错误 / 销毁(暗:#FF6B40)' },
    { name: 'info', hex: '#3775F6', desc: '信息语义色(暗:#5A91FF)' },
  ]}
/>

| role               | light     | dark      | 用途                           |
| ------------------ | --------- | --------- | ------------------------------ |
| `success`          | `#52C41A` | `#52C41A` | 成功态                         |
| `successContainer` | `#F0FFF0` | `#0E2810` | success badge 底               |
| `onSuccess`        | `#FFFFFF` | `#FFFFFF` | success 上的内容               |
| `error`            | `#F4511E` | `#FF6B40` | 错误 / destructive             |
| `errorContainer`   | `#FFF5F5` | `#2A1010` | error badge 底                 |
| `onError`          | `#FFFFFF` | `#FFFFFF` | error 上的内容                 |
| `info`             | `#3775F6` | `#5A91FF` | 信息提示及支持 info 变体的组件 |
| `infoContainer`    | `#F0F5FF` | `#0F1A33` | info badge 底                  |
| `onInfo`           | `#FFFFFF` | `#FFFFFF` | info 上的内容                  |

`info` 表达信息类语义，使用方式由公开组件的变体决定；它不限定某一种业务身份。参见[颜色使用原则](../principles.md#橙色克制)。

## 表面 / Surface(5 层) {#表面}

5 层明度阶梯。**暗色不靠 shadow 表达深度,靠这 5 层 surface 的明度差**(见[阴影](spacing-radii-shadows.md#阴影))。

<Swatches
  items={[
    {
      name: 'background',
      hex: '#F5F5F5',
      desc: '整页底(暗:#0A0A0A,OLED 友好)',
    },
    {
      name: 'surface',
      hex: '#FFFFFF',
      desc: 'Card / Sheet / 气泡(暗:#1C1C1E)',
    },
    {
      name: 'surfaceContainer',
      hex: '#F5F5F5',
      desc: '卡内输入框 / 次级(暗:#2C2C2E)',
    },
    {
      name: 'surfaceContainerHigh',
      hex: '#F0F0F0',
      desc: '次按钮 / 按下态(暗:#3A3A3C)',
    },
    {
      name: 'surfaceContainerHighest',
      hex: '#E0E0E0',
      desc: 'disabled / pill(暗:#48484A)',
    },
  ]}
/>

| role                      | light     | dark      | 用途                 |
| ------------------------- | --------- | --------- | -------------------- |
| `background`              | `#F5F5F5` | `#0A0A0A` | 整页底色(OLED 友好)  |
| `surface`                 | `#FFFFFF` | `#1C1C1E` | Card / Sheet / 气泡  |
| `surfaceContainer`        | `#F5F5F5` | `#2C2C2E` | 卡内输入框 / 次级面  |
| `surfaceContainerHigh`    | `#F0F0F0` | `#3A3A3C` | 次按钮 / 按下态      |
| `surfaceContainerHighest` | `#E0E0E0` | `#48484A` | disabled 按钮 / pill |

## 前景 / Foreground {#前景}

<Swatches
  items={[
    { name: 'foreground', hex: '#333333', desc: '主文字(暗:#FFFFFF)' },
    { name: 'foregroundMuted', hex: '#666666', desc: '次级文字' },
    { name: 'foregroundSubtle', hex: '#999999', desc: '三级 / placeholder' },
  ]}
/>

| role               | light               | dark                    | 用途                      |
| ------------------ | ------------------- | ----------------------- | ------------------------- |
| `foreground`       | `#333333`           | `#FFFFFF`               | 主文字                    |
| `foregroundMuted`  | `#666666`           | `rgba(235,235,245,0.6)` | 次级文字                  |
| `foregroundSubtle` | `#999999`           | `rgba(235,235,245,0.3)` | 三级文字 / placeholder    |
| `onSurface`        | `= foreground`      | `= foreground`          | 别名(语义同 `foreground`) |
| `onSurfaceMuted`   | `= foregroundMuted` | `= foregroundMuted`     | 别名                      |

## 描边 / Outline {#描边}

| role             | light     | dark                  | 用途          |
| ---------------- | --------- | --------------------- | ------------- |
| `outline`        | `#EDEDED` | `#3A3A3C`             | 默认 hairline |
| `outlineVariant` | `#E8E8E8` | `#48484A`             | 次级 hairline |
| `outlineFaint`   | `#F5F5F5` | `rgba(84,84,88,0.65)` | 最弱 hairline |

## 反色 / Inverse · 遮罩 / Scrim {#反色与遮罩}

| role               | light                    | dark                     | 用途                                           |
| ------------------ | ------------------------ | ------------------------ | ---------------------------------------------- |
| `inverseSurface`   | `#1C1C1E`                | `#FFFFFF`                | toast / tooltip 反色底                         |
| `inverseOnSurface` | `#FFFFFF`                | `#000000`                | inverseSurface 上的内容                        |
| `scrim`            | `rgba(0,0,0,0.5)`        | `rgba(0,0,0,0.7)`        | Sheet 遮罩(暗色加深)                           |
| `sheetBackdrop`    | `rgba(245,245,247,0.72)` | `rgba(245,245,247,0.72)` | 合规 sheet 之下的浅 tint(焦点引导,亮 / 暗共用) |

:::note 玻璃 / 渐变等专用色
`colors.ts` 另有一批玻璃感(`glassTintLight` / `glassBorder` / `glassActiveFg`…)、Hero 渐变(`heroGradient0/1/2`)、淡阶图标(`iconFaint40/30/25`)等专用 role,多数亮 / 暗 alpha **故意不同**(逐条注释了原因,不要"归一化")。这些供具体组件内部使用,完整清单与注释见 `src/theme/colors.ts`。
:::

## 中性色规则 {#中性色规则}

**无近黑、无米白、无染色灰。** 中性色保持纯净 —— 不要在灰阶里掺品牌橙或其它色相。

## 在代码中使用 {#在代码中使用}

```tsx
import { StyleSheet } from 'react-native';
import { useColors, useThemedStyles } from '@unif/react-native-design';
import type { ColorTokens } from '@unif/react-native-design';

// makeStyles 必须定义在模块顶层(不要内联进组件,否则打穿 useThemedStyles 缓存)
const makeStyles = (c: ColorTokens) =>
  StyleSheet.create({
    primary: { backgroundColor: c.primary }, // 亮/暗同:#EB6E00
    text: { color: c.foreground }, // 亮:#333333 / 暗:#FFFFFF
    border: { borderColor: c.outline }, // 亮:#EDEDED / 暗:#3A3A3C
    error: { color: c.error }, // 亮:#F4511E / 暗:#FF6B40
  });

function MyView() {
  const styles = useThemedStyles(makeStyles);
  const c = useColors(); // inline 取色(状态映射 / prop fallback)时用
  // ...
}
```

## 暗色哲学 {#暗色哲学}

- **iOS HIG dark 风格** —— 纯黑 / 近黑 `background`(`#0A0A0A`)+ 深灰多层 `surface`(`#1C / #2C / #3A / #48`),OLED 友好。
- **品牌橙保留原值** —— 亮 / 暗均 `#EB6E00`,brand identity 不变。
- **layered surface 替代 shadow** —— 暗色下 shadow token 的 `shadowOpacity` / `elevation` 多数置 0,深度靠 surface 5 层明度差(见[阴影](spacing-radii-shadows.md#阴影))。
- **气泡"内角方"签名完整保留**(见[设计原则 → 气泡内角方](../principles.md#气泡内角方))。

主题接入与样式组合见[快速开始](../../getting-started.md)。

## 页面与媒体配色

`chatBackground`、`chatDrawerOverlay`、`warning`、`mapCircleStroke`、`mapCircleFill`、`mapPinShadow` 由 ColorTokens 统一维护，使用 `useColors` / `useThemedStyles` 获取当前主题。业务页面不自行定义同义颜色。

图片、视频和相机取景复用 `mediaPalette.background` / `foreground` / `overlay`；这些媒体角色保持深色背景和浅色前景，不随页面主题反转。品牌图像、地图标记的状态含义仍由对应内容决定。

`mediaPalette`、`cameraPalette`、`scannerPalette` 集中维护固定媒体画布、取景文字和录制状态，保持照片与摄像头画面上的对比度；`brandPalette` 维护微信、钉钉等品牌原色。这些调色板不跟随明暗主题反转，普通页面仍使用 `useColors()`。

`shimmerPalette` 集中维护文字扫光动画的明暗端点；正文基色仍来自当前主题或调用方颜色，白色正文使用较深端点保持动画可见。
