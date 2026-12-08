---
sidebar_position: 1
title: Toast 轻提示
description: '显示短暂提示，并由 ToastHost 承载。'
---

<!-- Generated from @unif/react-native-design; edit source documentation. -->

# Toast 轻提示

非阻塞反馈，默认停留 3 秒；可显示在顶部、居中或底部。

原生和 Web 的提示表面均使用主题 GlassLayer，文字使用同主题 foreground；消息、持续时间、位置、状态点与读屏播报沿原契约。减少透明度时使用实色回退。

## 代码演示 {#实时预览}

三端共用全局 ToastHost 与有序提示状态；原生使用应用级覆盖窗口和 Reanimated，Web 使用页面级 portal 和 CSS 过渡。每次调用追加一条提示，按触发顺序排列。

```tsx
  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
    <Button
      label="信息"
      variant="secondary"
      onPress={() => toast.info('已切换到日报模式')}
    />
    <Button
      label="成功"
      variant="secondary"
      onPress={() => toast.success('订单提交成功')}
    />
    <Button
      label="失败"
      variant="secondary"
      onPress={() => toast.error('网络异常，请重试')}
    />
    <Button
      label="长文"
      variant="secondary"
      onPress={() => toast('正在同步最近 30 天的拜访记录…')}
    />
  </div>
  <ToastHost />
```

## 视觉规范

来源：`src/components/ui/Toast/styles.ts`、`ToastHost.tsx`、`ToastRow.web.tsx`、`toast.ts`。

| 元素   | 规则                                                                                               |
| ------ | -------------------------------------------------------------------------------------------------- |
| 形态   | 圆角 8（`radius.md`），`GlassLayer` 主题材质与 `c.foreground` 文字；按系统支持与减少透明度偏好降级 |
| 内边距 | 横向 14（`space[6]`）/ 纵向 10（`space[4]`）                                                       |
| 宽度   | max-width 85%，水平居中；距底部 32px（`space[10]`）                                                |
| 字号   | 14px（`type.sm`）/ 500                                                                             |
| 出现   | 200ms（`motion.base`）8px 位移；原生仅文字与状态点淡入，Web 整体淡入                               |
| 停留   | 默认 3000ms（`duration` 可覆盖）                                                                   |
| 退出   | 200ms 位移回入场方向并卸载；原生仅前景淡出，Web 整体淡出                                           |
| 层级   | host `position: absolute` + `zIndex: 200` + `pointerEvents: none`                                  |

原生玻璃层及祖先始终保持 alpha 为 1，避免 `UIVisualEffectView` 在首次挂载或重新显示时丢失材质。`top` 从上方进入，`center` / `bottom` 从下方进入；提示退场完成后背景与内容一起卸载。

## 状态变体

`kind` 仅决定文本左侧 6×6 圆点的颜色（来源：`dotColorFor`）：

```text
✓ success · c.success 绿点（亮色 #52C41A）
✕ error   · c.error 红点（亮色 #F4511E）
ℹ info    · 无圆点（默认）
```

## 用法

