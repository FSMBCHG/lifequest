import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import '../src/core/bootstrapGlobals.js';
import { bindWindowGlobals } from 'virtual:lq-legacy-core';
import { registerPhase2Globals } from '../src/ai/phase2Bridge.js';

const excludeHandlers = new Set([
  'if', 'for', 'while', 'switch', 'return', 'typeof', 'Number', 'String', 'Boolean',
  'Math', 'Date', 'Array', 'Object', 'JSON', 'event', 'this', 'document', 'window',
  'setTimeout', 'clearTimeout', 'console', 'closest', 'max', 'min', 'remove', 'replace',
  'stopPropagation', 'preventDefault', 'focus', 'blur', 'click', 'trim', 'parseInt',
  'parseFloat', 'encodeURIComponent', 'decodeURIComponent', 'alert', 'confirm', 'prompt',
]);

function extractHandlers(text) {
  const found = new Set();
  const attrRe = /(?:onclick|onsubmit|onchange|oninput|onkeydown|onkeyup|onblur|onfocus)="([^"]+)"/g;
  let m;
  while ((m = attrRe.exec(text)) !== null) {
    const expr = m[1];
    const fnRe = /\b([A-Za-z_$][A-Za-z0-9_$]*)\s*\(/g;
    let fm;
    while ((fm = fnRe.exec(expr)) !== null) {
      if (!excludeHandlers.has(fm[1])) found.add(fm[1]);
    }
  }
  return found;
}

describe('Inline HTML Handler Global Bindings Audit', () => {
  it('binds 100% of referenced inline handlers (legacy + Phase 2 + golden fixture) on window', () => {
    bindWindowGlobals();
    registerPhase2Globals();

    const root = process.cwd();
    const allReferenced = new Set();

    const indexHtml = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
    for (const h of extractHandlers(indexHtml)) allReferenced.add(h);

    for (const sub of ['legacy', 'core', 'life', 'ai']) {
      const dir = path.join(root, 'src', sub);
      if (!fs.existsSync(dir)) continue;
      for (const file of fs.readdirSync(dir).filter((f) => f.endsWith('.js'))) {
        const content = fs.readFileSync(path.join(dir, file), 'utf8');
        for (const h of extractHandlers(content)) allReferenced.add(h);
      }
    }

    const golden = JSON.parse(fs.readFileSync(path.join(root, 'tests/fixtures/v683-golden.json'), 'utf8'));
    for (const h of golden.inlineHandlers) allReferenced.add(h);

    expect(allReferenced.size).toBeGreaterThanOrEqual(280);
    const missing = Array.from(allReferenced).filter((name) => typeof window[name] !== 'function').sort();
    expect(missing).toEqual([]);
  });
});
