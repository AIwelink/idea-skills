# Idea CLI (`@aiwelink/idea` / `idea`) Command Reference

Invoke via global `idea <cmd>` (`npm i -g @aiwelink/idea`) or zero-install `npx @aiwelink/idea <cmd>`.
Base endpoint defaults to `https://idea.lyzhi.cn` (override with `IDEA_API_BASE_URL` or `--api-base`).
All commands accept `--json` (pure JSON on `stdout`, progress logs on `stderr`) and `--config-dir <path>` (override credential directory).

## Exit Codes

| Code | Meaning | Agent Action |
|---|---|---|
| `0` | Success | Continue workflow |
| `1` | Transient server/network error | Safe to retry with the same `--idempotency-key` |
| `2` | Invalid arguments / local file rejected / non-busy 409 conflict (`IDEMPOTENCY_KEY_CONFLICT`, `EXPORT_REQUOTE_REQUIRED`) / CLI upgrade required | **Stop** — fix parameters or re-quote, do not blind-retry |
| `3` | Not logged in or device revoked (`AUTH_REQUIRED`) | **Stop** — prompt user to run `idea login` |
| `4` | Insufficient credits or quota (`INSUFFICIENT_QUOTA`) | **Stop** — share `details.rechargeUrl` |
| `5` | Resource already has an active job (`JOB_IN_PROGRESS`) | **Stop** — poll `idea ppt status <details.jobId> --wait --json` |
| `6` | Short-term burst rate limit (`RATE_LIMITED`) | Sleep `details.retryAfterSec`, then retry |

## Account & Capabilities

```bash
idea login [--device-name "<name>"] [--no-browser|--no-open] [--json]
idea logout [--json]
idea whoami [--json]
idea auth login|status|logout [--verify] [--no-open] [--json]
idea quota [--json]           # alias: idea status
idea capabilities [--json]
```

## Projects

```bash
idea project create --title "<title>" [--topic "<topic>"] [--scenario <scenario>] [--mode net_review|roadshow] [--ratio 16:9|4:3] [--pages <1-50>] [--style "<style>"] [--idempotency-key <key>] [--json]
idea project list [--json]
idea project show <projectId> [--json]
idea project open <projectId> [--no-browser|--no-open] [--json]
```

- `--scenario`: `competition_net_review` | `competition_roadshow` | `vc_bp` | `academic_report` | `business_general` | `product_launch` | `teaching` | `general`
- `--mode` (alias `--delivery-mode`): `net_review` (high-density self-reading deck) | `roadshow` (visual 5-minute defense deck)
- `--pages`: `1`–`50` (capped by account tier: free `12`, basic `20`, pro `30`, enterprise `50`; inspect via `idea capabilities --json` and `idea quota --json`)

## Assets

Limits: max `50` files and `300 MiB` per project. Single-file limits: `.docx`/`.pptx` ≤ 100 MB, `.pdf` ≤ 49 MB, `.xlsx`/`.csv`/`.tsv`/images ≤ 20 MB, `.txt`/`.md` ≤ 5 MB. Duplicate files in the same project are deduplicated automatically by SHA-256.

```bash
idea asset upload <projectId> <file1> [file2 ...] [--role raw_evidence|style_reference|brand_logo|chart_screenshot|dataset_tabular|content_doc|template_ref] [--json]
idea asset list <projectId> [--json]
```

## PPT Generation & Export

```bash
# 1. Plan outline
idea ppt plan <projectId> [--pages <1-50>] [--scenario <scenario>] [--mode net_review|roadshow] [--requirements "<notes>"] [--dry-run] [--wait] [--idempotency-key <key>] [--json]

# 2. Draw 2-page style check or remaining pages
idea ppt draw <projectId> [--slides 1,2] [--missing-only] [--dry-run] [--wait] [--idempotency-key <key>] [--json]

# 3. Incremental single-page redraw
idea ppt redraw <projectId> --slide <pageNumber> --instruction "<revision>" [--style "<style>"] [--dry-run] [--wait] [--idempotency-key <key>] [--json]

# 4. Export editable PPTX or PDF (pass --max-points <estimatedPoints> from --dry-run on formal commit)
idea ppt export <projectId> [--out ./deck.pptx] [--format pptx|pdf] [--slides 1,2] [--force-reconvert] [--max-points <n>] [--dry-run] [--wait] [--idempotency-key <key>] [--json]

# 5. Poll job status
idea ppt status <jobId> [--wait] [--json]
```