先按[快速开始](../getting-started.md#根挂-themeprovider)接入主题与安全区 Provider，再挂载 ToastHost。

```tsx
import { toast, ToastHost } from '@unif/react-native-design';

// 在应用根放一次 ToastHost
<ToastHost />;

// 任意位置触发
toast('已保存');
toast.success('订单提交成功');
toast.error('网络异常，请重试');
toast.info('已切换到日报模式');

// 自定义时长
toast({ message: '正在同步…', duration: 5000 });
```

## API

来源：`src/components/ui/Toast/toast.ts`、`types.ts`、`ToastHost.tsx`。

命令式函数 `toast`（不是组件）：

| 调用                   | 签名                          | 说明                 |
| ---------------------- | ----------------------------- | -------------------- |
| `toast(input)`         | `(input: ToastInput) => void` | 默认 `kind: 'info'`  |
| `toast.info(input)`    | `(input: ToastInput) => void` | info 提示            |
| `toast.success(input)` | `(input: ToastInput) => void` | success 提示（绿点） |
| `toast.error(input)`   | `(input: ToastInput) => void` | error 提示（红点）   |

`ToastInput` = `string`（简写，走默认 kind + 3000ms）`|` 对象：

| 字段       | 类型                             | 默认值     | 说明                                    |
| ---------- | -------------------------------- | ---------- | --------------------------------------- |
| `message`  | `string`                         | —          | 消息文本（必填）                        |
| `kind`     | `'info' \| 'success' \| 'error'` | `'info'`   | 类型（决定圆点颜色）                    |
| `duration` | `number?`                        | `3000`     | 自动消失毫秒数                          |
| `position` | `'top' \| 'bottom' \| 'center'`  | `'bottom'` | 显示位置(top/center 自动避让 safe-area) |

`<ToastHost />` 组件 props（`ToastHostProps`，在 app 根附近挂一个）：

| 参数     | 类型      | 默认值 | 说明                                       |
| -------- | --------- | ------ | ------------------------------------------ |
| `testID` | `string?` | —      | 容器 testID；文本节点派生 `${testID}-text` |

> 应用根只挂一个 `<ToastHost />`，置于主题和安全区 Provider 内。各个页面、抽屉和 Modal 都直接调用 `toast(...)`，不再挂 ToastHost。原生消费者新增或升级本库后需要重新构建应用。 初始化后，Fast Refresh 复用当前运行时的原生组件注册。

## 投递语义

| 场景                     | 行为                                                                               |
| ------------------------ | ---------------------------------------------------------------------------------- |
| 连续或同时调用           | 每次调用追加一条；同一位置按触发顺序从上到下显示，不覆盖、不去重、不等待前一条结束 |
| 不同时长                 | 各条从首次呈现开始独立计时，到期后退场，其他条目保持相对顺序                       |
| 关闭调用页面或业务 Modal | 提示继续在全局层显示，计时和画面不重新创建                                         |
| 尚未挂载应用根显示层     | 保留尚未显示的提示，挂载后按顺序呈现                                               |
| 应用根显示层暂时卸载     | 已显示的继续计时；重挂不重播、不延长，已到期的不复活                               |

原生显示层不接收触摸、键盘焦点或返回键。iOS 使用当前 Scene 的独立窗口；Android 使用应用窗口，并通过 RN Modal 的原生 show 事件维护显示层级，不依赖业务组件提供窗口标识。Web 使用 document.body 下的固定 portal。该能力只管理本应用提示，不需要跨应用悬浮窗权限。

## 竞态守卫

每次投递带 **owner token + leaseId + entry id** 三重身份。Host 的每个定时器、RAF 和动画完成回调在改 UI 或上报完成前都要通过这三项 CAS —— 否则经典竞态会发生:A 的 3 秒定时器在 B 已经显示之后才触发,把 B 提前抹掉。

同一条消息被重新投递(Host 重挂)会拿到**新的 leaseId**,所以仅比较 `entry.id` 不足以区分两次投递。

`ToastDelivery` / lease / subscriber 等标识类型是 Host 与 Store 之间的**内部协议**,不从包根导出。`ToastEntry.id` 同样是内部身份,不保证跨版本稳定 —— 业务不要依赖它的具体取值。

## 无障碍（a11y）

来源：`src/components/ui/Toast/ToastHost.tsx`、`ToastRow.web.tsx`、`toast.ts`、`types.ts`。

- 默认 `accessibilityRole`：**无**。Toast 由 `<ToastHost>` 渲染为 `<View>` + `<Text>`（native 与 web 两份实现一致），源码**未**设置 `accessibilityRole`。
- 朗读 / live region：`<ToastHost>` 在每条 toast 出现时调用 `AccessibilityInfo.announceForAccessibility(message)`（native 与 web 两端一致，web 经 RN-Web 注入 aria-live region），**screen reader 会主动播报 message 文本**。host 容器仍 `pointerEvents="none"`（不抢焦点）。需要用户*停留确认*的关键操作（而非一次性通知）仍应改用会获得焦点的模态对话框。
- a11y props：命令式 `toast(...)` 入参（`ToastInput`：`message` / `kind` / `duration`）与 `ToastHostProps`（仅 `testID`）均**不含** a11y 字段；`kind`（success/error/info）只决定圆点颜色，不带语义角色。
- 无受控状态（`checked` / `selected` / `disabled` 均不适用）。

> 现状如实记录：Toast 出现时主动播报 message（SR 可感知），但仍是非阻塞提示（不抢焦点、自动消失）；需要用户停留确认的关键操作请用模态对话框。

- ❌ 不要在 Toast 里放按钮——需要交互的反馈用内联 Confirmation 或模态对话框
- 多条提示会按顺序排列；业务不要为同一次结果重复调用。
- ❌ 不要超过 50 字——超过就用模态对话框承载
- 应用根只挂一次 `<ToastHost />`，Modal 内不再挂载。
- ❌ 不要依赖 `ToastEntry.id` 的具体取值 —— 它是内部竞态守卫,不是稳定公共契约
