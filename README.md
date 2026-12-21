# Idea Skills & CLI (`@aiwelink/idea`)

Official zero-dependency CLI (`idea`) and Agent Skill (`idea-studio`) for **Idea (AI PPT & BP Studio)** — [https://idea.lyzhi.cn](https://idea.lyzhi.cn).

面向 **Claude Code / Codex / Cursor / Trae / Orca / Antigravity** 与开发者的 Idea 官方零依赖命令行与 Agent Skill：直传原始文档、数据表与高清实拍图，按「规划大纲 → 2 页定调 → 全套生成 → 导出可编辑 `.pptx`」标准流产出演示文稿，并无缝衔接 Web 画布在线精修。

---

## 快速安装（Install）

需要 Node.js ≥ 18（零运行时依赖，支持 Windows PowerShell/CMD、macOS、Linux）：

```bash
# 全局安装 CLI（推荐）
npm install -g @aiwelink/idea

# 或免安装直接运行
npx @aiwelink/idea --help
```

### 安装官方 Agent Skill（`idea-studio`）

```bash
# 方式一：通过 skills CLI 一键安装（推荐）
npx skills add AIwelink/idea-skills

# 方式二：使用内置命令安装到本机常用 Agent 目录
idea skill install --target all
# 或仅按当前宿主自动安装：
idea skill install --target auto
```

---

## 设备授权登录（One-Time Login）

采用 OAuth 2.0 Device Flow，一次浏览器确认即可获得 90 天滑动续期登录态：

```bash
idea login
idea whoami --json
idea quota --json
```

---

## 核心工作流（Core Workflow）

```bash
# 1. 创建项目并直传原始材料（支持 .docx / .pptx / .pdf / .xlsx / .csv / .md / 图片）
idea project create --title "国创赛路演" --ratio 16:9 --pages 12 --json
idea asset upload <projectId> ./申报书.docx ./数据表.xlsx --json
idea asset upload <projectId> ./实拍1.jpg ./实拍2.jpg --role raw_evidence --json

# 2. 规划大纲
idea ppt plan <projectId> --wait --json

# 3. 2 页定调（先预报价确认积分，再出前 2 页看视觉风格）
idea ppt draw <projectId> --slides 1,2 --dry-run --json
idea ppt draw <projectId> --slides 1,2 --wait --json

# 4. 补齐剩余页面并导出可编辑 PPTX
idea ppt draw <projectId> --missing-only --dry-run --json
idea ppt draw <projectId> --missing-only --wait --json
idea ppt export <projectId> --dry-run --json
idea ppt export <projectId> --max-points <estimatedPoints> --wait --out ./deck.pptx --json

# 5. 单页局部重绘（无需整套重画）
idea ppt redraw <projectId> --slide 3 --instruction "放大核心指标对比并精简正文" --dry-run --json
```

所有命令均支持 `--json`（纯 JSON 输出至 `stdout`，进度日志走 `stderr`），详见 [`skills/idea-studio/SKILL.md`](./skills/idea-studio/SKILL.md) 与 [`skills/idea-studio/references/commands.md`](./skills/idea-studio/references/commands.md)。

---

## 安全说明（Security & Guardrails）

1. **凭证隔离与零回显**：登录凭证仅存于本机用户配置目录（`0600` 权限，可用 `--config-dir` 或 `IDEA_CONFIG_DIR` 隔离），任何 `stdout`/`stderr`/错误日志绝不打印 Token，且下载导出文件时绝不向对象存储域名转发 `Authorization` 头。
2. **本地上传安全预检**：联网前自动拒绝目录整传、`.git`、`node_modules`、`.env`、私钥文件（`*.pem`/`*.key`）、可执行文件及超限文件。
3. **透明预报价与明确退出码**：重消耗操作均支持 `--dry-run` 预估积分并校验 `--max-points`；遇参数错误（`2`）、未登录（`3`）、积分不足（`4`）或任务在途（`5`）明确返回对应退出码，杜绝 Agent 死循环误扣费。
4. **轻量透明**：CLI 为零第三方运行时依赖的单文件 ESM 产物，仅负责受控公开 API (`/api/v1/cli/*`) 通信。

---

## 许可证与商标声明（License & Trademarks）

本项目基于 **[Apache License 2.0](./LICENSE)** 开源发布。  
根据 Apache-2.0 第 6 条约定，本许可证不授予对「Idea」、「荔知」、「Lyzhi」、「AIwelink」及相关图形标识的商标使用权。
