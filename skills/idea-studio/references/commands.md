# Idea CLI (`@aiwelink/idea` v0.4.0 / `idea`) Command & 28-Tool MCP Reference

Invoke via global `idea <cmd>` (`npm i -g @aiwelink/idea`) or zero-install `npx -y @aiwelink/idea <cmd>`.
Base endpoint defaults to `https://idea.lyzhi.cn` (override with `IDEA_API_BASE_URL` or `--api-base`).
All commands accept `--json` (pure JSON on `stdout`, logs & `--stream` NDJSON on `stderr`), `--project-id <id>`, and `--config-dir <path>`.
When `.idea-workspace.json` is linked (`idea link` or `idea project create --link`), `<projectId>` may be omitted on all project, asset, PPT, and canvas commands.

## Exit Codes & Self-Healing Error Envelope

Every `--json` error and MCP `isError: true` response returns:
`{ ok: false, error: true, code, exitCode, message, retryable, nextAction, suggestedCommand?, details? }`

| Code | Meaning | `retryable` | Agent Action (`nextAction`) |
|---|---|---:|---|
| `0` | Success | — | Continue workflow (check `nextStep` & `warnings`) |
| `1` | Transient server/network/poll timeout | `true` | Retry with the same `--idempotency-key` or poll `jobId` |
| `2` | Invalid input / guardrail 409 / 422 (`PROJECT_NOT_LINKED`, `REVISION_CONFLICT`, `OUTLINE_PATCH_REJECTED`, `SAMPLE_CONFIRM_REQUIRED`, `PRICE_EXCEEDED_MAX_POINTS`, `EXPORT_REQUOTE_REQUIRED`, `INVALID_LAYOUT_REFERENCE`, `CHANNEL_CAPABILITY_UNSUPPORTED`, `IDEMPOTENCY_KEY_CONFLICT`) | `false` | **Stop** — execute `suggestedCommand` (refresh revision, fix patch ops, or re-quote with `--dry-run`) |
| `3` | Not logged in / revoked (`AUTH_REQUIRED`) | `false` | Prompt user to run `idea login` |
| `4` | Insufficient credits (`INSUFFICIENT_QUOTA`) | `false` | Share `details.rechargeUrl` and required vs available points |
| `5` | Active job exists (`JOB_IN_PROGRESS`) | `false` | Poll `idea ppt status <details.jobId> --wait --stream --json` |
| `6` | Burst rate limit (`RATE_LIMITED`) | `true` | Wait `details.retryAfterSec` seconds, then retry once |

## Onboarding, Doctor & Workspace Context (v0.4.0)

```bash
idea setup codex|claude|cursor [--project] [--write] [--dry-run] [--command <bin>] [--json]
idea doctor [--json]                                  # 6-point check: runtime, auth, connectivity+v0.4, quota/channel, MCP self-check, host integrations
idea link <projectId> [--save-dir ./.idea-work] [--title "<title>"] [--json]
idea unlink [--json]
idea status [--json]                                  # linked workspace + project summary + quota/channelCapabilities
idea pull [projectId] [--dir ./.idea-work] [--slides 1,2] [--variant source|converted|both] [--skip-images] [--json]
```

## Account, Quota, Presets & Layout References

```bash
idea login [--device-name "<name>"] [--no-browser|--no-open] [--json]
idea logout [--json]
idea whoami [--json]
idea auth login|status|logout [--verify] [--no-open] [--json]
idea quota [--json]
idea capabilities [--json]
idea style-presets [--json]                           # 12 built-in style presets (0 credits)
idea layout-refs [--track <t>] [--q "<kw>"] [--limit 20] [--offset 0] [--json]   # approved layout references (0 credits)
```

## Projects & Preference Memory (0 Credits)

