import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { compile } from '/opt/npm-tools/node_modules/tailwindcss/dist/lib.mjs';
const dir = path.dirname(fileURLToPath(import.meta.url));
const rd = (f) => fs.readFileSync(path.join(dir, f), 'utf8');

// Tailwind treats text-/border-/bg-[var(..)] as ambiguous; the app uses named classes, so any leftover is a bug.
let app = rd('app.js');
const leftovers = app.match(/[a-z:-]+-\[var\([^\]]+\]/g);
if (leftovers) { console.error('UNMAPPED var classes:', [...new Set(leftovers)]); process.exit(1); }

// Tailwind v4, compiled locally and inlined (no CDN, no runtime JIT)
const base = '/opt/npm-tools/node_modules/tailwindcss/';
const comp = await compile('@layer theme, base, components, utilities; @import "tailwindcss/theme.css" layer(theme); @import "tailwindcss/preflight.css" layer(base); @import "tailwindcss/utilities.css" layer(utilities);', {
  base,
  loadStylesheet: async (id) => { const p = id.startsWith('tailwindcss/') ? base + id.slice('tailwindcss/'.length) : id; return { path: p, base, content: fs.readFileSync(p, 'utf8') }; }
});
const cands = new Set(app.split(/[\s"'`<>${}()=;,]+/).filter(Boolean));
// arbitrary values contain brackets/spaces-free tokens; also re-add tokens split by "(" e.g. none needed
const css = comp.build([...cands]);

const strip = (s) => s.replace(/^if \(typeof module[^\n]*\n/gm, '');
const put = (o, k, v) => o.replace('/*__' + k + '__*/', () => v);
let out = rd('template.html');
out = put(out, 'TAILWIND', css);
out = put(out, 'ENGINE', strip(rd('engine.js')));
out = put(out, 'NET', strip(rd('net.js')));
out = put(out, 'SAMPLE', strip(rd('sample.js')));
out = put(out, 'RULES', strip(rd('rules-i18n.js')));
out = put(out, 'RULES_NET', strip(rd('rules-i18n-net.js')));
out = put(out, 'UI', strip(rd('ui-i18n.js')));
out = put(out, 'UI2', strip(rd('ui-i18n-2.js')));
out = put(out, 'REPORT', strip(rd('report.js')));
out = put(out, 'APP', app);

const left = out.match(/\/\*__[A-Z0-9_]+__\*\//g);
if (left) { console.error('unfilled placeholders', left); process.exit(1); }
fs.writeFileSync(path.join(dir, 'index.html'), out);
console.log('built index.html', (out.length / 1024).toFixed(0) + ' KB; tailwind css', (css.length / 1024).toFixed(0) + ' KB; candidates', cands.size);
