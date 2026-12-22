# Idea CLI (`@aiwelink/idea` / `idea`) Command & MCP Reference

Invoke via global `idea <cmd>` (`npm i -g @aiwelink/idea`) or zero-install `npx @aiwelink/idea <cmd>`.
Base endpoint defaults to `https://idea.lyzhi.cn` (override with `IDEA_API_BASE_URL` or `--api-base`).
All commands accept `--json` (pure JSON on `stdout`, progress logs on `stderr`) and `--config-dir <path>` (override credential directory).

## Exit Codes

| Code | Meaning | Agent Action |
|---|---|---|
| `0` | Success | Continue workflow (check `nextStep` & `warnings`) |
| `1` | Transient server/network error | Safe to retry with the same `--idempotency-key` |
| `2` | Invalid arguments / local file rejected / non-busy 409 (`SAMPLE_CONFIRM_REQUIRED`, `SLIDE_ASSET_SLOT_FULL`, `IDEMPOTENCY_KEY_CONFLICT`, `EXPORT_REQUOTE_REQUIRED`) / CLI upgrade required | **Stop** — follow guidance or re-quote, do not blind-retry |
| `3` | Not logged in or device revoked (`AUTH_REQUIRED`) | **Stop** — prompt user to run `idea login` |
| `4` | Insufficient credits or quota (`INSUFFICIENT_QUOTA`) | **Stop** — share `details.rechargeUrl` |
| `5` | Resource already has an active job (`JOB_IN_PROGRESS`) | **Stop** — poll `idea ppt status <details.jobId> --wait --json` |
| `6` | Short-term burst rate limit (`RATE_LIMITED`) | Sleep `details.retryAfterSec`, then retry |

## Account & Capabilities

```bash
idea login [--device-name "<name>"] [--no-browser|--no-open] [--json]
idea logout [--json]
idea whoami [--json]          # returns both authorizedDevice and currentClient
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
- `--pages`: `1`–`50` (capped by account tier: free `12`, basic `20`, pro `30`, enterprise `50`)

## Assets (Per-File Batch Upload)

Limits: max `50` files and `300 MiB` per project. Single-file limits: `.docx`/`.pptx` ≤ 100 MB, `.pdf` ≤ 49 MB, `.xlsx`/`.csv`/`.tsv`/images ≤ 20 MB, `.txt`/`.md` ≤ 5 MB. Duplicate files are deduplicated by SHA-256. Each file is uploaded independently so a single bad file reports its exact `reason` without blocking healthy files in the batch.

```bash
idea asset upload <projectId> <file1> [file2 ...] [--role raw_evidence|style_reference|brand_logo|chart_screenshot|dataset_tabular|content_doc|template_ref] [--json]
idea asset list <projectId> [--json]
```

## PPT Workflow (4 Confirmation Gates)

```bash
# 1. Plan outline
idea ppt plan <projectId> [--pages <1-50>] [--scenario <scenario>] [--mode net_review|roadshow] [--requirements "<notes>"] [--dry-run] [--wait] [--idempotency-key <key>] [--json]

# 2. Inspect & lightly revise page-by-page outline (0 credits)
idea ppt outline <projectId> [--json]
idea ppt outline-update <projectId> --page <N> --title "<title>" [--bullets "pt1||pt2"] [--expected-revision <rev>] [--json]
idea ppt outline-update <projectId> --file ./outline-patch.json [--expected-revision <rev>] [--json]

# 3. Bind real photos (raw_evidence passthrough, anti-silent-overwrite)
idea ppt bind-asset <projectId> --asset <assetId> --page <N> [--slot right|left|center|bottom_strip|auto] [--caption "<caption text>"] [--role raw_evidence|style_reference] [--replace] [--json]

# 4. Draw 2-page sample first, preview at 0 credits, then draw remaining pages
idea ppt draw <projectId> --slides 1,2 --dry-run --json
idea ppt draw <projectId> --slides 1,2 --wait --json
idea ppt slides <projectId> [--slides 1,2] [--json]
# After user confirms sample visuals:
idea ppt draw <projectId> --missing-only --dry-run --json
idea ppt draw <projectId> --missing-only --wait --json
# Explicit override (only when user authorized full batch skipping 2-page sample):
idea ppt draw <projectId> --missing-only --confirm-batch --wait --json

# 5. Incremental single-page redraw
idea ppt redraw <projectId> --slide <pageNumber> --instruction "<revision>" [--style "<style>"] [--dry-run] [--wait] [--idempotency-key <key>] [--json]

