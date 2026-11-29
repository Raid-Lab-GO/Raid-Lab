import { spawnSync } from 'node:child_process';
import { closeSync, mkdtempSync, openSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

const scriptPath = fileURLToPath(new URL('./build-data.mjs', import.meta.url));
const dataDir = fileURLToPath(new URL('../src/', import.meta.url));
let tempDir;

beforeEach(() => {
  tempDir = mkdtempSync(join(tmpdir(), 'raid-lab-data-'));
});
afterEach(() => {
  rmSync(tempDir, { recursive: true, force: true });
});

function runCli(...args) {
  const logPath = join(tempDir, 'cli.log');
  const output = openSync(logPath, 'w');
  try {
    const result = spawnSync(process.execPath, [scriptPath, ...args], { stdio: ['ignore', output, output] });
    if (result.error) throw result.error;
    return { status: result.status, log: readFileSync(logPath, 'utf8') };
  } finally {
    closeSync(output);
  }
}

function outputMtimes() {
  return ['pokemon.json', 'moves.json', 'moves-pt.json', 'data-meta.json', 'data-notes.json'].map(
    (file) => statSync(join(dataDir, file)).mtimeMs
  );
}

describe('build-data CLI', () => {
  it('prints usage documentation on --help and exits cleanly', () => {
    const { status, log } = runCli('--help');
    expect(status).toBe(0);
    expect(log).toContain('Usage: node packages/data/scripts/build-data.mjs');
    expect(log).toContain('--offline');
    expect(log).toContain('--dry-run');
  });

  it('audits an offline rebuild without mutating output files', () => {
    const before = outputMtimes();
    const { status, log } = runCli('--offline', '--dry-run');
    expect(status).toBe(0);
    expect(log).toContain('[dry-run]');
    expect(log).toContain('move refs with no move data: none');
    expect(outputMtimes()).toEqual(before);
  });

  it('rejects incomplete localization before changing output files', () => {
    const badPt = join(tempDir, 'empty-pt.json');
    writeFileSync(badPt, JSON.stringify({ data: [] }));
    const before = outputMtimes();
    const { status, log } = runCli('--offline', '--i18n-pt', badPt);
    expect(status).toBe(1);
    expect(log).toContain('pt-BR localization looks incomplete');
    expect(outputMtimes()).toEqual(before);
  });
});
