/* ===== Sentinel SAST UI (React + htm + Tailwind), monochrome ===== */
const { useState, useEffect, useMemo, useRef } = React;
const html = htm.bind(React.createElement);

const LS = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* storage unavailable */ } }
};

const ICONS = {
  shield: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',
  lock: '<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/>',
  folder: '<path d="m6 14 1.5-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2v2"/>',
  file: '<path d="M10 12.5 8 15l2 2.5"/><path d="m14 12.5 2 2.5-2 2.5"/><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><path d="M14 2v6h6"/>',
  play: '<polygon points="6 3 20 12 6 21 6 3"/>',
  trash: '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/>',
  languages: '<path d="m5 8 6 6"/><path d="m4 14 6-6 2-3"/><path d="M2 5h12"/><path d="M7 2h1"/><path d="m22 22-5-10-5 10"/><path d="M14 18h6"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>',
  moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
  alert: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
  chevron: '<path d="m6 9 6 6 6-6"/>',
  x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  copy: '<rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  minus: '<path d="M5 12h14"/>',
  json: '<path d="M10 12a1 1 0 0 0-1 1v1a1 1 0 0 1-1 1 1 1 0 0 1 1 1v1a1 1 0 0 0 1 1"/><path d="M14 18a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1 1 1 0 0 1-1-1v-1a1 1 0 0 0-1-1"/><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><path d="M14 2v6h6"/>',
  text: '<path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><path d="M14 2v6h6"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>',
  scale: '<path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="M7 21h10"/><path d="M12 3v18"/><path d="M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2"/>',
  scan: '<path d="M3 7V5a2 2 0 0 1 2-2h2"/><path d="M17 3h2a2 2 0 0 1 2 2v2"/><path d="M21 17v2a2 2 0 0 1-2 2h-2"/><path d="M7 21H5a2 2 0 0 1-2-2v-2"/><path d="M7 12h10"/>',
  list: '<path d="M3 12h.01"/><path d="M3 18h.01"/><path d="M3 6h.01"/><path d="M8 12h13"/><path d="M8 18h13"/><path d="M8 6h13"/>',
  book: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
  package: '<path d="m7.5 4.27 9 5.15"/><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/>',
  globe: '<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>',
  code: '<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>',
  circle: '<circle cx="12" cy="12" r="9" stroke-dasharray="3 3"/>',
  loader: '<path d="M21 12a9 9 0 1 1-6.219-8.56"/>',
  checkc: '<path d="M21.801 10A10 10 0 1 1 17 3.335"/><path d="m9 11 3 3L22 4"/>',
  xc: '<circle cx="12" cy="12" r="10"/><path d="m15 9-6 6"/><path d="m9 9 6 6"/>'
};

