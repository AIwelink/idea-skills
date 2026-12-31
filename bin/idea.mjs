#!/usr/bin/env node
import { createRequire } from 'node:module';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const args = process.argv.slice(2);
const isMachineOutput =
  args.includes('mcp') || args.includes('--json') || process.env.IDEA_SILENCE_DEPRECATION === '1';
if (!isMachineOutput) {
  process.stderr.write(
    [
      '[notice] @aiwelink/idea 已迁移至 @lyzhi/idea（当前仅作兼容转发 / moved to @lyzhi/idea）。',
      '         卸载旧包并安装新包：npm uninstall -g @aiwelink/idea && npm install -g @lyzhi/idea',
      '         MCP / npx 请改用：npx -y @lyzhi/idea mcp',
      '',
    ].join('\n')
  );
}

const require = createRequire(import.meta.url);
const targetPkg = require.resolve('@lyzhi/idea/package.json');
const targetBin = path.join(path.dirname(targetPkg), 'bin', 'idea.mjs');
await import(pathToFileURL(targetBin).href);
