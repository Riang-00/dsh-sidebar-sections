# 本地验收记录

日期：2026-12-10（Asia/Tokyo）。安装版本：DSH **0.2.2-rc.5**；Windows Desktop 自带 Electron **44.7.0 / Node 24.21.0**。正式桌面 profile 和 `http://127.0.0.1:53662/` 未安装或停用任何插件。

## 隔离

- 测试 Web：`http://127.0.0.1:54527/`，仅监听 loopback。
- 独立 `DSH_HOME=D:\Riang\sidebar-test\home`、`DSH_AGENTS_HOME=D:\Riang\sidebar-test\agents`；profile `web-sandbox`，由内置 Web profile 首次初始化。
- 测试启动工作目录独立；不复制正式凭据、插件或会话。这是数据/profile 隔离，不是操作系统安全沙箱。
- 使用浏览器独立 context `sidebar-sections-validation`，通过原生插件页输入本地仓库路径安装、立即启用。

## 主验收

会话 A：`session-3110deaf-dd85-4780-9ae2-8bed5f0d2d9f`。
会话 B：`session-8959d6ca-a489-4810-80eb-603b4e74d380`。

| 检查 | 结果 |
|---|---|
| 本地目录 bundle 安装和启用 | 通过；插件详情显示版本 1.0.0，独立组件 sidebar-sections 为运行中 |
| 项目内新建 | 通过；原生 Workspace 行悬浮“新会话”操作，B 出现在 Projects 和 Recents |
| Recents 顺序 | 通过；B 后建/更新时间更新，位于 A 前；比较器单测涵盖同时间 sessionId 稳定排序 |
| 置顶 | 通过；A 从 Recents 立即消失，在 Pinned 和原项目出现相同 data-row-key/sessionId、原生 pin marker |
| 各区打开同一会话 | 通过；点击 Pinned/Projects 同一 A，主区域内容不变，两行共享 selected 状态 |
| 取消置顶 | 通过；原生悬浮按钮，A 从 Pinned 移除并返回 Recents，项目行同步 |
| 归档 | 通过；原生行尾归档按钮，A 从默认列表移除，原生归档 toast 出现 |
| 恢复 | 通过；原生视图选项→仅显示已归档→Projects 灰色 A→原生取消归档→查看其他会话，A 恢复到 Projects 和 Recents |
| 原生右键菜单 | 通过；向 Recents 原生行派发 contextmenu，显示置顶、重命名、分叉、复制 Session ID、在应用中打开、归档等原生项 |
| 搜索和快捷键 | 通过；Ctrl+Alt+K 焦点进入原生搜索，查询命中 A；选择结果退出搜索，Escape 清除 |
| 键盘 | 通过；原生会话行接受焦点，Space 打开；Tab 进入原生 More 按钮；三段为 button + aria-expanded/controls |
| 分段折叠 | 通过；独立 button 状态；额外实测 Projects 折叠经过搜索清空和 rail 往返仍保留；搜索选择折叠 Pinned 内的 B 自动展开 Pinned，Projects 仍折叠 |
| 原生会话行/行尾组件 | SessionNodeItem、SessionTree、SearchResults、installWorkspaceShortcuts、registerSessionMenus 与原生编译函数逐字节比较通过（忽略函数后的增量注释）；行尾 renderSlot 传递原样保留 |
| 浅色、深色 | 浏览器实测，标题、原生行、选中背景和 pin marker 延续原生主题；无自定义行样式 |
| UI/UX 专家 review | 已完成；修复新增 tree 无可访问名称，改为原生 AnimatedRows 并提供 Pinned/Recents label；标题左对齐、原生 Triangle |
| 插件图标与详情 | 中文标题/描述/README 详情正常，bundle 与组件 SVG 解码均为 36×36，无 fallback |
| 卸载恢复 | 原生插件详情→卸载→确认→刷新；DOM data-dsh-section 数量为 0，原生 workspace 模块恢复，A/B 仍在原生项目列表中 |

## 无模型凭据的测试方法与边界

隔离 profile 未配置模型凭据，UI 发送按钮因此不可用。通过已核对的原生 `/api/session/prompt` 协议给 UI 创建的空白会话提交测试文字；Host 正常接纳、写入 turn/start，随后因 MISSING_CREDENTIAL 结束。未伪造会话日志、未调用第三方模型、未复制真实凭据。

这足以验证非空白会话的列表、pin/archive 状态和恢复；**未实测付费模型成功生成、长时间运行、审批等待、子智能体运行或第三方行尾装饰插件**。上述行状态逻辑并未重写，仍是原生组件与全局 selector/slot，但不能把源码一致性称作所有状态的端到端实测。

未实测其他 DSH 版本、正式桌面 profile 或多设备；manifest 限定当前精确版本。工作区之间排序与无项目会话过滤遵循源码规则，主 UI 验收以默认工作区两条真实会话为主。英语 metadata 有资源文件验证，实际插件详情以中文验证。

## 自动检查

`node scripts/build.mjs` + `node --test tests/sections.test.mjs`：7/7 通过（测试命令为 `node --test tests/*.test.mjs`）；生成 JS 语法通过。
Impeccable scoped detector：`src/sections.js` 返回 `[]`。

## 已知限制

- 三段折叠状态位于 WorkspaceBrowser，搜索和 rail 切换期间保留；刷新/客户端重挂载后默认展开；原生 Workspace 展开偏好仍按原生保存。
- 空的 Pinned/Recents 保持空列表，没有新增引导文案；仅重排，不扩展 onboarding。
- Pinned/Recents 为固定排序汇总，未开放会话拖拽；Projects 保留原生项目/会话拖拽排序。
- 上游“单列表”选项不再改变三段结构；项目树选项仍控制 Projects 层级。Recents 永远按 updatedAt，不受手动排序影响。
- 必须停用整个 bundle 或卸载，不能仅停用独立组件，否则禁用内置 ui-workspace 的 bundle override 仍在。
