#!/usr/bin/env node
// Mechanical Architectural Fitness Functions (Master Guide v2.1.1, Sections I.4, V.1 & D9.01).
// Enforces package DAG boundaries (including relative cross-package escapes), pure engine isolation,
// zero unsafe HTML/type suppressions, UI conventions (GlassSelect, i18n dictionaries), file size ergonomics,
// secret leak heuristics, and official pt-BR Pokémon GO terminology.

import { readdirSync, readFileSync } from 'node:fs';
import { join, posix, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(fileURLToPath(new URL('.', import.meta.url)), '..');

const IGNORED_DIRS = new Set([
  'node_modules',
  'dist',
  '.astro',
  'coverage',
  'playwright-report',
  'test-results',
  '.git',
]);
const CODE_EXTS = ['.ts', '.tsx', '.astro', '.mjs'];
const MAX_SOURCE_LINES = 500;
const COHESIVE_ETL_ALLOWLIST = new Set(['packages/data/scripts/build-data.mjs']);

function collectFiles(dir, out = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (IGNORED_DIRS.has(entry.name)) continue;
    const full = join(dir, entry.name);
    if (entry.isDirectory()) collectFiles(full, out);
    else if (CODE_EXTS.some((ext) => entry.name.endsWith(ext))) out.push(full);
  }
  return out;
}

