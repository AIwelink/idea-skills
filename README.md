# `@aiwelink/idea` → 已迁移至 [`@lyzhi/idea`](https://github.com/lyzhi-hq/idea-skills) / Moved to `@lyzhi/idea`

> **迁移提示 / Migration Notice**
>
> - **中文**：`@aiwelink/idea` 已正式迁移至 [**`@lyzhi/idea`**](https://www.npmjs.com/package/@lyzhi/idea)（新仓库：[`lyzhi-hq/idea-skills`](https://github.com/lyzhi-hq/idea-skills)）。当前 `@aiwelink/idea` 仅作为轻量兼容转发包，自动转发全部 CLI 与 MCP 请求至 `@lyzhi/idea`（`^0.5.0`），确保老用户零中断过渡。请尽快卸载旧包并迁移至 `@lyzhi/idea`。
> - **English**: `@aiwelink/idea` has officially moved to [**`@lyzhi/idea`**](https://www.npmjs.com/package/@lyzhi/idea) under [`lyzhi-hq/idea-skills`](https://github.com/lyzhi-hq/idea-skills). Starting from `v0.4.1`, `@aiwelink/idea` is a thin compatibility wrapper that forwards all CLI commands and MCP stdio requests directly to `@lyzhi/idea` (`^0.5.0`) with zero disruption. Please migrate to `@lyzhi/idea`.

## 快速迁移指南 / How to Migrate

### 1. 卸载旧包并全局安装新包 / Uninstall & Install Globally

```bash
npm uninstall -g @aiwelink/idea && npm install -g @lyzhi/idea
```

### 2. 使用 `npx` 临时运行 / Run via `npx`

```bash
npx -y @lyzhi/idea --help
```

### 3. 替换 MCP Server 配置 / Update MCP Server Command

在 Codex / Claude Code / Cursor / Trae / Orca 等客户端配置中，将 MCP 启动命令替换为：

```bash
npx -y @lyzhi/idea mcp
```

> 说明：在 `mcp`、`--json` 或设置环境变量 `IDEA_SILENCE_DEPRECATION=1` 时，本兼容包会保持完全静默，不污染 MCP stdio 或 JSON stdout。

## 官方链接 / Official Links

- 新仓库 / New Repository: https://github.com/lyzhi-hq/idea-skills
- npm 新包 / New npm Package: https://www.npmjs.com/package/@lyzhi/idea
- 荔知科研 / Product: https://idea.lyzhi.cn
