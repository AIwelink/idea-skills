---
name: idea-studio
description: Use the official `@aiwelink/idea` (`idea`) CLI to create, plan, draw, revise, and export editable PPTX decks on Idea (PPT Studio, https://idea.lyzhi.cn). Activate when the user wants to generate a competition PPT, pitch deck, defense presentation, or convert documents, tables, and real photos into an editable `.pptx` file.
---

# Idea Studio CLI Workflow

Use the `idea` command-line tool (`npm i -g @aiwelink/idea`, or zero-install via `npx @aiwelink/idea <cmd>`) with `--json` for machine-readable output, or connect directly over Stdio MCP (`npx -y @aiwelink/idea mcp`). Progress logs print to `stderr`; structured results print to `stdout`. For quick agent self-installation, see `https://idea.lyzhi.cn/install.md` or run `npx skills add AIwelink/idea-skills`.

For full command flags and response schemas, read `references/commands.md` on demand.

## Iron Rule 1 — Upload Original Files Directly (Never Compress or Summarize Away Details)

- Always upload the user's original source files directly with `idea asset upload <projectId> <files...>`.
- Supported originals: `.docx`, `.pptx`, `.pdf`, `.xlsx`, `.csv`, `.tsv`, `.txt`, `.md`, `.png`, `.jpg`, `.jpeg`, `.webp`.
- **Never** rewrite a user's long document, table, or report into a short outline and discard original figures, numbers, or charts.
- Tag real photos, product screenshots, certificates, or lab photos with `--role raw_evidence` so the cloud preserves them authentically.
- Never attempt to upload entire directories, `.git`, `node_modules`, `.env`, or secret/key files; pass explicit file paths only.

## Iron Rule 2 — Standard Step-by-Step Workflow (Mandatory 2-Page Style Check)

Follow this exact sequence unless the user explicitly asks to resume an existing project:

1. **Check authentication and quota first**:
   - Run `idea whoami --json`. If exit code is `3` (`AUTH_REQUIRED`), tell the user to run `idea login` (one-time browser device authorization, auto-refreshes for 90 days) and stop until logged in.
   - Run `idea quota --json` to inspect current tier, available points, trial pages, and active jobs.
2. **Create project and upload originals**:
   - Run `idea project create --title "<title>" --topic "<topic>" --scenario <scenario> --mode <net_review|roadshow> --ratio 16:9 --pages <N> --json` (choose `4:3` only if the user requests it; `--pages` supports `1`–`50` up to the user's tier cap; omit `--mode` for non-competition scenarios such as `vc_bp` unless explicitly requested).
   - Recommended `--scenario` values: `competition_net_review` (high-density competition review), `competition_roadshow` (5-min competition defense), `vc_bp` (investor pitch / BP), `academic_report`, `business_general`, `product_launch`, `teaching`, `general`.
   - Run `idea asset upload <projectId> <doc1> <doc2> --json` for documents/tables, and `idea asset upload <projectId> <photo1> <photo2> --role raw_evidence --json` for real photos.
3. **Generate outline**:
   - Run `idea ppt plan <projectId> --wait --json` (pass `--pages <N>` / `--scenario <scenario>` / `--mode <net_review|roadshow>` / `--requirements "..."` as requested).
   - Summarize the resulting slide titles from `idea project show <projectId> --json` so the user can confirm structure.
4. **2-page style check (MANDATORY STOP)**:
   - First quote with `idea ppt draw <projectId> --slides 1,2 --dry-run --json` and confirm points with the user (unless the user explicitly approved full-auto execution).
   - Draw only slides 1 and 2: `idea ppt draw <projectId> --slides 1,2 --wait --json`.
   - **Stop and show the user the Web canvas link (`webUrl`) and slide previews** to confirm visual tone and layout before drawing the rest of the deck.
5. **Draw remaining pages**:
   - Quote first: `idea ppt draw <projectId> --missing-only --dry-run --json`.
   - After user confirmation, run `idea ppt draw <projectId> --missing-only --wait --json`.
6. **Export editable `.pptx` and share Web polish link**:
   - Quote first: `idea ppt export <projectId> --dry-run --json`.
   - After user confirmation, pass the quoted `estimatedPoints` with `--max-points <estimatedPoints>` on commit: `idea ppt export <projectId> --max-points <estimatedPoints> --wait --out ./<filename>.pptx --json` (prevents unexpected credit spend if a 0-point deck becomes stale before commit; if `EXPORT_REQUOTE_REQUIRED` occurs, re-run `--dry-run --json` and re-confirm).
   - Return the local `.pptx` file path **and** the Web canvas URL (`https://idea.lyzhi.cn/projects/<projectId>`) for fine-grained interactive polishing.

## Iron Rule 3 — Transparent Quoting & Exit-Code Discipline

- Always run `--dry-run --json` before `ppt draw`, `ppt redraw`, and `ppt export`, and report `estimatedPoints` vs `availablePoints` to the user before spending credits (unless the user explicitly opted into autonomous execution).
- Respect CLI exit codes strictly:
  - `0`: Success.
  - `2` (`INVALID_INPUT` / `FILE_TOO_LARGE` / `UNSUPPORTED_TYPE`): **Stop immediately. Do NOT retry.** Fix parameters or ask the user.
  - `3` (`AUTH_REQUIRED`): **Stop immediately. Do NOT retry.** Ask the user to run `idea login`.
  - `4` (`INSUFFICIENT_QUOTA`): **Stop immediately. Do NOT retry.** Show required vs available points and the `rechargeUrl` from output.
  - `5` (`JOB_IN_PROGRESS`): **Stop immediately. Do NOT resubmit.** Inspect the existing `jobId` with `idea ppt status <jobId> --wait --json`.
  - `6` (`RATE_LIMITED`): Wait `retryAfterSec` before retrying once.
  - `1`: Transient server/network issue; may retry safely using the same `--idempotency-key`.

## Local Stdio MCP Configuration

If the host supports MCP (`Cursor`, `Claude Desktop`, `Cherry Studio`, `Trae`, `Codex`, `Orca`), configure:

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

Follow the same iron rules via MCP tools (`idea_auth_status`, `idea_auth_login`, `idea_project_create`, `idea_asset_upload`, `idea_ppt_plan`, `idea_ppt_draw`, `idea_ppt_redraw`, `idea_ppt_export`, `idea_job_status`) and never retry when `retryable: false`.

## Incremental Edits

- To revise a single page after review, **never** redraw the whole deck.
- Use `idea ppt redraw <projectId> --slide <pageNumber> --instruction "<exact change>" --dry-run --json`, confirm cost, then run with `--wait --json`.
- Never print or echo credentials or access tokens into logs or responses.
