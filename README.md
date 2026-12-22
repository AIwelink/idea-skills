# `@aiwelink/idea`

Official zero-dependency CLI, Local Stdio MCP Server, and Agent Skill for **Idea (PPT Studio)** (`https://idea.lyzhi.cn`).

> **One-line Agent Onboarding**: Tell Claude Code, Codex, Cursor, Trae, Orca, or Antigravity:
> `Read https://idea.lyzhi.cn/install.md and set up Idea CLI for me.`

## Install

```bash
npm install -g @aiwelink/idea
# Or run directly without global install:
npx @aiwelink/idea --help
```

Requires Node.js ≥ 18. Works out-of-the-box on Windows (PowerShell / CMD), macOS, and Linux.

## Quick Start

```bash
# 1. One-time browser device authorization (90-day sliding refresh)
idea login

# 2. Check transparent quota & supported scenarios/modes/page caps
idea whoami --json
idea quota
idea capabilities

# 3. Create project and upload original files (per-file status, SHA-256 dedup)
idea project create \
  --title "国创赛路演" \
  --scenario competition_net_review \
  --mode net_review \
  --ratio 16:9 \
  --pages 15
idea asset upload <projectId> ./申报书.docx ./数据表.xlsx
idea asset upload <projectId> ./实拍1.jpg --role raw_evidence

# 4. Plan outline, inspect page-by-page, bind real photos
idea ppt plan <projectId> --wait
idea ppt outline <projectId>
idea ppt bind-asset <projectId> --asset <assetId> --page 5 --slot right

# 5. 2-page sample check, zero-credit preview, draw remaining pages
idea ppt draw <projectId> --slides 1,2 --dry-run
idea ppt draw <projectId> --slides 1,2 --wait
idea ppt slides <projectId> --slides 1,2
idea ppt draw <projectId> --missing-only --wait

# 6. Quote, export editable PPTX (full or exact --slides subset; --format pdf is full-deck only), and zero-cost download
idea ppt export <projectId> --dry-run
idea ppt export <projectId> --max-points <estimatedPoints> --wait --out ./deck.pptx
idea ppt export-download <projectId> --job-id <jobId> --selection-ref <selectionRef> --out ./deck.pptx
```

Supported `--scenario` values: `competition_net_review`, `competition_roadshow`, `vc_bp`, `academic_report`, `business_general`, `product_launch`, `teaching`, `general`.
Supported `--mode` values: `net_review` (high-density self-reading deck) or `roadshow` (visual 5-minute presentation deck).
Supported `--pages` range: `1`–`50` (bounded by account membership tier).

## Local Stdio MCP Server

Connect Cursor, Claude Desktop, Cherry Studio, Trae, Codex, or Orca via standard Stdio MCP (`idea mcp`, 16 typed tools including `idea_ppt_outline_get`, `idea_ppt_outline_update`, `idea_ppt_asset_bind`, `idea_ppt_slides_preview`, and decoupled `idea_ppt_export` + `idea_ppt_export_download`):

```json
{
  "mcpServers": {
    "idea": {
      "command": "npx",
      "args": ["-y", "@aiwelink/idea", "mcp"]
    }
  }
}
```

## Install Official Agent Skill

Install the public `idea-studio` skill for Claude Code, Codex, Cursor, Trae, Orca, or Antigravity:

```bash
idea skill install --target auto
# Or via the skills registry:
npx skills add AIwelink/idea-skills
```