```bash
idea project create --title "<title>" [--topic "<topic>"] [--scenario <scenario>] [--mode net_review|roadshow] [--ratio 16:9|4:3] [--pages <1-50>] [--style-preset <id>] [--style "<style>"] [--link] [--json]
idea project update [projectId] [--title "<title>"] [--style-preset <id|none>] [--style "<style>"] [--ratio 16:9|4:3] [--scenario <scenario>] [--mode net_review|roadshow] [--requirements "<notes>"] [--expected-content-revision <n>] [--expected-tokens-revision <n>] [--json]
idea project prefs [projectId] list [--json]
idea project prefs [projectId] add --category visualBans|editorialRules|stylePreferences|toneRules --text "<rule>" [--page N] [--expected-dossier-revision <n>] [--json]
idea project prefs [projectId] toggle <id> (--enable | --disable) [--expected-dossier-revision <n>] [--json]
idea project prefs [projectId] remove <id1,id2> [--expected-dossier-revision <n>] [--json]
idea project list [--json]
idea project show [projectId] [--json]
idea project open [projectId] [--no-browser|--no-open] [--json]
```

## Assets, Recursive Upload & Auto-Read (0 Credits)

Limits: max `50` files and `300 MiB` per project (SHA-256 deduplicated, per-file status).

```bash
# Preview recursive scan (skips .git, node_modules, .env*, hidden/secret/archive/unsupported files -> skipped[])
idea asset upload [projectId] ./materials --recursive --dry-run --json
# Upload + auto-trigger OCR/VLM + wait with NDJSON progress events on stderr
idea asset upload [projectId] ./materials --recursive --auto-read --wait --stream [--role raw_evidence] [--json]
idea asset list [projectId] [--json]
idea asset read [projectId] [--retry] [--asset-id <id>] [--json]
idea asset evidence [projectId] --query "<keywords>" [--asset-ids id1,id2] [--limit 12] [--json]
idea asset role [projectId] <assetId> (--role <role> | --clear-role) [--json]
idea asset download [projectId] <assetId> --out ./.idea-work/fig.jpg [--json]
```

## PPT Outline, Diagnosis, Try-On, Refinement & Export

```bash
# 1. Plan, inspect, or apply atomic incremental outline patches (0 credits)
idea ppt plan [projectId] [--pages <1-50>] [--scenario <scenario>] [--mode net_review|roadshow] [--requirements "<notes>"] [--dry-run] [--wait] [--stream] [--json]
idea ppt outline [projectId] [--json]
idea ppt outline-patch [projectId] --expected-content-revision <rev> --page <N> (--set-title "<t>" | --replace "old==>new" | --set-bullet "0=text" | --append-bullet "text" | --remove-bullet <idx>) [--json]
idea ppt outline-patch [projectId] --expected-content-revision <rev> --ops-file ./ops.json [--json]
idea ppt outline-update [projectId] --mode replace --file ./outline.json [--expected-content-revision <rev>] [--json]

# 2. Real-photo binding & unbinding (0 credits; up to 6 photos/slide)
idea ppt bind-asset [projectId] --asset <assetId> --page <N> [--slot right|left|center|bottom_strip|auto] [--crop-mode contain|cover|smart_cover] [--layout-mode hybrid|full_bleed_evidence] [--caption "<text>"] [--expected-meta-revision <n>] [--replace] [--json]
idea ppt bind-asset [projectId] --unbind --page <N> [--expected-meta-revision <n>] [--json]

# 3. 0-credit deck diagnosis (all | aesthetics | evidence | density | consistency)
idea ppt diagnose [projectId] [--focus all] [--slides 1,3,5] [--json]

# 4. Sample draw, 2-page style try-on, and local preview persistence
idea ppt draw [projectId] --slides 1,2 --dry-run --json
idea ppt draw [projectId] --slides 1,2 --wait --stream --json
idea ppt draw [projectId] --try-on --style-preset <id> [--target-bg #FAF6EE] [--max-points 200] --dry-run --json
idea ppt draw [projectId] --apply-remaining --anchor-slides 1,2 [--max-points <est>] --wait --stream --json
idea ppt slides [projectId] [--slides 1,2] [--save-dir ./.idea-work/slides] [--variant source|converted|both] [--json]

# 5. 0-credit surgical SlideDocumentV1 read & text/table/layer patch
idea ppt doc [projectId] --slide <N> [--include-full] [--json]
idea ppt doc [projectId] --slide <N> --expected-doc-revision <rev> --patch-text "tb_1=2026 总决赛方案" [--patch-table "tbl_1:0,1=99.4%"] [--delete-layer sh_9] [--patch-file ./patch.json] [--json]

# 6. Single-slide 4-mode edit & approved layout-reference swap
idea ppt edit [projectId] --slide <N> --layout-ref <layoutId> --preserve-composition=false --instruction "<change>" --expected-source-revision <rev> --dry-run --json
idea ppt edit [projectId] --slide <N> --mode local_composite --region 0.6,0.2,0.35,0.4 --instruction "<change>" --expected-source-revision <rev> --max-points 100 --wait --stream --save-dir ./.idea-work/slides --json
idea ppt edit list|cancel|reconcile [projectId] ... [--json]

# 7. Full-page redraw & decoupled export/download
idea ppt redraw [projectId] --slide <N> --instruction "<revision>" [--style "<style>"] [--dry-run] [--wait] [--stream] [--json]
idea ppt export [projectId] [--slides 1,2] [--format pptx] --dry-run --json
idea ppt export [projectId] [--slides 1,2] [--format pptx] --max-points <est> [--expected-revision <rev>] [--expected-slide-ids id1,id2] [--wait] [--stream] [--out ./deck.pptx] [--json]
idea ppt export-download [projectId] --out ./deck.pptx [--format pptx|pdf] [--job-id <jobId>] [--selection-ref <ref>] [--slides 1,2] [--json]
idea ppt status <jobId> [--selection-ref <ref>] [--wait] [--stream] [--json]
```

