# `@aiwelink/idea`

Official zero-dependency Codex-Native CLI, Local Stdio MCP Server (28 typed tools, dual-chunk lazy-loaded), and Agent Skill for **Idea (PPT Studio)** (`https://idea.lyzhi.cn`).

> **One-line Agent Onboarding**: Tell Codex, Claude Code, Cursor, Trae, Orca, or Antigravity:
> `Read https://idea.lyzhi.cn/install.md and set up Idea CLI for me.`

## 10-Second Setup for Codex / Claude Code / Cursor

```bash
# 1. Preview safe incremental MCP + Skill setup (no files modified)
npx -y @aiwelink/idea setup codex --dry-run

# 2. Apply safely (preserves existing TOML/JSON sections & installs idea-studio Skill)
npx -y @aiwelink/idea setup codex --write

# 3. One-time browser device authorization (90-day sliding refresh)
npx -y @aiwelink/idea login

# 4. Run 6-point environment & MCP self-check
npx -y @aiwelink/idea doctor --json
```

Supports `codex`, `claude`, and `cursor` (add `--project` for project-scoped config).

## Install CLI

```bash
npm install -g @aiwelink/idea
# Or run directly without global install:
npx -y @aiwelink/idea --help
```

Requires Node.js ≥ 18. Works out-of-the-box on Windows (PowerShell / CMD), macOS, and Linux.

## Quick Start (v0.4.0 Codex-Native Workflow)

```bash
# 1. Create & bind workspace (.idea-workspace.json) — omit <projectId> on all subsequent commands
idea project create --title "国创赛智能水质监测路演" --scenario competition_net_review --mode net_review --ratio 16:9 --pages 12 --link --json
idea status --json

# 2. Preview & upload local folder recursively + auto OCR/VLM read + NDJSON streaming progress
idea asset upload ./materials --recursive --dry-run --json
idea asset upload ./materials --recursive --auto-read --wait --stream --json

# 3. Persist project visual bans & editorial rules (0 credits)
idea project prefs add --category visualBans --text "不要分子球和悬浮气泡" --json
idea project prefs add --category editorialRules --text "不要自曝短板，突出实测数据" --json

# 4. Plan outline & apply token-saving atomic patches (0 credits)
idea ppt plan --wait --stream --json
idea ppt outline-patch --expected-content-revision 1 --page 2 --replace "原指标==>实测精度 99.2%" --json

# 5. Pull entire workspace (project.json, outline.md, assets.json, prefs.json & slides/*.png) in 1 command
idea pull --dir ./.idea-work --json

# 6. 0-credit deck diagnosis, layout-ref swap, 2-page style try-on & targeted local edit
idea ppt diagnose --json
idea layout-refs --track competition --json
idea ppt edit --slide 2 --layout-ref <layoutId> --preserve-composition=false --instruction "采用左右双栏数据卡" --expected-source-revision 1 --dry-run --json
idea ppt draw --try-on --style-preset modern_tech --dry-run --json
idea ppt edit --slide 1 --mode local_composite --region 0.1,0.1,0.4,0.3 --instruction "放大实测数据标签" --expected-source-revision 1 --max-points 100 --wait --stream --json

# 7. 0-credit surgical SlideDocumentV1 text/table patch & editable PPTX export
idea ppt doc --slide 1 --expected-doc-revision 1 --patch-text "tb_title=2026 全国总决赛路演方案" --json
idea ppt export --dry-run --json
idea ppt export --max-points <est> --wait --stream --out ./final.pptx --json
```

## Local Stdio MCP Server (28 Typed Tools)

Connect Codex, Cursor, Claude Code, Cherry Studio, Trae, or Orca via standard Stdio MCP (`bin/idea-mcp.mjs` is lazy-loaded only when running `idea mcp`):

```toml
# ~/.codex/config.toml
[mcp_servers.idea]
command = "npx"
args = ["-y", "@aiwelink/idea", "mcp"]
```

Tools (28):
- **Auth & discovery (4)**: `idea_auth_status`, `idea_auth_login`, `idea_capabilities`, `idea_layout_references`
- **Projects & preferences (4)**: `idea_project_list`, `idea_project_create`, `idea_project_update`, `idea_project_prefs`
- **Assets & reading (3)**: `idea_asset_upload` (`recursive`/`autoRead`/`dryRun`), `idea_asset_list`, `idea_asset_read`
- **Outline, diagnosis & real photos (8)**: `idea_ppt_plan`, `idea_ppt_outline_get`, `idea_ppt_outline_update`, `idea_ppt_outline_set`, `idea_ppt_outline_patch`, `idea_ppt_diagnose`, `idea_ppt_asset_bind`, `idea_ppt_slide_assets`
- **Draw, try-on, preview & refinement (6)**: `idea_ppt_draw`, `idea_ppt_slides_preview`, `idea_ppt_redraw`, `idea_ppt_slide_edit`, `idea_canvas_image`, `idea_ppt_slide_doc`
- **Export & status (3)**: `idea_ppt_export`, `idea_ppt_export_download`, `idea_job_status`

## Install Official Agent Skill

```bash
idea skill install --target auto
# Or via the skills registry:
npx skills add AIwelink/idea-skills
```