## Local Stdio MCP Server (`idea mcp`)

Start the JSON-RPC 2.0 Stdio MCP server (supports both NDJSON and `Content-Length` framing; pure JSON-RPC on `stdout`, logs on `stderr`):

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

Available MCP tools: `idea_auth_status`, `idea_auth_login` (`action: "start" | "poll"`), `idea_capabilities`, `idea_project_list`, `idea_project_create`, `idea_asset_upload`, `idea_ppt_plan`, `idea_ppt_draw`, `idea_ppt_redraw`, `idea_ppt_export`, `idea_job_status`. Errors return `isError: true` with `code` and `retryable` (`false` for `402` / `409` / `INVALID_INPUT` / `AUTH_REQUIRED`).

## Skill Installation

```bash
npx skills add AIwelink/idea-skills
idea skill install [--target auto|claude|claude-code|codex|cursor|trae|orca|antigravity|windsurf|opencode|openclaw|workbuddy|generic|all] [--project] [--dir <customPath>] [--json]
idea skill status [--project] [--json]
```

## JSON Response & Error Envelope Examples

### Error Envelope (all non-zero exits with `--json`)

Structured error details always live under the `details` object:

- **`JOB_IN_PROGRESS` (exit `5`)** — read `details.jobId`:
```json
{
  "error": true,
  "code": "JOB_IN_PROGRESS",
  "exitCode": 5,
  "message": "当前项目或页面已有在途任务，请先查询任务状态",
  "details": { "code": "JOB_IN_PROGRESS", "jobId": "job_0123456789abcdef" }
}
```

- **`INSUFFICIENT_QUOTA` (exit `4`)** — read `details.rechargeUrl`, `details.requiredPoints`, `details.availablePoints`:
```json
{
  "error": true,
  "code": "INSUFFICIENT_QUOTA",
  "exitCode": 4,
  "message": "积分不足，未提交任务",
  "details": {
    "code": "INSUFFICIENT_QUOTA",
    "requiredPoints": 200,
    "availablePoints": 100,
    "rechargeUrl": "https://idea.lyzhi.cn/membership"
  }
}
```

- **`RATE_LIMITED` (exit `6`)** — read `details.retryAfterSec`:
```json
{
  "error": true,
  "code": "RATE_LIMITED",
  "exitCode": 6,
  "message": "CLI 请求过于频繁，请 12 秒后再试",
  "details": { "code": "RATE_LIMITED", "retryAfterSec": 12 }
}
```

- **Parameter / Idempotency / Requote Conflict (exit `2`)** — e.g. `IDEMPOTENCY_KEY_CONFLICT` or `EXPORT_REQUOTE_REQUIRED` (read `details.estimatedPoints` / `details.maxPoints` and re-run `--dry-run --json`):
```json
{
  "error": true,
  "code": "EXPORT_REQUOTE_REQUIRED",
  "exitCode": 2,
  "message": "导出转换预计消耗 300 积分，超出确认上限 0 积分，请先执行 --dry-run 重新确认转换报价",
  "details": {
    "code": "EXPORT_REQUOTE_REQUIRED",
    "estimatedPoints": 300,
    "maxPoints": 0
  }
}
```

### Key Success Payloads (`--json`)

- `idea ppt draw <projectId> --slides 1,2 --dry-run --json`:
```json
{
  "dryRun": true,
  "action": "ppt.draw",
  "projectId": "prj_xxx",
  "slideCount": 2,
  "slidePages": [1, 2],
  "unitPoints": 100,
  "estimatedPoints": 200,
  "availablePoints": 1200,
  "sufficient": true,
  "estimatedDurationSec": 30,
  "rechargeUrl": "https://idea.lyzhi.cn/membership"
}
```

- `idea ppt export <projectId> --wait --out ./deck.pptx --json`:
```json
{
  "status": "ready",
  "projectId": "prj_xxx",
  "format": "pptx",
  "outputPath": "/abs/path/to/deck.pptx",
  "bytesWritten": 4829104,
  "webUrl": "https://idea.lyzhi.cn/projects/prj_xxx"
}
```
