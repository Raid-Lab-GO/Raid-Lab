import { describe, expect, it } from 'vitest';
import { auditFile } from './check-architecture.mjs';

describe('check-architecture fitness rules (Master Guide v2.1.1)', () => {
  it('flags impure globals, UI imports, and relative cross-package escapes inside @raid-lab/engine', () => {
    const bad = `import React from 'react';\nimport { parseCsvRows } from '../../../apps/web/src/state/csv';\nexport const x = window.location.href;`;
    const violations = auditFile('packages/engine/src/bad.ts', bad);
    expect(violations.some((v) => v.includes('escapes package boundary'))).toBe(true);
    expect(violations.some((v) => v.includes('illegal non-pure import'))).toBe(true);
    expect(violations.some((v) => v.includes('impure global "window"'))).toBe(true);
  });

  it('flags upward @raid-lab/web or astro imports inside @raid-lab/ui', () => {
    const badUiPkg = `import { x } from '@raid-lab/web';`;
    expect(auditFile('packages/ui/src/Bad.tsx', badUiPkg)[0]).toContain('illegal app-layer dependency');
  });

  it('flags generic/explicit any, raw innerHTML, secondary set:html, native <select>, inline isPt, and forbidden pt-BR terms', () => {
    const badUi = `export function Bad(x: Array<any>, isPt: boolean) { document.body.innerHTML = isPt ? 'Golpe Rápido' : 'x'; return <select />; }`;
    const violations = auditFile('apps/web/src/components/Bad.tsx', badUi);
    expect(violations.some((v) => v.includes('innerHTML'))).toBe(true);
    expect(violations.some((v) => v.includes('explicit "any"'))).toBe(true);
    expect(violations.some((v) => v.includes('native <select>'))).toBe(true);
    expect(violations.some((v) => v.includes('inline isPt ternary'))).toBe(true);
    expect(violations.some((v) => v.includes('Ataque Ágil'))).toBe(true);

    const badAstro = `---\nconst isPt = true;\n---\n<div set:html={rawHtml}>{isPt ? 'Oi' : 'Hi'}</div>`;
    const astroViolations = auditFile('apps/web/src/components/Unsafe.astro', badAstro);
    expect(astroViolations.some((v) => v.includes('set:html sink is forbidden'))).toBe(true);
    expect(astroViolations.some((v) => v.includes('inline isPt ternary'))).toBe(true);
    const doubleSetHtml = `const safeJsonLd = x.replace(/</g, '\\u003c');\n<script set:html={safeJsonLd} /><div set:html={other} />`;
    expect(auditFile('apps/web/src/layouts/BaseLayout.astro', doubleSetHtml)[0]).toContain('single set:html');
  });

  it('accepts clean domain and UI modules', () => {
    const cleanEngine = `import type { Pokemon } from '@raid-lab/data';\nexport const getAtk = (p: Pokemon): number => p.atk;`;
    expect(auditFile('packages/engine/src/clean.ts', cleanEngine)).toEqual([]);
  });
});
