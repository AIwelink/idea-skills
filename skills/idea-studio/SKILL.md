---
name: idea-studio
description: Use `@aiwelink/idea` (`idea`) v0.4.0 Codex-Native CLI & 28-tool Stdio MCP Server to onboard in 10s (`setup`/`doctor`), bind workspaces (`link`/`pull`), recursively upload & auto-read materials, manage preference memory, apply token-saving outline patches, run 0-credit deck diagnosis, swap approved layouts or 2-page style try-on, perform 0-credit editable-layer fixes, and export editable PPTX decks on Idea (https://idea.lyzhi.cn).
---

# Idea Studio CLI & MCP Workflow (v0.4.0)

## Role Division Manifesto

- **You (Codex / Claude Code / Cursor / local coding agent)** are the **Lead Designer & Story Writer**: own research, narrative structure, copy polish, preference rules, and frame-by-frame visual QC.
- **`@aiwelink/idea` v0.4.0** is your **Cloud Rendering, Diagnosis, Refinement & Editable PPTX Engine**: recursive upload with auto OCR/VLM reading, 0-credit deck diagnosis, persistent preference/ban memory, atomic incremental outline patches, approved layout-reference swaps, 2-page style try-on, 4-mode slide editing, 7-mode canvas image/cutout (`remove_bg`), 0-credit `SlideDocumentV1` text/table edits, and high-fidelity editable `.pptx` export.
- Run via `idea <cmd> --json` (or `npx -y @aiwelink/idea <cmd> --json`) or Stdio MCP (`npx -y @aiwelink/idea mcp`). Progress logs and `--wait --stream` NDJSON events go to `stderr`; pure JSON goes to `stdout`.
- Read `references/commands.md` on demand for complete flags, 28 MCP tools, and error schemas.

## 10-Second Onboarding & Workspace Binding

1. **Configure Host & Run 6-Point Health Check**:
   - Preview config diff first: `idea setup codex --dry-run --json` (or `claude` / `cursor`, add `--project` for repo-scoped config).
   - Apply safely (preserves existing TOML/JSON entries): `idea setup codex --write --json`.
   - Verify runtime, auth, connectivity, v0.4 features, quota/channel capabilities, and local MCP server: `idea doctor --json`.
2. **Bind Current Directory to a Project (Stop Repeating `<projectId>`)**:
   - `idea project create --title "<title>" --scenario competition_net_review --link --json` (writes `.idea-workspace.json`, never stores tokens), OR `idea link <projectId> --json`.
   - Once linked, omit `<projectId>` across project, asset, PPT, and canvas commands (`idea status --json`, `idea pull --dir ./.idea-work --json`, `idea ppt diagnose --json`).
   - Use `idea pull --dir ./.idea-work --json` (0 credits) to fetch `project.json`, `outline.md` (with `[0]` numbered bullets), `assets.json`, `prefs.json`, and all `slides/slide-XX.png` in **1 command** so you can inspect locally via `read_file` and image viewers.

## Iron Rule 1 — Gate 1: Safe Upload & Auto-Read First

- **Mandatory Stop Before External Upload**: Always preview the file manifest (`idea asset upload ./materials --recursive --dry-run --json`), tell the user the destination (`Idea · https://idea.lyzhi.cn`), files to upload, skipped items, and purpose, then wait for confirmation.
- Upload & parse in 1 command:
  - `idea asset upload ./materials --recursive --auto-read --wait --stream --json` (or MCP `idea_asset_upload(recursive:true, autoRead:true, waitSeconds:25)`).
  - `--recursive` automatically skips `.git`, `node_modules`, `.env*`, hidden/secret/archive/oversized files and reports them transparently in `skipped[]` (without `--recursive`, directories are rejected).
  - Tag real photos/screenshots with `--role raw_evidence`. Use `idea asset evidence --query "<keywords>" --json` (0 credits) to cite exact metrics from source files.

## Iron Rule 2 — 4 Mandatory User Confirmation Gates

Follow this sequence unless the user explicitly authorized unattended execution:

1. **Setup, Health & Preferences**:
   - Run `idea doctor --json` and `idea status --json`.
   - Record persistent visual/editorial rules via `idea project prefs add --category visualBans --text "<rule>" --json` / `idea_project_prefs` (0 credits; categories: `visualBans`, `editorialRules`, `stylePreferences`, `toneRules`; supports `--expected-dossier-revision`).
2. **Gate 1 — Create/Link, Upload & Auto-Read**:
   - Create + link project, confirm dry-run upload manifest, then run `asset upload --recursive --auto-read --wait`.
3. **Gate 2 — Plan/Patch Outline & Bind Real Photos (MANDATORY STOP)**:
   - Run `idea ppt plan --wait --stream --json` or author locally via `idea ppt outline-update --mode replace --file outline.json`.
   - For small edits, use **token-saving atomic patches** (0 credits):
     - `idea ppt outline-patch --expected-content-revision <rev> --page 2 --replace "old==>new" --json` (or `--set-title`, `--set-bullet`, `--append-bullet`, `--remove-bullet`, `--ops-file`; MCP: `idea_ppt_outline_patch`).
     - On `422 OUTLINE_PATCH_REJECTED`, inspect `details.currentSlide` numbered bullets and fix ops cleanly.
   - Bind real photos with `idea ppt bind-asset` / `idea_ppt_slide_assets` (up to 6/slide, `cropMode: contain|cover|smart_cover`, `--unbind` to clear). Confirm outline with user before drawing.
4. **Gate 3 — 2-Page Sample / Style Try-On & Local Visual QC (MANDATORY STOP)**:
   - Quote 1–2 sample pages first: `idea ppt draw --slides 1,2 --dry-run --json` (drawing >2 pages before any sample returns `409 SAMPLE_CONFIRM_REQUIRED`).
   - For restyling an existing deck, use **2-page try-on** first: `idea ppt draw --try-on --style-preset <id> --dry-run --json`, inspect, then push remaining pages with `--apply-remaining --anchor-slides 1,2`.
   - Pull all previews locally: `idea pull --dir ./.idea-work --json` (or `idea ppt slides --save-dir ./.idea-work/slides --json`) and inspect local PNGs visually.
   - Run **0-credit deck diagnosis**: `idea ppt diagnose --json` / `idea_ppt_diagnose` to catch preference violations, missing real photos, text density, or luminance conflicts with exact `suggestedCliCommand` fixes.
5. **Gate 4 — Decoupled Export & Zero-Cost Download (MANDATORY STOP)**:
   - Quote with `idea ppt export --dry-run --json` (`--slides` subset requires `format="pptx"`; `pdf` is full-deck only).
   - Submit with `--max-points` locked; poll `idea ppt status <jobId> --wait --stream --json` / `idea_job_status` and download at **0 credits** via `idea ppt export-download` / `idea_ppt_export_download`.

## Iron Rule 3 — Cost-Ladder Refinement Decision Tree

Always pick the **lowest-cost** tool that solves the defect:

1. **Level 0 — 0-Credit Diagnosis & Surgical Layer Edit (TRY FIRST)**:
   - Diagnose: `idea ppt diagnose --json` / `idea_ppt_diagnose`.
   - Fix typos, metrics, table cells, or stray layers on converted slides:
     - `idea ppt doc --slide <N> --json` → `idea ppt doc --slide <N> --expected-doc-revision <rev> --patch-text "<id>=<newText>" --json` → 0-credit re-download.
2. **Level 1 — Layout Swap, Local Region Edit, or Canvas Cutout (100 credits/image)**:
   - **Layout-reference swap (preserves locked text)**: Browse `idea layout-refs --json` / `idea_layout_references`, then `idea ppt edit --slide <N> --layout-ref <id> --preserve-composition=false --instruction "<notes>" --expected-source-revision <rev> --dry-run --json`.
   - **Targeted region edit**: `idea ppt edit --slide <N> --mode local_composite --region x,y,w,h --instruction "<change>" --expected-source-revision <rev> --dry-run --max-points 100 --wait --stream --json`.
   - **Transparent cutout / standalone visual**: `idea canvas image --mode remove_bg --source-asset <id> --dry-run --max-points 100 --wait --save-dir ./.idea-work/canvas --json`.
3. **Level 2 — Full-Page Redraw (100 credits/page)**:
   - Only for full visual redesign: `idea ppt redraw --slide <N> --instruction "<change>" --dry-run --wait --stream --json`.

## Iron Rule 4 — Self-Healing Error Protocol & Exit Codes

All `--json` CLI and MCP errors return `{ ok: false, error: true, code, exitCode, message, retryable, nextAction, suggestedCommand?, details? }`.
Always follow `nextAction` and `suggestedCommand`; **never blind-retry when `retryable: false`**:

- `0`: Success.
- `2`: Input / guardrail error (`PROJECT_NOT_LINKED`, `REVISION_CONFLICT`, `OUTLINE_PATCH_REJECTED`, `SAMPLE_CONFIRM_REQUIRED`, `PRICE_EXCEEDED_MAX_POINTS`, `INVALID_LAYOUT_REFERENCE`, `CHANNEL_CAPABILITY_UNSUPPORTED`). Refresh state or re-quote.
- `3` (`AUTH_REQUIRED`): Run `idea login` / `idea_auth_login`.
- `4` (`INSUFFICIENT_QUOTA`): Share balance and `details.rechargeUrl`.
- `5` (`JOB_IN_PROGRESS`): Poll `details.jobId` via `idea ppt status <jobId> --wait --stream`.
- `6` (`RATE_LIMITED`): Sleep `details.retryAfterSec` and retry once with the same `--idempotency-key`.
- `1`: Transient error (`retryable: true`); retry with the same `--idempotency-key`.

## 28 Local Stdio MCP Tools (`idea mcp`, lazy-loaded)

- **Auth & discovery (4)**: `idea_auth_status`, `idea_auth_login`, `idea_capabilities`, `idea_layout_references`
- **Projects & preferences (4)**: `idea_project_list`, `idea_project_create`, `idea_project_update`, `idea_project_prefs`
- **Assets & reading (3)**: `idea_asset_upload` (`recursive`/`autoRead`/`dryRun`), `idea_asset_list`, `idea_asset_read`
- **Outline, diagnosis & real photos (8)**: `idea_ppt_plan`, `idea_ppt_outline_get`, `idea_ppt_outline_update`, `idea_ppt_outline_set`, `idea_ppt_outline_patch`, `idea_ppt_diagnose`, `idea_ppt_asset_bind`, `idea_ppt_slide_assets`
- **Draw, try-on, preview & refinement (6)**: `idea_ppt_draw` (`tryOnMode`/`layoutReferenceId`/`stylePresetId`), `idea_ppt_slides_preview`, `idea_ppt_redraw`, `idea_ppt_slide_edit` (`layoutReferenceId`/`preserveComposition`), `idea_canvas_image`, `idea_ppt_slide_doc`
- **Export & status (3)**: `idea_ppt_export`, `idea_ppt_export_download`, `idea_job_status`
