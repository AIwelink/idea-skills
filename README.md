# `@aiwelink/idea` → Moved to [`@lyzhi/idea`](https://github.com/lyzhi-hq/idea-skills)

**`@aiwelink/idea` has moved to [`@lyzhi/idea`](https://www.npmjs.com/package/@lyzhi/idea) under [`lyzhi-hq/idea-skills`](https://github.com/lyzhi-hq/idea-skills).**

Starting from `v0.4.1`, `@aiwelink/idea` is a thin compatibility wrapper that forwards all CLI commands and MCP stdio requests directly to `@lyzhi/idea` (`^0.5.0`), so existing Codex / Claude Code / Cursor setups keep working with zero disruption.

## Migrate to `@lyzhi/idea`

```bash
# CLI
npm uninstall -g @aiwelink/idea
npm install -g @lyzhi/idea

# MCP Server
npx -y @lyzhi/idea mcp
```

See the new official repository for full documentation and skills:
- Repository: https://github.com/lyzhi-hq/idea-skills
- Product: https://idea.lyzhi.cn