export function extractSpecifiers(source) {
  const specs = [];
  const importExportRe = /\b(?:import|export)\s+(?:type\s+)?(?:[^'"]*?\s+from\s+)?['"]([^'"]+)['"]/g;
  const dynamicRe = /\bimport\(\s*['"]([^'"]+)['"]\s*\)/g;
  for (const re of [importExportRe, dynamicRe]) {
    let m;
    while ((m = re.exec(source)) !== null) specs.push(m[1]);
  }
  return specs;
}

function packageRootOf(normPath) {
  const pkgMatch = normPath.match(/^(packages\/[^/]+|apps\/[^/]+)\//);
  return pkgMatch ? pkgMatch[1] : null;
}

export function auditFile(relPath, content) {
  const normPath = relPath.split(sep).join('/');
  const isTest = /\.(?:test|spec)\.[cm]?[jt]sx?$/.test(normPath);
  const violations = [];
  const specs = extractSpecifiers(content);
  const pkgRoot = packageRootOf(normPath);

  // 0. Block relative imports that escape across monorepo package boundaries (ADR-003).
  if (pkgRoot) {
    const fileDir = posix.dirname(normPath);
    for (const s of specs) {
      if (s.startsWith('.')) {
        const resolved = posix.normalize(posix.join(fileDir, s));
        if (!resolved.startsWith(`${pkgRoot}/`) && resolved !== pkgRoot) {
          violations.push(`${normPath}: relative import "${s}" escapes package boundary "${pkgRoot}"`);
        }
      }
    }
  }

  // 1. Package DAG & Pure Domain Isolation (ADR-003 / D3.02): data -> engine -> i18n -> ui -> web
  if (normPath.startsWith('packages/data/src/')) {
    for (const s of specs) {
      if (/^(@raid-lab\/(engine|i18n|ui|web)|react|react-dom|astro)\b/.test(s)) {
        violations.push(`${normPath}: illegal dependency "${s}" inside @raid-lab/data`);
      }
    }
  }

  if (normPath.startsWith('packages/engine/src/') && !isTest) {
    for (const s of specs) {
      if (/^(@raid-lab\/(i18n|ui|web)|react|react-dom|astro|node:)/.test(s)) {
        violations.push(`${normPath}: illegal non-pure import "${s}" inside @raid-lab/engine`);
      }
    }
    const impureGlobal = content.match(/\b(window|document|localStorage|sessionStorage|fetch)\b/);
    if (impureGlobal) {
      violations.push(`${normPath}: impure global "${impureGlobal[1]}" referenced inside @raid-lab/engine`);
    }
  }

  if (normPath.startsWith('packages/i18n/src/')) {
    for (const s of specs) {
      if (/^(@raid-lab\/(ui|web)|react|react-dom|astro)\b/.test(s)) {
        violations.push(`${normPath}: illegal UI dependency "${s}" inside @raid-lab/i18n`);
      }
    }
  }

  if (normPath.startsWith('packages/ui/src/') && !isTest) {
    for (const s of specs) {
      if (/^(@raid-lab\/web|astro)\b/.test(s)) {
        violations.push(`${normPath}: illegal app-layer dependency "${s}" inside @raid-lab/ui`);
      }
    }
  }

  if ((normPath.startsWith('packages/ui/src/') || normPath.startsWith('apps/web/src/')) && !isTest) {
    for (const s of specs) {
      if (s.includes('packages/engine/src/')) {
        violations.push(`${normPath}: deep import "${s}" bypasses @raid-lab/engine public API`);
      }
    }
  }

  // 2. Type Safety, Suppressions, UI Conventions & DOM XSS Sinks (D4.03 / D6.03 / ADR-006)
  if (!isTest && normPath !== 'scripts/check-architecture.mjs') {
    if (/\bdangerouslySetInnerHTML\b|\.innerHTML\s*=/.test(content)) {
      violations.push(`${normPath}: raw HTML injection sink (innerHTML / dangerouslySetInnerHTML) is forbidden`);
    }
    const setHtmlMatches = content.match(/\bset:html\s*=\s*\{[^}]*\}/g) ?? [];
    if (setHtmlMatches.length > 0) {
      if (normPath !== 'apps/web/src/layouts/BaseLayout.astro') {
        violations.push(`${normPath}: Astro set:html sink is forbidden outside BaseLayout JSON-LD`);
      } else if (
        setHtmlMatches.length !== 1 ||
        !/^set:html=\{\s*safeJsonLd\s*\}$/.test(setHtmlMatches[0]) ||
        !content.includes('\\u003c')
      ) {
        violations.push(`${normPath}: BaseLayout allows only a single set:html={safeJsonLd} escaping "<" as "\\u003c"`);
      }
    }
    if (/@ts-ignore\b|@ts-nocheck\b|eslint-disable\b|oxlint-disable\b/.test(content)) {
      violations.push(`${normPath}: lint/type suppression directive is forbidden without an ADR`);
    }
    if (!normPath.endsWith('.mjs')) {
      const withoutComments = content.replace(/\/\*[\s\S]*?\*\/|\/\/.*/g, '');
      if (/\b(?:as\s+any\b|:\s*any\b)|<\s*any\s*[,>]|,\s*any\s*>/.test(withoutComments)) {
        violations.push(`${normPath}: explicit "any" type is forbidden`);
      }
    }
    if (normPath.endsWith('.tsx')) {
      if (/<select\b/.test(content)) {
        violations.push(`${normPath}: native <select> is forbidden; use GlassSelect from @raid-lab/ui`);
      }
    }
    if (normPath.endsWith('.tsx') || normPath.endsWith('.astro')) {
      if (/\bisPt\s*\?/.test(content)) {
        violations.push(`${normPath}: inline isPt ternary is forbidden; move UI strings to @raid-lab/i18n`);
      }
    }
  }

  // 3. Secret Leak Heuristics (D6.01)
  if (
    /-----BEGIN (?:RSA |OPENSSH |EC |)?PRIVATE KEY-----|\b(?:sk-[A-Za-z0-9]{24,}|ghp_[A-Za-z0-9]{24,}|sbp_[A-Za-z0-9]{24,})\b/.test(
      content
    )
  ) {
    violations.push(`${normPath}: potential hardcoded credential or private key detected`);
  }

  // 4. File Size Ergonomics (D4.02)
  if (!isTest && !COHESIVE_ETL_ALLOWLIST.has(normPath)) {
    const lineCount = content.split('\n').length;
    if (lineCount > MAX_SOURCE_LINES) {
      violations.push(`${normPath}: ${lineCount} lines exceeds ${MAX_SOURCE_LINES}-line ergonomic ceiling`);
    }
  }

  // 5. Official pt-BR Pokémon GO Glossary Guardrail (D1.05 / ADR-006)
  if (
    !isTest &&
    (normPath.endsWith('strings.pt.ts') ||
      normPath.endsWith('method.ts') ||
      normPath.includes('/pt/') ||
      normPath.startsWith('apps/web/src/components/'))
  ) {
    const forbiddenTerms = [
      { re: /\bGolpes?\s+Rápidos?\b/i, fix: 'Ataque Ágil' },
      { re: /\bAtaques?\s+Rápidos?\b/i, fix: 'Ataque Ágil' },
      { re: /\bGolpes?\s+Carregados?\b/i, fix: 'Ataque Carregado' },
      { re: /\bPoeira\s+Estrelar\b/i, fix: 'Poeira Estelar' },
      { re: /\bRaids?\s+Sombrias?\b/i, fix: 'Reide Sombrosa' },
      { re: /\braides?\b/i, fix: 'reide' },
    ];
    for (const { re, fix } of forbiddenTerms) {
      if (re.test(content)) {
        violations.push(`${normPath}: non-official pt-BR term matched ${re}; use "${fix}"`);
      }
    }
  }

  return violations;
}

function main() {
  const files = collectFiles(ROOT);
  const allViolations = [];
  for (const file of files) {
    const rel = relative(ROOT, file);
    const content = readFileSync(file, 'utf8');
    allViolations.push(...auditFile(rel, content));
  }

  if (allViolations.length > 0) {
    console.error(`Architecture fitness check failed (${allViolations.length} violation(s)):`);
    for (const v of allViolations) console.error(`  - ${v}`);
    process.exit(1);
  }
  console.log(`Architecture fitness check passed (${files.length} files verified).`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  main();
}
