#!/usr/bin/env node
/**
 * Local mirror of .github/workflows/ci.yml (no Docker / no browser assumptions).
 * Run: npm run verify
 *
 * The GitHub runner is still the authoritative CI; this script exists so a
 * contributor can reproduce the same gate order before pushing.
 */
import { spawnSync } from 'node:child_process';

const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
const steps = [
  ['dependency audit', npm, ['audit', '--audit-level=high']],
  ['write-target gate', process.execPath, ['scripts/process/check-artifact-paths.mjs']],
  ['rules ledger gate', process.execPath, ['scripts/process/check-rules.mjs']],
  ['full test suite', npm, ['test']],
];

let failed = 0;
for (const [label, command, args] of steps) {
  process.stdout.write(`\n── ${label}: ${command} ${args.join(' ')}\n`);
  const started = Date.now();
  const result = spawnSync(command, args, { stdio: 'inherit', env: process.env });
  const status = result.status ?? 1;
  process.stdout.write(`── ${label}: exit ${status} (${Date.now() - started}ms)\n`);
  if (status !== 0) failed += 1;
}
process.exit(failed === 0 ? 0 : 1);
