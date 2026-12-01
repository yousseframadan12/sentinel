/* ===== Report builders (JSON / Markdown / standalone HTML). Pure functions. ===== */
const Report = (() => {
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const SEVS = ['critical', 'high', 'medium', 'low'];

  const gradeKey = (s) => (s >= 90 ? 'excellent' : s >= 75 ? 'good' : s >= 50 ? 'fair' : s >= 25 ? 'poor' : 'critical');

  function enrich(result, files, lang) {
    const byName = new Map(files.map((f) => [f.name, f]));
    return result.findings.map((f) => {
      const txt = ruleText(f.ruleId, lang);
      const ext = Engine.getExt(f.file);
      const src = byName.get(f.file);
      const context = [];
      const isNet = f.kind === 'net';
      if (src && !isNet && f.line > 0) {
        const lines = String(src.content).split(/\r?\n/);
        for (let n = Math.max(1, f.line - 2); n <= Math.min(lines.length, f.line + 2); n++) {
          context.push({ line: n, text: Engine.redactLine(lines[n - 1] || '', ext).slice(0, 240) });
        }
      }
      return {
        ruleId: f.ruleId,
        title: txt.title,
        severity: f.sev,
        cwe: f.cwe.map((c) => 'CWE-' + c),
        file: f.file,
        line: isNet ? null : f.line,
        column: isNet ? null : f.col,
        source: isNet ? 'passive-audit' : 'code',
        snippet: f.snippet,
        description: txt.desc.split('{e}').join(f.entropy !== undefined ? f.entropy : ''),
        remediation: txt.fix,
        fixExample: fixExample(f.ruleId, ext),
        context
      };
    });
  }

  const loc = (f) => (f.line ? f.file + ':' + f.line : f.file);
  function netInfo(result, t) {
    const n = result.net;
    if (!n) return null;
    return {
      target: n.target.host,
      hostsFromCT: n.hosts,
      filesScanned: n.fileCount,
      checks: n.checks.map((c) => ({ id: c.id, name: t('net.chk.' + c.id), status: c.status })),
      errors: n.errors || {}
    };
  }

  function summary(result, t, lang) {
    const s = result.stats;
    return {
      score: s.score,
      grade: t('dash.grade.' + gradeKey(s.score)),
      files: s.files,
      lines: s.lines,
      findings: s.total,
      bySeverity: s.counts,
      durationMs: s.ms
    };
  }

  function toJSON({ lang, t, result, files }) {
    return JSON.stringify({
      tool: 'Sentinel SAST',
      generatedAt: new Date().toISOString(),
      language: lang,
      note: t('preview.masked'),
      summary: summary(result, t, lang),
      passiveAudit: netInfo(result, t),
      findings: enrich(result, files, lang)
    }, null, 2);
  }

  function toMarkdown({ lang, t, result, files }) {
    const sum = summary(result, t, lang);
    const list = enrich(result, files, lang);
    const o = [];
    o.push('# ' + t('report.heading'), '');
    o.push('_' + t('report.generated') + ': ' + new Date().toISOString() + '_', '');
    o.push('## ' + t('report.summary'), '');
    o.push('| | |', '|---|---|');
    o.push('| ' + t('dash.score') + ' | **' + sum.score + '/100** (' + sum.grade + ') |');
    o.push('| ' + t('dash.files') + ' | ' + sum.files + ' |');
    o.push('| ' + t('dash.lines') + ' | ' + sum.lines + ' |');
    for (const s of SEVS) o.push('| ' + t('sev.' + s) + ' | ' + sum.bySeverity[s] + ' |');
    o.push('', '> ' + t('preview.masked'), '');
    const ni = netInfo(result, t);
    if (ni) {
      o.push('## ' + t('net.title'), '', '- **' + t('net.target') + ':** `' + ni.target + '`');
      for (const c of ni.checks) o.push('- ' + c.name + ': ' + t('net.' + (c.status === 'error' ? 'err' : c.status)));
      o.push('');
    }
    if (!list.length) o.push(t('report.nofindings'), '');
    let i = 0;
    for (const f of list) {
      i++;
      o.push('### ' + i + '. [' + t('sev.' + f.severity) + '] ' + f.title, '');
      o.push('- **' + t('report.rule') + ':** `' + f.ruleId + '` · ' + f.cwe.join(', '));
      o.push('- **' + t('report.location') + ':** `' + loc(f) + '`', '');
      o.push('```', f.context.length ? f.context.map((c) => (c.line === f.line ? '> ' : '  ') + c.line + ' | ' + c.text).join('\n') : f.snippet, '```', '');
      o.push(f.description, '');
      o.push('**' + t('f.fix') + ':** ' + f.remediation, '');
      if (f.fixExample) o.push('```', f.fixExample, '```', '');
    }
    o.push('---', '', t('legal.p1'), '', t('legal.p4'), '');
    return o.join('\n');
  }

  function toHTML({ lang, t, result, files }) {
    const dir = (LANGS.find((l) => l.code === lang) || {}).dir || 'ltr';
    const sum = summary(result, t, lang);
    const list = enrich(result, files, lang);
    const cards = list.map((f, i) => `
<article class="f s-${f.severity}">
  <h3><span class="sev">${esc(t('sev.' + f.severity))}</span> ${i + 1}. ${esc(f.title)}</h3>
  <p class="meta"><code>${esc(f.ruleId)}</code> · ${esc(f.cwe.join(', '))} · <code dir="ltr">${esc(loc(f))}</code></p>
  <pre dir="ltr">${esc(f.context.length ? f.context.map((c) => (c.line === f.line ? '> ' : '  ') + String(c.line).padStart(4) + ' | ' + c.text).join('\n') : f.snippet)}</pre>
  <p>${esc(f.description)}</p>
  <p><strong>${esc(t('f.fix'))}:</strong> ${esc(f.remediation)}</p>
  ${f.fixExample ? `<pre dir="ltr" class="fix">${esc(f.fixExample)}</pre>` : ''}
</article>`).join('\n');
    const ni = netInfo(result, t);
    const netBlock = ni ? `<h2>${esc(t('net.title'))}</h2><p>${esc(t('net.target'))}: <code dir="ltr">${esc(ni.target)}</code></p><ul>${ni.checks.map((c) => `<li>${esc(c.name)}: <strong>${esc(t('net.' + (c.status === 'error' ? 'err' : c.status)))}</strong></li>`).join('')}</ul>` : '';
    const tiles = SEVS.map((s) => `<div class="tile s-${s}"><b>${sum.bySeverity[s]}</b><span>${esc(t('sev.' + s))}</span></div>`).join('');
    return `<!doctype html>
<html lang="${esc(LANG_TAG[lang] || lang)}" dir="${dir}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(t('report.heading'))}</title>
<style>
:root{color-scheme:light dark;--bg:#fff;--fg:#000;--mut:#595959;--card:#fff;--line:#c9c9c9;--code:#f5f5f5}
@media (prefers-color-scheme:dark){:root{--bg:#000;--fg:#fff;--mut:#a6a6a6;--card:#0b0b0b;--line:#333;--code:#050505}}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--fg);font:15px/1.6 system-ui,-apple-system,"Segoe UI",Roboto,"Noto Sans Arabic","Noto Sans SC","Noto Sans JP",sans-serif}
main{max-width:60rem;margin:0 auto;padding:2rem 1rem 4rem}
h1{font-size:1.7rem;margin:0 0 .25rem}
.sub{color:var(--mut);margin:0 0 1.5rem}
.score{display:flex;flex-wrap:wrap;gap:.75rem;margin:1rem 0 2rem}
.tile{flex:1 1 7rem;background:var(--card);border:1px solid var(--line);border-radius:10px;padding:.75rem 1rem;display:flex;flex-direction:column}
.tile b{font-size:1.6rem}.tile span{color:var(--mut);font-size:.85rem}
.f{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:1rem 1.1rem;margin:0 0 1rem}
.f h3{margin:0 0 .25rem;font-size:1.05rem}
.sev{display:inline-block;font-size:.72rem;font-weight:600;padding:.05rem .5rem;border-radius:4px;border:1px solid var(--fg);vertical-align:middle}
.s-critical .sev{background:var(--fg);color:var(--bg)}.s-high .sev{border-width:2px}.s-low .sev{border-style:dashed;color:var(--mut);border-color:var(--mut)}
.s-critical.f{border-width:2px;border-color:var(--fg)}
.meta{color:var(--mut);font-size:.85rem;margin:.1rem 0 .6rem}
pre{background:var(--code);border:1px solid var(--line);border-radius:8px;padding:.6rem .8rem;overflow-x:auto;font:12.5px/1.6 ui-monospace,Menlo,Consolas,monospace;margin:.5rem 0}
code{font-family:ui-monospace,Menlo,Consolas,monospace;font-size:.9em}
footer{margin-top:2rem;color:var(--mut);font-size:.85rem;border-top:1px solid var(--line);padding-top:1rem}
</style>
</head>
<body>
<main>
<h1>${esc(t('report.heading'))}</h1>
<p class="sub">Sentinel SAST · ${esc(t('report.generated'))}: ${esc(new Date().toISOString())}</p>
<h2>${esc(t('report.summary'))}</h2>
<p><strong>${esc(t('dash.score'))}: ${sum.score}/100</strong> (${esc(sum.grade)}) · ${esc(t('dash.files'))}: ${sum.files} · ${esc(t('dash.lines'))}: ${sum.lines}</p>
<div class="score">${tiles}</div>
${netBlock}<p class="sub">${esc(t('preview.masked'))}</p>
${list.length ? cards : `<p>${esc(t('report.nofindings'))}</p>`}
<footer><p>${esc(t('legal.p1'))}</p><p>${esc(t('legal.p4'))}</p></footer>
</main>
</body>
</html>`;
  }

  function build(kind, ctx) {
    if (kind === 'json') return { text: toJSON(ctx), ext: 'json' };
    if (kind === 'md') return { text: toMarkdown(ctx), ext: 'md' };
    return { text: toHTML(ctx), ext: 'html' };
  }

  return { build, gradeKey, enrich };
})();
if (typeof module !== 'undefined') module.exports = Report;