# 6. Export editable PPTX/PDF (--slides subset requires --format pptx; --format pdf is full-deck only)
idea ppt export <projectId> [--slides 7] [--format pptx] --dry-run --json
idea ppt export <projectId> [--slides 7] [--format pptx] --max-points <estimatedPoints> [--expected-revision <rev>] [--expected-slide-ids id1,id2] [--wait] [--out ./deck.pptx] [--idempotency-key <key>] [--json]

# 7. Zero-credit idempotent download of completed export (pass --job-id & --selection-ref from export/status to pin exact slide snapshot)
idea ppt export-download <projectId> --out ./deck.pptx [--format pptx|pdf] [--job-id <jobId>] [--selection-ref <selectionRef>] [--slides 7] [--json]
idea ppt export <projectId> --download-only --out ./deck.pptx [--format pptx|pdf] [--job-id <jobId>] [--selection-ref <selectionRef>] [--slides 7] [--json]

# 8. Poll job status (returns page details, outlineSummary for plan jobs, selectionRef & download metadata for export jobs)
idea ppt status <jobId> [--selection-ref <selectionRef>] [--wait] [--json]
```

## Local Stdio MCP Server (`idea mcp`)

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

Available MCP tools (16):
- Auth & discovery: `idea_auth_status`, `idea_auth_login` (`action: "start" | "poll"`), `idea_capabilities`
- Projects & assets: `idea_project_list`, `idea_project_create`, `idea_asset_upload`
- Outline & real-photo binding: `idea_ppt_plan`, `idea_ppt_outline_get`, `idea_ppt_outline_update`, `idea_ppt_asset_bind`
- Draw & preview: `idea_ppt_draw`, `idea_ppt_slides_preview` (`includeImages: true` returns up to 4 MCP image blocks), `idea_ppt_redraw`
- Export & status: `idea_ppt_export` (bounded `waitSeconds ≤ 25`, returns `status: "running"` cleanly without timeout), `idea_ppt_export_download` (0-credit idempotent local save with full integrity fields), `idea_job_status` (`waitSeconds ≤ 25`)

## Protocol Guidance Fields (`nextStep` & `warnings`)

Key responses include:
- `nextStep`: `confirm_upload_manifest` | `confirm_outline` | `bind_raw_assets` | `confirm_sample_style` | `confirm_export` | `poll_job` | `download_export` | `done`
- `warnings`: `string[]` (e.g. unbound `raw_evidence` photos before draw, partial export missing pages + exact retry command)
- Export & download integrity fields: `requestedPages`, `includedPages`, `missingPages`, `imageFallbackPages`, `isPartial`, `warnings`

## Key Error Envelope Examples (`--json`)

- **`SAMPLE_CONFIRM_REQUIRED` (exit `2`, MCP `retryable: false`)**:
```json
{
  "error": true,
  "code": "SAMPLE_CONFIRM_REQUIRED",
  "exitCode": 2,
  "message": "该项目尚未产出任何样张页，请先试画第 1, 2 页确认视觉风格后再批量绘制",
  "details": {
    "completedSlideCount": 0,
    "requestedSlideCount": 15,
    "recommendedSampleSlides": [1, 2],
    "sampleEstimatedPoints": 200,
    "batchEstimatedPoints": 1500,
    "nextStep": "confirm_sample_style"
  }
}
```

- **`SLIDE_ASSET_SLOT_FULL` (exit `2`, MCP `retryable: false`)**:
```json
{
  "error": true,
  "code": "SLIDE_ASSET_SLOT_FULL",
  "exitCode": 2,
  "message": "第 5 页的 right 槽位已绑定素材，请拆页或显式传 replace: true",
  "details": {
    "pageIndex": 5,
    "maxAssetsPerSlide": 4,
    "currentBoundAssets": [{ "assetId": "ast_1", "role": "raw_evidence", "slot": "right" }],
    "suggestion": "建议将多张实拍图拆分到相邻页面，或显式传入 replace: true 覆盖当前绑定。"
  }
}
```

- **`EXPORT_REQUOTE_REQUIRED` (exit `2`)**: returns `details.estimatedPoints` and `details.maxPoints` when cached deck changed or cost exceeded confirmed cap; re-run `--dry-run` before submitting.
- **`JOB_IN_PROGRESS` (exit `5`)** (`details.jobId`) / **`INSUFFICIENT_QUOTA` (exit `4`)** (`details.rechargeUrl`) / **`RATE_LIMITED` (exit `6`)** (`details.retryAfterSec`): all follow the same `{ error: true, code, exitCode, message, details }` envelope.