const REDUCED = (() => { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } })();
function useCountUp(v, ms) {
  const [n, setN] = useState(REDUCED ? v : 0);
  useEffect(() => {
    if (REDUCED) { setN(v); return undefined; }
    let raf, t0 = 0;
    const tick = (ts) => {
      if (!t0) t0 = ts;
      const p = Math.min(1, (ts - t0) / (ms || 800));
      setN(Math.round(v * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [v]);
  return n;
}
function Count({ v }) { return html`<span>${useCountUp(v, 700)}</span>`; }

function Icon({ n, size = 18, className = '' }) {
  return html`<svg className=${'shrink-0 ' + className} width=${size} height=${size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" dangerouslySetInnerHTML=${{ __html: ICONS[n] }} />`;
}

const SEVS = Engine.SEV_ORDER;
const SEVLEVEL = { critical: 4, high: 3, medium: 2, low: 1 };
const CATS = ['secrets', 'injection', 'xss', 'crypto', 'path', 'dns', 'ct'];
const PASTE_EXTS = ['js', 'ts', 'jsx', 'tsx', 'py', 'php', 'html', 'java', 'go', 'sql', 'json', 'env'];
const MAX_FILES = 5000;
const ALL_RULES = [...Engine.RULES, ...Net.RULES];

/* four-bar meter: filled bars = severity level (shape, not colour) */
function SevMeter({ sev }) {
  const n = SEVLEVEL[sev];
  return html`<span className="inline-flex items-end gap-[2px]" aria-hidden="true">
    ${[1, 2, 3, 4].map((i) => html`<span key=${i} style=${{ display: 'block', width: 3, height: 3 + i * 2, border: '1px solid currentColor', background: i <= n ? 'currentColor' : 'transparent', opacity: i <= n ? 1 : 0.5 }}></span>`)}
  </span>`;
}

function SevChip({ sev, t }) {
  return html`<span className=${'sev sev-' + sev + ' inline-flex items-center gap-1.5 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide'}><${SevMeter} sev=${sev} />${t('sev.' + sev)}</span>`;
}

function Gauge({ score, t }) {
  const shown = useCountUp(score, 1000);
  const grade = t('dash.grade.' + Report.gradeKey(score));
  return html`
    <div className="flex flex-col items-center">
      <svg viewBox="0 0 140 140" width="150" height="150" role="img" aria-label=${t('dash.score') + ': ' + score + '/100'}>
        <circle cx="70" cy="70" r="54" fill="none" strokeWidth="10" pathLength="100" strokeDasharray="75 100" strokeLinecap="butt" transform="rotate(135 70 70)" style=${{ stroke: 'var(--line)' }} />
        ${shown > 0 && html`<circle cx="70" cy="70" r="54" fill="none" strokeWidth="10" pathLength="100" strokeDasharray=${(shown * 0.75) + ' 100'} strokeLinecap="butt" transform="rotate(135 70 70)" style=${{ stroke: 'var(--fg)' }} className="gauge-arc" />`}
        <text x="70" y="76" textAnchor="middle" fontSize="38" fontWeight="600" style=${{ fill: 'var(--fg)', fontVariantNumeric: 'tabular-nums' }}>${shown}</text>
        <text x="70" y="96" textAnchor="middle" fontSize="11" style=${{ fill: 'var(--mut)' }}>/ 100</text>
      </svg>
      <div className="-mt-2 text-sm font-semibold">${grade}</div>
      <div className="text-xs t-mut">${t('dash.score')}</div>
    </div>`;
}

function CodeBlock({ code, t }) {
  const [done, setDone] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(code); setDone(true); setTimeout(() => setDone(false), 1500); } catch (e) { /* clipboard refused */ }
  };
  return html`
    <div className="relative rounded-md border bd-line bg-code">
      <button type="button" onClick=${copy} className="btn-ghost absolute end-2 top-2 inline-flex items-center gap-1 px-2 py-1 text-xs">
        <${Icon} n=${done ? 'check' : 'copy'} size=${14} />${done ? t('copied') : t('copy')}
      </button>
      <pre dir="ltr" className="code overflow-x-auto p-3 pe-24 text-left text-[12.5px] leading-6">${code}</pre>
    </div>`;
}

function Preview({ content, ext, line, t }) {
  const [wide, setWide] = useState(false);
  const lines = useMemo(() => String(content).split(/\r?\n/), [content]);
  const span = wide ? 25 : 3;
  const from = Math.max(1, line - span), to = Math.min(lines.length, line + span);
  const rows = [];
  for (let n = from; n <= to; n++) rows.push({ n, text: Engine.redactLine(lines[n - 1] || '', ext).slice(0, 400) });
  return html`
    <div className="overflow-hidden rounded-md border bd-line bg-code">
      <div className="flex items-center justify-between gap-2 border-b bd-line px-3 py-1.5 text-xs t-mut">
        <span className="inline-flex items-center gap-1.5"><${Icon} n="lock" size=${13} />${t('preview.masked')}</span>
        <button type="button" onClick=${() => setWide(!wide)} className="btn-ghost px-2 py-0.5">${wide ? t('f.less') : t('f.more')}</button>
      </div>
      <div dir="ltr" className="code overflow-x-auto py-1 text-[12.5px] leading-6">
        ${rows.map((r) => html`
          <div key=${r.n} className="flex min-w-max" style=${r.n === line ? { background: 'color-mix(in srgb, var(--fg) 16%, transparent)', boxShadow: 'inset 3px 0 0 var(--fg)' } : null}>
            <span className="w-12 shrink-0 select-none pe-3 text-right" style=${{ color: r.n === line ? 'var(--fg)' : 'var(--mut)', fontWeight: r.n === line ? 600 : 400 }}>${r.n}</span>
            <span className="whitespace-pre pe-4" style=${{ fontWeight: r.n === line ? 600 : 400 }}>${r.text || ' '}</span>
          </div>`)}
      </div>
    </div>`;
}

function Detail({ f, content, lang, t }) {
  const txt = ruleText(f.ruleId, lang);
  const isNet = f.kind === 'net';
  const ext = Engine.getExt(f.file);
  const desc = txt.desc.split('{e}').join(f.entropy !== undefined ? f.entropy : '');
  const example = fixExample(f.ruleId, ext);
  const label = (s) => html`<h4 className="label mb-2">${s}</h4>`;
  return html`
    <div className="grid min-w-0 gap-5">
      <header className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <${SevChip} sev=${f.sev} t=${t} />
          ${f.cwe.map((c) => html`<span key=${c} className="code rounded border bd-line px-1.5 text-[11px] t-mut">CWE-${c}</span>`)}
          <span dir="ltr" className="code text-[11px] t-mut">${f.ruleId}</span>
        </div>
        <h3 className="mt-2 text-xl font-semibold leading-snug">${txt.title}</h3>
        <p dir="ltr" className="code mt-1 break-all text-start text-xs t-mut">${isNet ? f.file : f.file + ':' + f.line}</p>
      </header>
      <section className="min-w-0">
        ${label(isNet ? t('net.evidence') : t('f.context') + ' · ' + t('f.line', { n: f.line }))}
        ${isNet
          ? html`<pre dir="ltr" className="code overflow-x-auto rounded-md border bd-line bg-code p-3 text-left text-[12.5px] leading-6">${f.snippet}</pre>`
          : html`<${Preview} content=${content} ext=${ext} line=${f.line} t=${t} />`}
      </section>
      <section>
        ${label(t('f.why'))}
        <p className="text-sm leading-relaxed">${desc}</p>
      </section>
      <section className="fixbox">
        <div className="fixbox-h"><${Icon} n="checkc" size=${16} />${t('f.fix')}</div>
        <div className="grid min-w-0 gap-3 p-3 sm:p-4">
          <p className="text-sm leading-relaxed">${txt.fix}</p>
          ${example && html`<div className="min-w-0">${label(t('f.example'))}<${CodeBlock} code=${example} t=${t} /></div>`}
        </div>
      </section>
    </div>`;
}

function StatusBadge({ s, t }) {
  const map = { pass: ['check', 'net.pass'], warn: ['alert', 'net.warn'], fail: ['x', 'net.fail'], error: ['minus', 'net.err'] };
  const m = map[s] || map.error;
  return html`<span className=${'st st-' + s}><${Icon} n=${m[0]} size=${12} />${t(m[1])}</span>`;
}

function NetSummary({ net, t }) {
  const detail = (c) => (c.id === 'ct' && c.status !== 'error' ? t('net.hosts', { n: net.hosts }) : c.id === 'src' && c.status !== 'error' ? t('net.files', { n: net.fileCount }) : '');
  const errs = Object.keys(net.errors || {});
  return html`
    <section className="card grid gap-3 p-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="font-semibold">${t('net.title')}</h3>
        <span className="text-sm"><span className="t-mut">${t('net.target')}: </span><span dir="ltr" className="code">${net.target.host}</span></span>
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
        ${net.checks.map((c) => html`
          <div key=${c.id} className="rounded-md border bd-line p-2.5">
            <div className="mb-1.5 text-xs t-mut">${t('net.chk.' + c.id)}</div>
            <${StatusBadge} s=${c.status} t=${t} />
            ${detail(c) && html`<div className="mt-1.5 text-xs t-mut">${detail(c)}</div>`}
          </div>`)}
      </div>
      ${errs.length > 0 && html`
        <ul className="grid gap-1 text-xs t-mut">
          ${errs.map((k) => html`<li key=${k}>${t('step.' + k)}: ${t('err.' + net.errors[k])}</li>`)}
        </ul>`}
    </section>`;
}

function Findings({ t, lang, result, filesByName, exportReport }) {
  const [sevF, setSevF] = useState(null);
  const [fileF, setFileF] = useState('all');
  const [q, setQ] = useState('');
  const [limit, setLimit] = useState(40);
  const [openId, setOpenId] = useState(result.findings.length ? result.findings[0].id : null);
  useEffect(() => { setSevF(null); setFileF('all'); setQ(''); setLimit(40); setOpenId(result.findings.length ? result.findings[0].id : null); }, [result]);

  const fileOptions = useMemo(() => {
    const m = new Map();
    for (const f of result.findings) m.set(f.file, (m.get(f.file) || 0) + 1);
    return [...m.entries()].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1));
  }, [result]);

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return result.findings.filter((f) => {
      if (sevF && f.sev !== sevF) return false;
      if (fileF !== 'all' && f.file !== fileF) return false;
      if (needle) {
        const hay = (ruleText(f.ruleId, lang).title + ' ' + f.file + ' ' + f.snippet + ' ' + f.cwe.map((c) => 'cwe-' + c).join(' ') + ' ' + f.ruleId).toLowerCase();
        if (!hay.includes(needle)) return false;
      }
      return true;
    });
  }, [result, sevF, fileF, q, lang]);

  const st = result.stats;
  const selected = filtered.find((f) => f.id === openId) || null;
  const contentOf = (f) => (filesByName.get(f.file) || { content: f.snippet }).content;
  const stat = (label, value) => html`<span className="whitespace-nowrap"><b className="tabular-nums">${value}</b> <span className="t-mut">${label}</span></span>`;

  return html`
    <div className="stack">
      ${result.net && html`<${NetSummary} net=${result.net} t=${t} />`}

      <section className="card split-gauge p-4 lg:p-5">
        <div className="flex justify-center"><${Gauge} score=${st.score} t=${t} /></div>
        <div className="grid min-w-0 gap-4">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            ${SEVS.map((s) => html`
              <button key=${s} type="button" onClick=${() => { setSevF(sevF === s ? null : s); setLimit(40); }} aria-pressed=${sevF === s}
                className=${'sevcard' + (sevF === s ? ' is-on' : '')}>
                <div className="flex items-center gap-2 text-sm t-mut"><${SevMeter} sev=${s} />${t('sev.' + s)}</div>
                <div className="mt-1 text-3xl font-semibold tabular-nums" style=${{ opacity: st.counts[s] ? 1 : 0.4 }}><${Count} v=${st.counts[s]} /></div>
                <div className="sevbar"><i style=${{ width: (st.total ? Math.max(st.counts[s] ? 6 : 0, Math.round((st.counts[s] / st.total) * 100)) : 0) + '%' }}></i></div>
              </button>`)}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t bd-line pt-3 text-sm">
            <div className="flex flex-wrap gap-x-5 gap-y-1">
              ${stat(t('dash.total'), st.total)}${stat(t('dash.files'), st.files)}${stat(t('dash.lines'), st.lines.toLocaleString())}${stat(t('dash.time'), st.ms + ' ms')}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm t-mut">${t('export.title')}</span>
              <button type="button" className="btn" onClick=${() => exportReport('json')}><${Icon} n="json" size=${16} />${t('export.json')}</button>
              <button type="button" className="btn" onClick=${() => exportReport('html')}><${Icon} n="download" size=${16} />${t('export.html')}</button>
              <button type="button" className="btn" onClick=${() => exportReport('md')}><${Icon} n="text" size=${16} />${t('export.md')}</button>
            </div>
          </div>
        </div>
      </section>

      <section className="grid min-w-0 gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-0 flex-1 basis-56">
            <${Icon} n="search" size=${16} className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 t-mut" />
            <input id="finding-search" type="search" value=${q} onInput=${(e) => { setQ(e.target.value); setLimit(40); }} placeholder=${t('filter.search')} aria-label=${t('filter.search')} className="field w-full ps-9" />
          </div>
          <select id="file-filter" value=${fileF} onChange=${(e) => { setFileF(e.target.value); setLimit(40); }} aria-label=${t('filter.file')} className="field min-w-0 max-w-full sm:max-w-xs">
            <option value="all">${t('filter.file')}: ${t('filter.all')}</option>
            ${fileOptions.map(([name, n]) => html`<option key=${name} value=${name}>${name} (${n})</option>`)}
          </select>
        </div>
        <div className="text-sm t-mut">${t('findings.title')} · ${t('findings.shown', { n: Math.min(limit, filtered.length), total: result.findings.length })}</div>

        ${result.findings.length === 0 && html`<div className="card p-6 text-center">${t('findings.clean')}</div>`}
        ${result.findings.length > 0 && filtered.length === 0 && html`<div className="card p-6 text-center t-mut">${t('findings.none')}</div>`}

        ${filtered.length > 0 && html`
          <div className="split-md">
            <div className="card list-pane min-w-0">
              ${filtered.slice(0, limit).map((f, idx) => {
                const on = selected && selected.id === f.id;
                const txt = ruleText(f.ruleId, lang);
                return html`
                  <div key=${f.id} className="rise" style=${{ '--i': Math.min(idx, 14) }}>
                    <button type="button" onClick=${() => setOpenId(on ? null : f.id)} aria-expanded=${on} className=${'frow' + (on ? ' is-on' : '')}>
                      <span className="mt-0.5 shrink-0"><${SevChip} sev=${f.sev} t=${t} /></span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-medium leading-snug">${txt.title}</span>
                        <span dir="ltr" className="code mt-0.5 block truncate text-start text-xs t-mut">${f.kind === 'net' ? f.file : f.file + ':' + f.line}</span>
                      </span>
                    </button>
                    ${on && html`<div className="inline-detail fade border-b bd-line p-3 sm:p-4"><${Detail} f=${f} content=${contentOf(f)} lang=${lang} t=${t} /></div>`}
                  </div>`;
              })}
              ${filtered.length > limit && html`<div className="p-3 text-center"><button type="button" className="btn" onClick=${() => setLimit(limit + 40)}>${t('findings.more')}</button></div>`}
            </div>
            <aside className="card detail-pane p-5" aria-live="polite">
              ${selected
                ? html`<div key=${selected.id} className="fade"><${Detail} f=${selected} content=${contentOf(selected)} lang=${lang} t=${t} /></div>`
                : html`<p className="py-10 text-center t-mut">${t('findings.title')}</p>`}
            </aside>
          </div>`}
      </section>
    </div>`;
}

