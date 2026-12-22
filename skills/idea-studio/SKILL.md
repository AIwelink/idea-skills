---
name: idea-studio
description: Use the official `@aiwelink/idea` (`idea`) CLI & MCP Server to create, plan, bind real photos, preview, revise, and export editable PPTX decks on Idea (PPT Studio, https://idea.lyzhi.cn). Activate when the user wants to generate a competition PPT, pitch deck, defense presentation, or convert documents, tables, and real photos into an editable `.pptx` file.
---

# Idea Studio CLI & MCP Workflow

Use the `idea` command-line tool (`npm i -g @aiwelink/idea`, or zero-install via `npx @aiwelink/idea <cmd>`) with `--json` for machine-readable output, or connect directly over Stdio MCP (`npx -y @aiwelink/idea mcp`). Progress logs print to `stderr`; structured results print to `stdout`. For quick agent self-installation, see `https://idea.lyzhi.cn/install.md` or run `npx skills add AIwelink/idea-skills`.

For full command flags, MCP tool parameters, and response envelopes, read `references/commands.md` on demand.

## Iron Rule 1 — Upload Original Files Directly (With Mandatory User Disclosure)

- **Gate 1 (Mandatory Stop Before External Upload)**: Before uploading any local documents, spreadsheets, or photos to the cloud, ALWAYS list the **destination** (`Idea / PPT Studio · https://idea.lyzhi.cn`), **exact file manifest**, and **purpose**, and wait for the user's explicit confirmation.
- Upload the user's original source files directly with `idea asset upload <projectId> <files...>` / `idea_asset_upload`.
- Supported originals: `.docx`, `.pptx`, `.pdf`, `.xlsx`, `.csv`, `.tsv`, `.txt`, `.md`, `.png`, `.jpg`, `.jpeg`, `.webp`. Batch uploads run per-file and report individual status (`uploaded` / `deduplicated` / `failed` + exact reason) without blocking healthy files.
- **Never** rewrite a user's long document, table, or report into a short outline and discard original figures, numbers, or charts.
- Tag real photos, product screenshots, certificates, or lab photos with `--role raw_evidence` (MCP `role: "raw_evidence"`), **and bind them to specific slides** before drawing so the cloud preserves real photos instead of generating AI replacements.
- Never attempt to upload entire directories, `.git`, `node_modules`, `.env`, or secret/key files; pass explicit file paths only.

## Iron Rule 2 — 4 Mandatory User Confirmation Gates (Never Blind-Run Full Decks)

Follow this exact sequence and **respect `nextStep` and `warnings`** returned by the API/MCP tools unless the user explicitly requested unattended full-auto execution:

1. **Check authentication & quota first**:
   - Run `idea whoami --json` / `idea_auth_status`. Notice both `authorizedDevice` (original login device) and `currentClient` (active CLI/MCP channel). If unauthenticated (`AUTH_REQUIRED`), prompt the user to authorize via `idea login` / `idea_auth_login` and stop until approved.
   - Run `idea quota --json` to inspect current tier, available points, trial pages, and active jobs.
2. **Create project & upload originals (Gate 1)**:
   - Run `idea project create --title "<title>" --topic "<topic>" --scenario <scenario> --mode <net_review|roadshow> --ratio 16:9 --pages <N> --json` / `idea_project_create`.
   - Confirm file manifest with user, then upload documents/tables and real photos (`--role raw_evidence`).
3. **Plan outline & review page-by-page (Gate 2 — MANDATORY STOP)**:
   - Run `idea ppt plan <projectId> --wait --json` / `idea_ppt_plan` + `idea_job_status`.
   - **Immediately call `idea ppt outline <projectId> --json` / `idea_ppt_outline_get`** to read every page's title, bullets, visual notes, and any unbound `raw_evidence` photos.
   - Present the page-by-page outline to the user for confirmation. If edits are needed, use `idea ppt outline-update` / `idea_ppt_outline_update`.
   - For every real photo (`raw_evidence`), bind it to its target slide using `idea ppt bind-asset <projectId> --asset <assetId> --page <N>` / `idea_ppt_asset_bind` (defaults to `preserveOriginal: true` and refuses silent overwrite unless `replace: true`).
4. **2-page sample style check (Gate 3 — MANDATORY STOP)**:
   - First quote 1–2 sample pages: `idea ppt draw <projectId> --slides 1,2 --dry-run --json` / `idea_ppt_draw(slides: [1, 2], dryRun: true)` and confirm points with the user. (Attempting to draw >2 pages before any sample slide exists returns `409 SAMPLE_CONFIRM_REQUIRED` unless `confirmBatch: true` / `--confirm-batch` is explicitly authorized.)
   - Draw only slides 1–2: `idea ppt draw <projectId> --slides 1,2 --wait --json` / `idea_ppt_draw(slides: [1, 2])`.
   - **Call `idea ppt slides <projectId> --slides 1,2 --json` / `idea_ppt_slides_preview(slides: [1, 2], includeImages: true)` (0 credits)** to inspect real visual output, color palette, typography, and real-photo placement, and share `webUrl` with the user for explicit approval.
   - Only after user approval, quote and draw remaining pages with `missingOnly: true` (`--missing-only`).
5. **Decoupled export & zero-cost download (Gate 4 — MANDATORY STOP)**:
   - Quote first: `idea ppt export <projectId> --dry-run --json` / `idea_ppt_export(dryRun: true)` (supports `slides: [7]` or `[2,3,5]` for exact subset `.pptx` export; `format: "pdf"` is full-deck only). Confirm exact `requestedPages`, `billablePages`, `contentRevision`, and `estimatedPoints` with the user.
   - Submit export locking `maxPoints: <estimatedPoints>` (`--max-points <estimatedPoints>`, optionally with `expectedContentRevision` & `expectedSlideIds`).
   - **Never re-submit `idea_ppt_export` while running!** In MCP, `idea_ppt_export` returns cleanly (`status: "running"` or `"ready"`, plus `jobId` and `selectionRef`) within ≤25s without timing out. Poll `idea_job_status(jobId, selectionRef)` until finished, then call **`idea_ppt_export_download(projectId, outPath, jobId, selectionRef)`** (CLI: `idea ppt export-download <projectId> --job-id <jobId> --selection-ref <selectionRef> --out ./deck.pptx` or `idea ppt export --download-only`) at **0 extra credits** to save the exact originally requested slide snapshot locally.
   - Always inspect `requestedPages`, `includedPages`, `missingPages`, `isPartial`, and `warnings` in the download receipt; if `isPartial: true`, report missing pages honestly and offer to retry only `--slides <missingPages>`.

## Iron Rule 3 — Transparent Quoting & Exit-Code Discipline

- Always run `--dry-run --json` / `dryRun: true` before `ppt draw`, `ppt redraw`, and `ppt export`, and report `estimatedPoints` vs `availablePoints` to the user before spending credits.
- Respect CLI exit codes and MCP `retryable: false` strictly:
  - `0`: Success.
  - `2` (`INVALID_INPUT` / `SAMPLE_CONFIRM_REQUIRED` / `SLIDE_ASSET_SLOT_FULL` / `EXPORT_REQUOTE_REQUIRED` / `FILE_TOO_LARGE` / `UNSUPPORTED_TYPE`): **Stop immediately. Do NOT blind-retry.** Follow the structured guidance or ask the user.
  - `3` (`AUTH_REQUIRED`): **Stop immediately.** Ask the user to run `idea login` / `idea_auth_login`.
  - `4` (`INSUFFICIENT_QUOTA`): **Stop immediately.** Show required vs available points and `rechargeUrl`.
  - `5` (`JOB_IN_PROGRESS`): **Stop immediately. Do NOT resubmit.** Inspect the existing `jobId` with `idea ppt status <jobId>` / `idea_job_status`.
  - `6` (`RATE_LIMITED`): Wait `retryAfterSec` before retrying once.
  - `1`: Transient server/network issue; may retry safely using the same `--idempotency-key`.

## Local Stdio MCP Configuration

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

Available MCP tools (16): `idea_auth_status`, `idea_auth_login`, `idea_capabilities`, `idea_project_list`, `idea_project_create`, `idea_asset_upload`, `idea_ppt_plan`, `idea_ppt_outline_get`, `idea_ppt_outline_update`, `idea_ppt_asset_bind`, `idea_ppt_draw`, `idea_ppt_slides_preview`, `idea_ppt_redraw`, `idea_ppt_export`, `idea_ppt_export_download`, `idea_job_status`.

## Incremental Edits

- To revise a single page after review, **never** redraw the whole deck.
- Use `idea ppt redraw <projectId> --slide <pageNumber> --instruction "<exact change>" --dry-run --json`, confirm cost, then commit.
- Never print or echo credentials or access tokens into logs or responses.
