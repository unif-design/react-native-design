# 全局 Toast 实施计划

> **For agentic workers:** 使用 superpowers:executing-plans 在当前会话逐项实施。用户已批准方案、实施与后续 PR 发布及消费方交付。

**Goal:** Toast 独立于业务窗口；多条按顺序向下显示、独立到期。
**Architecture:** 全局有序 store + 单个 ToastHost + 平台原生显示层。Portal 只在根接入，清理 Modal 的旧接管。
**Tech Stack:** React 19、RN 0.88、Reanimated 4、Fabric、Objective-C++、Kotlin。
**Spec:** ../specs/2026-12-08-global-toast-design.md

## 约束与核验重点

保留 toast 的公开参数、主题、位置和时长；不新增权限、业务状态或固定条数。保护 Portal 其他会话的工作区改动。分别记录逻辑测试、原生构建和真机行为。

- [x] 1. 替换只证明旧覆盖/owner 栈的测试，新增按顺序并存、独立过期、宿主重挂不重新计时的 store 用例，先确认红灯，再实现 store。
- [x] 2. 实现独立 iOS/Android 原生覆盖层和 Web portal，接入 NativeComponent/codegen/包配置；绘制复用现有 Toast 主题和 GlassLayer。
- [x] 3. 更新 ToastHost/ToastRow、示例和消费测试；清理旧 native/web 双份计时和 lease 校验。
- [x] 4. Portal 迁移根接线，清理 Modal 的 ToastHost，保留 ConfirmHost；同步现行组件文档和架构条文。
- [x] 5. 库类型/组件/格式/包检查，Portal 定向检查；以候选包重建 Admin Debug 验证全局显示、堆叠、关闭抽屉、点击穿透。Android 构建与设备验证分别记录。

验收结果：Design 113 套／1308 项与四项 100% 门槛通过；Portal 4 套／11 项通过。Admin iPhone X 已覆盖三条堆叠、独立到期、订单抽屉开关、输入焦点保持；截图为采样证据，不是逐帧视频。Android 本次只完成原生模块编译，按用户最新要求暂未做真机验收。使用本地候选 tarball，正式版本未发布、未提交推送。

热更新补充：原生声明与运行时注册入口已分离；生成配置仍来自 RN codegen，同一 JS 运行时仅注册一次。Admin 连续两次真实 HMR 及文件还原过程中 nonce 保持、探针依次为 1/11，LogBox 无错误；完成后继续显示多条 Toast。

热更新修复后的完整回归：115 套／1311 项，四项覆盖率 100%；同一运行时重复求值、正式声明与生成入口的名称/字段一致性均已验证。