function Rules({ t, lang }) {
  return html`
    <div className="stack">
      <div>
        <h2 className="text-xl font-semibold">${t('rules.title')}</h2>
        <p className="text-sm t-mut">${t('rules.sub', { n: ALL_RULES.length })}</p>
      </div>
      ${CATS.map((cat) => html`
        <section key=${cat} className="grid gap-2">
          <h3 className="text-sm font-semibold uppercase tracking-wider t-mut">${t('cat.' + cat)}</h3>
          ${ALL_RULES.filter((r) => r.cat === cat).map((r) => {
            const tx = ruleText(r.id, lang);
            const ex = fixExample(r.id, 'js');
            return html`
              <details key=${r.id} className="card group">
                <summary className="flex cursor-pointer list-none items-center gap-3 p-3 sm:p-4">
                  <${SevChip} sev=${r.sev} t=${t} />
                  <span className="min-w-0 flex-1 font-medium">${tx.title}</span>
                  ${r.cwe.map((c) => html`<span key=${c} className="code hidden rounded border bd-line px-1.5 text-[11px] t-mut sm:inline">CWE-${c}</span>`)}
                  <${Icon} n="chevron" size=${18} className="t-mut transition-transform group-open:rotate-180" />
                </summary>
                <div className="grid gap-3 border-t bd-line p-3 text-sm leading-relaxed sm:p-4">
                  <p>${tx.desc.split('{e}').join('4.3')}</p>
                  <p><strong>${t('f.fix')}:</strong> ${tx.fix}</p>
                  ${ex && html`<${CodeBlock} code=${ex} t=${t} />`}
                </div>
              </details>`;
          })}
        </section>`)}
    </div>`;
}

