#!/usr/bin/env node
import { createRequire } from 'node:module';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const args = process.argv.slice(2);
const isMachineOutput =
  args.includes('mcp') || args.includes('--json') || process.env.IDEA_SILENCE_DEPRECATION === '1';
if (!isMachineOutput) {
  process.stderr.write(
    '[notice] @aiwelink/idea has moved to @lyzhi/idea. Please migrate: npm i -g @lyzhi/idea\n'
  );
}

const require = createRequire(import.meta.url);
const targetPkg = require.resolve('@lyzhi/idea/package.json');
const targetBin = path.join(path.dirname(targetPkg), 'bin', 'idea.mjs');
await import(pathToFileURL(targetBin).href);