## Streaming NDJSON Progress (`--wait --stream`)

Emitted to `stderr` (one JSON object per line; `stdout` remains a single valid JSON object):
`{"event":"progress","ts":"2026-12-27T01:00:00.000Z","scope":"job","jobId":"job_1","status":"DRAWING","completed":1,"total":2,"percent":50,"elapsedSec":12}`

## Canvas 7-Mode Image & Cutout Engine

```bash
idea canvas image [projectId] --mode remove_bg --source-asset <assetId> --dry-run --json
idea canvas image [projectId] --mode remove_bg --source-asset <assetId> --max-points 100 --wait --save-dir ./.idea-work/canvas --json
idea canvas image status|cancel|reconcile [projectId] ... [--json]
```

## Local Stdio MCP Server (`idea mcp` — 28 Typed Tools)

Tool catalog (28):
- **Auth & discovery (4)**: `idea_auth_status`, `idea_auth_login`, `idea_capabilities`, `idea_layout_references`
- **Projects & preferences (4)**: `idea_project_list`, `idea_project_create`, `idea_project_update`, `idea_project_prefs`
- **Assets & reading (3)**: `idea_asset_upload`, `idea_asset_list`, `idea_asset_read`
- **Outline, diagnosis & real photos (8)**: `idea_ppt_plan`, `idea_ppt_outline_get`, `idea_ppt_outline_update`, `idea_ppt_outline_set`, `idea_ppt_outline_patch`, `idea_ppt_diagnose`, `idea_ppt_asset_bind`, `idea_ppt_slide_assets`
- **Draw, try-on, preview & refinement (6)**: `idea_ppt_draw`, `idea_ppt_slides_preview`, `idea_ppt_redraw`, `idea_ppt_slide_edit`, `idea_canvas_image`, `idea_ppt_slide_doc`
- **Export & status (3)**: `idea_ppt_export`, `idea_ppt_export_download`, `idea_job_status`

## Key Error Envelope Details (`--json`)

- **`EXPORT_REQUOTE_REQUIRED` / `PRICE_EXCEEDED_MAX_POINTS` (exit `2`)**: returns `details.estimatedPoints`, `details.maxPoints`, `nextAction: "requote_with_dry_run"`, and `suggestedCommand`.
- **`REVISION_CONFLICT` (exit `2`)**: returns current revision (`currentContentRevision` / `currentDossierRevision` / `currentSourceRevision` / `currentDocRevision`) and refresh command.
- **`OUTLINE_PATCH_REJECTED` (exit `2`)**: returns `details.currentSlide` with `[0]` numbered bullets and `failedOpIndex` with 0 writes.
- **`JOB_IN_PROGRESS` (exit `5`)** (`details.jobId`), **`INSUFFICIENT_QUOTA` (exit `4`)** (`details.rechargeUrl`), **`RATE_LIMITED` (exit `6`)** (`details.retryAfterSec`): all include `ok: false`, `retryable`, `nextAction`, and `suggestedCommand`.