/* ---------- file ingestion ---------- */

async function ingest(items) {
  const ok = [];
  let skip = 0;
  for (const it of items) {
    const { path, file } = it;
    if (ok.length >= MAX_FILES) { skip++; continue; }
    if (!Engine.isSupported(path) || Engine.shouldSkipPath(path) || file.size > Engine.MAX_FILE_BYTES) { skip++; continue; }
    try {
      const content = await file.text();
      if (content.indexOf('\u0000') >= 0) { skip++; continue; }
      ok.push({ id: path + ':' + file.size, name: path, content, size: file.size });
    } catch (e) { skip++; }
  }
  return { ok, skip };
}

async function walkEntry(entry, out) {
  if (out.length >= MAX_FILES * 2) return;
  if (entry.isFile) {
    const file = await new Promise((res, rej) => entry.file(res, rej));
    out.push({ path: entry.fullPath.replace(/^\//, ''), file });
  } else if (entry.isDirectory) {
    if (Engine.shouldSkipPath(entry.fullPath)) return;
    const reader = entry.createReader();
    let batch;
    do {
      batch = await new Promise((res, rej) => reader.readEntries(res, rej));
      for (const e of batch) await walkEntry(e, out);
    } while (batch.length);
  }
}

async function saveFile(name, text) {
  let dl = null;
  try { dl = window.claude && window.claude.use ? await window.claude.use('downloads') : null; } catch (e) { dl = null; }
  if (dl) {
    try { await dl.save({ filename: name, data: text }); return 'saved'; }
    catch (e) { if (e && e.code === 'declined') return 'declined'; return 'failed'; }
  }
  let framed = false;
  try { framed = window.self !== window.top; } catch (e) { framed = true; }
  if (framed) return 'failed';
  try {
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    return 'saved';
  } catch (e) { return 'failed'; }
}

function initLang() {
  const saved = LS.get('sentinel.lang');
  if (saved && LANGS.some((l) => l.code === saved)) return saved;
  const nav = ((navigator.language || 'en') + '').slice(0, 2).toLowerCase();
  return LANGS.some((l) => l.code === nav) ? nav : 'en';
}

function LegalModal({ t, accepted, onAccept, onClose }) {
  const ref = useRef(null);
  useEffect(() => {
    if (ref.current) ref.current.focus();
    const onKey = (e) => { if (e.key === 'Escape' && accepted) onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [accepted]);
  return html`
    <div className="anim-fade fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-3 sm:items-center" role="presentation" style=${{ backdropFilter: 'blur(4px)' }}>
      <div role="dialog" aria-modal="true" aria-labelledby="legal-title" className="card anim-pop max-h-[92vh] w-full max-w-xl overflow-y-auto p-5 sm:p-6" style=${{ borderColor: 'var(--fg)' }}>
        <div className="mb-3 flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-md" style=${{ background: 'var(--fg)', color: 'var(--bg)' }}><${Icon} n="scale" size=${22} /></span>
          <h2 id="legal-title" className="text-lg font-semibold">${t('legal.title')}</h2>
        </div>
        <div className="grid gap-3 text-sm leading-relaxed">
          <p>${t('legal.p1')}</p>
          <p className="flex items-start gap-2"><${Icon} n="lock" size=${16} className="mt-1" /><span>${t('legal.p2')}</span></p>
          <p>${t('legal.p3')}</p>
          <p className="rounded-md border-2 p-3 font-medium" style=${{ borderColor: 'var(--fg)' }}>${t('legal.p4')}</p>
        </div>
        <div className="mt-5 flex flex-wrap justify-end gap-2">
          ${accepted && html`<button type="button" className="btn" onClick=${onClose}>${t('legal.close')}</button>`}
          ${!accepted && html`<button type="button" ref=${ref} className="btn-primary" onClick=${onAccept}><${Icon} n="check" size=${16} />${t('legal.accept')}</button>`}
        </div>
      </div>
    </div>`;
}

function ReportModal({ t, data, onClose }) {
  const [done, setDone] = useState(false);
  const taRef = useRef(null);
  const copy = async () => {
    try { await navigator.clipboard.writeText(data.text); setDone(true); setTimeout(() => setDone(false), 1500); }
    catch (e) { if (taRef.current) { taRef.current.focus(); taRef.current.select(); } }
  };
  return html`
    <div className="anim-fade fixed inset-0 z-40 flex items-end justify-center bg-black/70 p-3 sm:items-center">
      <div role="dialog" aria-modal="true" aria-label=${t('report.title')} className="card anim-pop flex max-h-[90vh] w-full max-w-3xl flex-col gap-3 p-4" style=${{ borderColor: 'var(--fg)' }}>
        <div className="flex items-center justify-between gap-2">
          <h2 className="min-w-0 truncate font-semibold">${t('report.title')} · <span className="code text-sm t-mut" dir="ltr">${data.name}</span></h2>
          <button type="button" className="btn-ghost p-1.5" onClick=${onClose} aria-label=${t('legal.close')}><${Icon} n="x" /></button>
        </div>
        <textarea ref=${taRef} id="report-text" readOnly dir="ltr" value=${data.text} className="field code h-[55vh] w-full resize-none text-[12px] leading-5"></textarea>
        <div className="flex justify-end"><button type="button" className="btn-primary" onClick=${copy}><${Icon} n=${done ? 'check' : 'copy'} size=${16} />${done ? t('copied') : t('copy')}</button></div>
      </div>
    </div>`;
}

function StepRow({ id, state, t }) {
  const s = state ? state.s : 'pending';
  const icon = s === 'running' ? 'loader' : s === 'ok' ? 'checkc' : s === 'failed' ? 'xc' : 'circle';
  const label = s === 'failed' ? t('err.' + (state.code || 'network')) : t('step.' + s);
  return html`
    <li className=${'flex items-start gap-3 rounded-md border bd-line p-3 ' + (s === 'running' ? 'pulse-row' : '')}>
      <${Icon} n=${icon} size=${20} className=${'mt-0.5 ' + (s === 'running' ? 'animate-spin' : '') + (s === 'pending' ? ' t-mut' : '')} />
      <div className="min-w-0">
        <div className="font-medium">${t('step.' + id)}</div>
        <div className="text-xs t-mut">${s === 'failed' ? t('step.failed') + ' · ' + label : label}</div>
      </div>
    </li>`;
}

const cmpFindings = (a, b) => Engine.SEV_RANK[a.sev] - Engine.SEV_RANK[b.sev] || (a.file < b.file ? -1 : a.file > b.file ? 1 : 0) || a.line - b.line;

function App() {
  const [lang, setLang] = useState(initLang);
  const [theme, setTheme] = useState(() => (LS.get('sentinel.theme') === 'light' ? 'light' : 'dark'));
  const [tab, setTab] = useState('scan');
  const [mode, setMode] = useState('local');
  const [files, setFiles] = useState(SAMPLE_FILES);
  const [skipped, setSkipped] = useState(0);
  const [paste, setPaste] = useState('');
  const [pasteExt, setPasteExt] = useState('js');
  const [entropyOn, setEntropyOn] = useState(true);
  const [progress, setProgress] = useState(null);
  const [result, setResult] = useState(null);
  const [drag, setDrag] = useState(false);
  const [urlInput, setUrlInput] = useState('');
  const [urlScripts, setUrlScripts] = useState(true);
  const [urlConfirm, setUrlConfirm] = useState(false);
  const [urlErr, setUrlErr] = useState('');
  const [steps, setSteps] = useState(null);
  const [busy, setBusy] = useState(false);
  const [urlFailed, setUrlFailed] = useState(false);
  const [legalOpen, setLegalOpen] = useState(() => LS.get('sentinel.legal') !== '1');
  const [accepted, setAccepted] = useState(() => LS.get('sentinel.legal') === '1');
  const [toast, setToast] = useState(null);
  const [reportModal, setReportModal] = useState(null);
  const fileInput = useRef(null);
  const dirInput = useRef(null);
  const pasteCount = useRef(1);

  const t = useMemo(() => makeT(lang), [lang]);
  const meta = LANGS.find((l) => l.code === lang) || LANGS[1];

  useEffect(() => {
    const el = document.documentElement;
    el.lang = LANG_TAG[lang] || lang;
    el.dir = meta.dir;
    document.title = 'Sentinel SAST';
    LS.set('sentinel.lang', lang);
  }, [lang]);
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    LS.set('sentinel.theme', theme);
  }, [theme]);
  useEffect(() => {
    if (!toast) return undefined;
    const id = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(id);
  }, [toast]);
  useEffect(() => {
    if (dirInput.current) { dirInput.current.setAttribute('webkitdirectory', ''); dirInput.current.setAttribute('directory', ''); }
  }, [mode]);

  const filesByName = useMemo(() => new Map((result ? result.files : []).map((f) => [f.name, f])), [result]);

  const addItems = async (items) => {
    const { ok, skip } = await ingest(items);
    setSkipped((s) => s + skip);
    setFiles((prev) => {
      const map = new Map(prev.filter((f) => !f.sample).map((f) => [f.name, f]));
      for (const f of ok) map.set(f.name, f);
      return [...map.values()];
    });
  };
  const onPick = (e) => {
    const list = [...e.target.files].map((file) => ({ path: file.webkitRelativePath || file.name, file }));
    e.target.value = '';
    addItems(list);
  };
  const onDrop = async (e) => {
    e.preventDefault();
    setDrag(false);
    const dt = e.dataTransfer;
    const entries = dt.items ? [...dt.items].map((i) => (i.webkitGetAsEntry ? i.webkitGetAsEntry() : null)).filter(Boolean) : [];
    if (entries.length) {
      const out = [];
      try { for (const en of entries) await walkEntry(en, out); } catch (err) { /* unreadable entry */ }
      addItems(out);
    } else {
      addItems([...dt.files].map((file) => ({ path: file.name, file })));
    }
  };

  const loadSample = () => { setFiles(SAMPLE_FILES); setSkipped(0); };
  const clearAll = () => { setFiles([]); setSkipped(0); };
  const removeFile = (id) => setFiles((p) => p.filter((f) => f.id !== id));

  const canRun = !progress && (files.length > 0 || paste.trim().length > 0);
  const run = async () => {
    let list = files;
    if (paste.trim()) {
      const name = 'pasted-' + pasteCount.current++ + '.' + pasteExt;
      list = [...files.filter((f) => !f.sample), { id: name, name, content: paste, size: paste.length }];
      setFiles(list);
      setPaste('');
    }
    if (!list.length) return;
    setProgress({ done: 0, total: list.length });
    const r = await Engine.scanAll(list, { entropy: entropyOn }, (done, total) => setProgress({ done, total }));
    setResult({ findings: r.findings, stats: r.stats, files: list, net: null });
    setProgress(null);
    setTab('findings');
    setToast(t('scan.done', { ms: r.stats.ms }));
    window.scrollTo({ top: 0 });
  };

  const canRunUrl = !busy && urlInput.trim().length > 0 && urlConfirm;
  const runUrl = async () => {
    const target = Net.parseTarget(urlInput);
    if (!target) { setUrlErr(t('url.invalid')); return; }
    setUrlErr('');
    setUrlFailed(false);
    setSteps({ dns: { s: 'pending' }, ct: { s: 'pending' }, src: { s: 'pending' } });
    setBusy(true);
    const t0 = Date.now();
    let net;
    try {
      net = await Net.audit(target, { scripts: urlScripts }, (id, s, code) => setSteps((p) => Object.assign({}, p, { [id]: { s, code } })));
    } catch (e) {
      net = { findings: [], files: [], checks: [], hosts: 0, errors: {} };
    }
    if (!net.checks.length || net.checks.every((c) => c.status === 'error')) {
      setBusy(false);
      setUrlFailed(true);
      return;
    }
    let scan = { findings: [], stats: { lines: 0 } };
    if (net.files.length) scan = await Engine.scanAll(net.files, { entropy: entropyOn });
    const findings = [...net.findings, ...scan.findings].sort(cmpFindings);
    const counts = { critical: 0, high: 0, medium: 0, low: 0 };
    for (const f of findings) counts[f.sev]++;
    setResult({
      findings, files: net.files,
      stats: { files: net.files.length, lines: scan.stats.lines, total: findings.length, counts, score: Engine.score(counts), ms: Date.now() - t0 },
      net: { target, checks: net.checks, errors: net.errors, hosts: net.hosts, fileCount: net.files.length }
    });
    setBusy(false);
    setTab('findings');
    setToast(t('scan.done', { ms: Date.now() - t0 }));
    window.scrollTo({ top: 0 });
  };

  const exportReport = async (kind) => {
    if (!result) return;
    const { text, ext } = Report.build(kind, { lang, t, result, files: result.files });
    const name = 'sentinel-report-' + new Date().toISOString().slice(0, 10) + '.' + ext;
    const res = await saveFile(name, text);
    if (res === 'saved') setToast(t('export.saved'));
    else if (res === 'failed') { setReportModal({ name, text }); setToast(t('export.fallback')); }
  };

  const accept = () => { LS.set('sentinel.legal', '1'); setAccepted(true); setLegalOpen(false); };

  const tabs = [
    { id: 'scan', icon: 'scan', label: t('nav.scan') },
    { id: 'findings', icon: 'list', label: t('nav.findings'), badge: result ? result.stats.total : null },
    { id: 'rules', icon: 'book', label: t('nav.rules') }
  ];

  return html`
    <div className="min-h-full">
      <div className="legal-strip gutter" role="note">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-3 gap-y-1 py-1.5 text-[13px]">
            <${Icon} n="alert" size=${15} />
            <span className="min-w-0 flex-1 basis-64">${t('banner.text')}</span>
            <button type="button" className="font-medium underline underline-offset-2" onClick=${() => setLegalOpen(true)}>${t('banner.more')}</button>
          </div>
        </div>
      <header className="app-header sticky z-20 border-b bd-line" style=${{ top: 'env(safe-area-inset-top, 0px)' }}>
        <div className="gutter mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 gap-y-2 py-2.5">
          <div className="flex items-center gap-2.5">
            <span className="logo grid h-9 w-9 place-items-center rounded-lg" style=${{ background: 'var(--fg)', color: 'var(--bg)' }}><${Icon} n="shield" size=${22} /></span>
            <div className="leading-tight">
              <div className="text-[17px] font-semibold tracking-tight">Sentinel SAST</div>
              <div className="hidden text-xs t-mut md:block">${t('brand.tag')}</div>
            </div>
          </div>
          <nav className="order-3 flex w-full gap-1 overflow-x-auto md:order-none md:w-auto md:flex-1 md:justify-center" aria-label="Main">
            ${tabs.map((x) => html`
              <button key=${x.id} type="button" onClick=${() => setTab(x.id)} aria-current=${tab === x.id ? 'page' : null}
                className=${'tab inline-flex items-center gap-2 whitespace-nowrap px-3 py-2 text-sm font-medium ' + (tab === x.id ? 'tab-on' : '')}>
                <${Icon} n=${x.icon} size=${16} />${x.label}
                ${x.badge != null && html`<span className="rounded-full border bd-line px-1.5 text-[11px] tabular-nums">${x.badge}</span>`}
              </button>`)}
          </nav>
          <div className="ms-auto flex items-center gap-2">
            <label className="relative inline-flex items-center">
              <span className="sr-only">${t('lang.label')}</span>
              <${Icon} n="languages" size=${16} className="pointer-events-none absolute start-2.5 t-mut" />
              <select id="lang-select" value=${lang} onChange=${(e) => setLang(e.target.value)} className="field py-1.5 pe-2 ps-8 text-sm">
                ${LANGS.map((l) => html`<option key=${l.code} value=${l.code}>${l.name}</option>`)}
              </select>
            </label>
            <button type="button" className="btn-ghost p-2" onClick=${() => setTheme(theme === 'dark' ? 'light' : 'dark')} title=${theme === 'dark' ? t('theme.light') : t('theme.dark')} aria-label=${theme === 'dark' ? t('theme.light') : t('theme.dark')}>
              <${Icon} n=${theme === 'dark' ? 'sun' : 'moon'} />
            </button>
          </div>
        </div>
      </header>

      <main key=${tab + ':' + mode} className="gutter view mx-auto min-w-0 max-w-6xl py-6">
        ${tab === 'scan' && html`
          <div className="mb-5">
            <div className="seg" role="group" aria-label="Mode">
              <button type="button" aria-pressed=${mode === 'local'} onClick=${() => setMode('local')}><${Icon} n="code" size=${16} />${t('mode.local')}</button>
              <button type="button" aria-pressed=${mode === 'url'} onClick=${() => setMode('url')}><${Icon} n="globe" size=${16} />${t('mode.url')}</button>
            </div>
          </div>`}

        ${tab === 'scan' && mode === 'local' && html`
          <div className="split">
            <div className="stack min-w-0 content-start">
              <div onDragOver=${(e) => { e.preventDefault(); setDrag(true); }} onDragLeave=${() => setDrag(false)} onDrop=${onDrop}
                className=${'dropzone relative grid place-items-center gap-3 overflow-hidden rounded-xl border-2 border-dashed p-10 text-center ' + (drag ? 'dropzone-on' : '')}>
                <span className="scanline" aria-hidden="true"></span>
                <span className="grid h-12 w-12 place-items-center rounded-full border bd-line"><${Icon} n="upload" size=${24} /></span>
                <div>
                  <div className="text-lg font-semibold">${t('drop.title')}</div>
                  <div dir="auto" className="mt-1 text-sm t-mut">${t('drop.sub')}</div>
                </div>
                <div className="flex flex-wrap justify-center gap-2">
                  <button type="button" className="btn-primary" onClick=${() => fileInput.current && fileInput.current.click()}><${Icon} n="file" size=${16} />${t('btn.files')}</button>
                  <button type="button" className="btn" onClick=${() => dirInput.current && dirInput.current.click()}><${Icon} n="folder" size=${16} />${t('btn.folder')}</button>
                </div>
                <input ref=${fileInput} id="file-input" type="file" multiple hidden onChange=${onPick} />
                <input ref=${dirInput} id="dir-input" type="file" multiple hidden onChange=${onPick} />
              </div>

              <div className="card grid gap-3 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-semibold">${t('paste.title')}</h2>
                  <label className="flex items-center gap-2 text-sm t-mut">${t('paste.lang')}
                    <select id="paste-lang" value=${pasteExt} onChange=${(e) => setPasteExt(e.target.value)} className="field py-1 text-sm" dir="ltr">
                      ${PASTE_EXTS.map((x) => html`<option key=${x} value=${x}>.${x}</option>`)}
                    </select>
                  </label>
                </div>
                <textarea id="paste-area" dir="ltr" value=${paste} onInput=${(e) => setPaste(e.target.value)} placeholder=${t('paste.placeholder')} spellCheck="false"
                  className="field code h-44 w-full resize-y text-[12.5px] leading-6"></textarea>
              </div>
            </div>

            <div className="card flex min-w-0 flex-col gap-3 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-semibold">${t('queue.title')} <span className="text-sm font-normal t-mut tabular-nums">(${files.length})</span></h2>
                <div className="flex gap-1">
                  <button type="button" className="btn-ghost inline-flex items-center gap-1.5 px-2 py-1 text-sm" onClick=${loadSample}><${Icon} n="package" size=${15} />${t('btn.sample')}</button>
                  <button type="button" className="btn-ghost inline-flex items-center gap-1.5 px-2 py-1 text-sm" onClick=${clearAll} disabled=${!files.length}><${Icon} n="trash" size=${15} />${t('btn.clear')}</button>
                </div>
              </div>
              <ul className="max-h-[22rem] min-h-[7rem] overflow-y-auto rounded-md border bd-line bg-base">
                ${files.length === 0 && html`<li className="p-4 text-center text-sm t-mut">${t('queue.empty')}</li>`}
                ${files.slice(0, 300).map((f) => html`
                  <li key=${f.id} className="flex items-center gap-2 border-b bd-line px-3 py-1.5 text-sm last:border-b-0">
                    <${Icon} n="file" size=${15} className="t-mut" />
                    <span dir="auto" className="code min-w-0 flex-1 truncate text-start text-[12.5px]">${f.name}</span>
                    ${f.sample && html`<span className="rounded-full border bd-line px-2 text-[11px] t-mut">${t('queue.sample')}</span>`}
                    <button type="button" className="btn-ghost p-1" onClick=${() => removeFile(f.id)} aria-label=${t('queue.remove')}><${Icon} n="x" size=${14} /></button>
                  </li>`)}
                ${files.length > 300 && html`<li className="p-2 text-center text-xs t-mut">+ ${files.length - 300}</li>`}
              </ul>
              ${skipped > 0 && html`<p className="text-xs t-mut">${t('queue.skipped', { n: skipped })}</p>`}
              <label className="flex items-center gap-2 text-sm">
                <input id="opt-entropy" type="checkbox" checked=${entropyOn} onChange=${(e) => setEntropyOn(e.target.checked)} className="h-4 w-4" style=${{ accentColor: 'var(--fg)' }} />
                ${t('opt.entropy')}
              </label>
              <button type="button" className="btn-primary w-full justify-center py-2.5 text-base" disabled=${!canRun} onClick=${run}>
                <${Icon} n="play" size=${18} />${progress ? t('scan.running', progress) : t('btn.scan')}
              </button>
              ${progress && html`<div className="h-1.5 overflow-hidden rounded-full bg-surf2"><div className="h-full rounded-full" style=${{ width: Math.round((progress.done / Math.max(1, progress.total)) * 100) + '%', background: 'var(--fg)', transition: 'width .2s' }}></div></div>`}
            </div>
          </div>`}

        ${tab === 'scan' && mode === 'url' && html`
          <div className="split">
            <form className="card grid min-w-0 content-start gap-4 p-5" onSubmit=${(e) => { e.preventDefault(); if (canRunUrl) runUrl(); }}>
              <div>
                <h2 className="text-lg font-semibold">${t('url.title')}</h2>
                <p className="mt-1 text-sm t-mut">${t('url.sub')}</p>
              </div>
              <div className="grid gap-1.5">
                <label htmlFor="url-input" className="text-sm font-medium">${t('url.label')}</label>
                <input id="url-input" type="text" dir="ltr" inputMode="url" autoComplete="off" spellCheck="false" value=${urlInput} onInput=${(e) => { setUrlInput(e.target.value); setUrlErr(''); }} placeholder=${t('url.placeholder')} className="field code w-full text-start" />
                ${urlErr && html`<p role="alert" className="text-sm font-medium">${urlErr}</p>`}
              </div>
              <label className="flex items-center gap-2 text-sm">
                <input id="url-scripts" type="checkbox" checked=${urlScripts} onChange=${(e) => setUrlScripts(e.target.checked)} className="h-4 w-4" style=${{ accentColor: 'var(--fg)' }} />
                ${t('url.scripts')}
              </label>
              <label className="flex items-center gap-2 rounded-md border-2 p-3 text-sm font-medium" style=${{ borderColor: 'var(--fg)' }}>
                <input id="url-confirm" type="checkbox" checked=${urlConfirm} onChange=${(e) => setUrlConfirm(e.target.checked)} className="h-4 w-4" style=${{ accentColor: 'var(--fg)' }} />
                ${t('url.confirm')}
              </label>
              <p className="flex items-start gap-2 text-xs t-mut"><${Icon} n="lock" size=${14} className="mt-0.5" />${t('url.privacy')}</p>
              <button type="submit" className="btn-primary w-full justify-center py-2.5 text-base" disabled=${!canRunUrl}>
                <${Icon} n="globe" size=${18} />${busy ? t('step.running') + '…' : t('url.start')}
              </button>
            </form>
            <div className="card grid min-w-0 content-start gap-3 p-5">
              <h2 className="font-semibold">${t('net.title')}</h2>
              <ul className="grid gap-2">
                ${['dns', 'ct', 'src'].map((id) => html`<${StepRow} key=${id} id=${id} state=${steps ? steps[id] : null} t=${t} />`)}
              </ul>
              ${urlFailed && html`<p role="alert" className="rounded-md border-2 p-3 text-sm font-medium" style=${{ borderColor: 'var(--fg)' }}>${t('url.tip')}</p>`}
            </div>
          </div>`}

        ${tab === 'findings' && (result
          ? html`<${Findings} t=${t} lang=${lang} result=${result} filesByName=${filesByName} exportReport=${exportReport} />`
          : html`<div className="card mx-auto grid max-w-md place-items-center gap-3 p-8 text-center">
              <${Icon} n="shield" size=${32} />
              <p className="t-mut">${t('dash.empty')}</p>
              <button type="button" className="btn-primary" onClick=${() => setTab('scan')}>${t('dash.goscan')}</button>
            </div>`)}

        ${tab === 'rules' && html`<${Rules} t=${t} lang=${lang} />`}
      </main>

      <footer className="gutter border-t bd-line">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-2 py-4 text-xs t-mut">
          <span className="inline-flex items-center gap-1.5"><${Icon} n="lock" size=${13} />${t('badge.local')}</span>
          <span className="min-w-0 flex-1 basis-64">${t('footer.text')}</span>
          <button type="button" className="underline underline-offset-2" onClick=${() => setLegalOpen(true)}>${t('legal.footer')}</button>
        </div>
      </footer>

      ${toast && html`<div role="status" className="toast">${toast}</div>`}
      ${reportModal && html`<${ReportModal} t=${t} data=${reportModal} onClose=${() => setReportModal(null)} />`}
      ${legalOpen && html`<${LegalModal} t=${t} accepted=${accepted} onAccept=${accept} onClose=${() => setLegalOpen(false)} />`}
    </div>`;
}

ReactDOM.createRoot(document.getElementById('root')).render(html`<${App} />`);
