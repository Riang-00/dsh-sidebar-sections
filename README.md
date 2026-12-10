# Native sidebar sections / 三段式原生侧栏

DSH 客户端 UI bundle，将原生侧栏排列为独立折叠的 **Pinned / Projects / Recents**。

## 效果展示

以下为 DSH 0.2.2-rc.5 隔离 Web profile 的真实截图，仅裁剪侧栏区域，未修改界面内容。

| 浅色主题：置顶会话同时保留在所属项目 | 深色主题：未置顶会话汇总至 Recents |
| --- | --- |
| ![浅色侧栏，展示 Pinned、Projects、Recents 三段及原生置顶标记](docs/sidebar-light-preview.png) | ![深色侧栏，展示 Projects 与 Recents 中的同一会话](docs/sidebar-dark-preview.png) |

截图中的会话为验收测试数据；深色截图拍摄时尚未置顶，因此 Pinned 为空。三段标题均可独立折叠，行样式、状态图标和操作由原生组件渲染。

## 兼容版本

仅支持 **DeepSeek Harness 0.2.2-rc.5**（Desktop 与 Web 的客户端）。manifest 精确限制 `engines.dsh`；不要绕过版本校验。DSH 预览版内部组件变化频繁，其他版本必须重新核对上游源码并验收。

## 安装

仓库根目录就是可安装的 bundle，已包含 `client.js`，无需 npm install、编译或安装脚本。

1. `git clone https://github.com/Riang-00/dsh-sidebar-sections.git`（私有仓库需要你的 GitHub 账号具备访问权限）。
2. 打开 DSH → **插件 → 添加插件 → 安装第三方插件**。
3. 选择或输入刚 clone 的**仓库根目录**（包含 package.json 与 cordis.patch.yml 的目录），不是 src 或 upstream。
4. 确认安装并启用“三段式原生侧栏”。按 DSH 提示刷新页面或重启。

在 Windows 的当前版本添加对话框中，可以直接粘贴绝对路径，例如 `D:\Riang\dsh-sidebar-sections`。

## 行为

- Pinned：全局未归档的置顶会话，按 DSH pinnedSessionIds 顺序。
- Projects：原生 WorkspaceBrowser 的项目树；保留 Workspace 顺序、展开、项目内新建、排序与原生菜单。置顶会话仍在原项目内。
- Recents：跨 Workspace 的未归档且未置顶会话，使用原生 updatedAt 降序（同时间用 sessionId 稳定排序），包含无项目会话。
- 原生“新会话”空白草稿仅在当前会话时显示，沿用原生隐藏其他空白/子智能体会话规则。
- 三段共享 sessionId、原生状态 selector、原生 SessionNodeItem 与行尾 slots；不复制会话或创建另一套状态。
- 搜索仍替换列表为原生搜索结果；Escape、会话行 Enter/Space、快捷键和右键菜单沿用上游。
- 归档筛选沿用原生三态。Pinned、Recents 永不包含归档项；Projects 保留归档会话及无项目归档入口，支持原生取消归档。

## 卸载与恢复

在 **插件** 中停用整个 bundle 或卸载“三段式原生侧栏”，然后按提示刷新/重启。bundle 的 `ui-workspace.disabled` override 随之移除，DSH 内置侧栏恢复。**不要只停用 bundle 内的单独替换插件行**，否则 bundle 的禁用内置行 override 仍存在。插件不修改 DSH 安装文件、会话日志、Workspace 归属或正式 profile 的配置文件。

## 实现与源码来源

`upstream/` 保存安装版 `@deepseek-ai/dsh-client-ui-workspace@0.2.2-rc.5` 的源码、编译模块及许可证。原生行、操作、服务、搜索和快捷键完整保留；`src/sections.js` 是列表编排增量，`scripts/build.mjs` 以严格唯一边界替换原生 WorkspaceBrowser 的非搜索列表分支，并添加 locale keys。生成的独立 factory id 与 manifest package.name 相同。

构建仅需要 Node.js 24：`node scripts/build.mjs`。无网络、无第三方构建依赖；原生基线文件未改变时输出确定一致。构建边界不匹配即失败，不尝试猜测其他 DSH 版本。

来源：https://github.com/deepseek-ai/deepseek-harness ，上游包路径 `packages/client/ui-workspace`。版权 **Copyright (c) 2026 DeepSeek**，MIT，见 `upstream/LICENSE`。本仓库复用部分遵循原许可证，不主张上游著作权。

## 本地验证

已在 DSH 0.2.2-rc.5 独立 Web profile 完成原生安装、项目新建、Recents、置顶/取消置顶、归档/恢复、搜索与卸载恢复；详见 [验收记录](docs/VERIFICATION.md)。测试未配置模型凭据，不代表付费模型成功生成或所有运行状态已端到端验证。

三段折叠在刷新后默认展开。Pinned/Recents 保持固定排序，不提供拖拽；Projects 保留原生排序。上游“单列表”选项不改变三段结构，“工作区树”仍控制 Projects 层级。GitHub 仓库：https://github.com/Riang-00/dsh-sidebar-sections 。私有仓库直接从 Git 地址安装时，运行 DSH 的 Git 环境也必须具备该仓库的访问权限；否则先通过已认证的 Git clone，再选择本地目录安装。
