/* ===== Mode B: passive URL & domain audit (keyless public endpoints only) ===== */
const Net = (() => {
  'use strict';
  const DOH = 'https://cloudflare-dns.com/dns-query';
  const CRT = 'https://crt.sh/';
  const PROXY = 'https://api.allorigins.win/get?url=';
  const TWO_LEVEL = new Set(['co', 'com', 'org', 'net', 'gov', 'edu', 'ac', 'or', 'ne', 'go']);
  const TYPENUM = { TXT: 16, CAA: 257 };
  const MAX_SRC_BYTES = 1500000;

  const RULES = [
    { id: 'dns-spf-missing', cat: 'dns', sev: 'high', cwe: [290] },
    { id: 'dns-spf-weak', cat: 'dns', sev: 'medium', cwe: [290] },
    { id: 'dns-dmarc-missing', cat: 'dns', sev: 'high', cwe: [290] },
    { id: 'dns-dmarc-monitor', cat: 'dns', sev: 'medium', cwe: [290] },
    { id: 'dns-caa-missing', cat: 'dns', sev: 'low', cwe: [295] },
    { id: 'ct-exposed-subdomain', cat: 'ct', sev: 'low', cwe: [200] },
    { id: 'ct-cert-expiry', cat: 'ct', sev: 'high', cwe: [298] }
  ];

  function apexOf(host) {
    const p = host.split('.');
    if (p.length <= 2) return host;
    const tld = p[p.length - 1], sld = p[p.length - 2];
    if (tld.length === 2 && TWO_LEVEL.has(sld)) return p.slice(-3).join('.');
    return p.slice(-2).join('.');
  }

  function parseTarget(input) {
    let s = String(input || '').trim();
    if (!s || /\s/.test(s)) return null;
    if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(s)) s = 'https://' + s;
    let u;
    try { u = new URL(s); } catch (e) { return null; }
    if (u.protocol !== 'https:' && u.protocol !== 'http:') return null;
    const host = u.hostname.toLowerCase().replace(/\.$/, '');
    if (!/^(?=.{4,253}$)(?:[a-z0-9-]{1,63}\.)+[a-z0-9-]{2,63}$/.test(host)) return null;
    if (/^\d+\.\d+\.\d+\.\d+$/.test(host)) return null;
    return { url: u.href, host, apex: apexOf(host) };
  }

  const fail = (code, extra) => Object.assign(new Error(code), { code }, extra);

  async function getText(url, init, ms) {
    const ac = new AbortController();
    const id = setTimeout(() => ac.abort(), ms || 15000);
    try {
      const res = await fetch(url, Object.assign({ credentials: 'omit', referrerPolicy: 'no-referrer', signal: ac.signal }, init || {}));
      if (!res.ok) throw fail('http', { status: res.status });
      return await res.text();
    } catch (e) {
      if (e.code) throw e;
      if (e && e.name === 'AbortError') throw fail('timeout');
      throw fail('network');
    } finally { clearTimeout(id); }
  }
  async function getJSON(url, init, ms) {
    const text = await getText(url, init, ms);
    try { return JSON.parse(text); } catch (e) { throw fail('parse'); }
  }

  /* ---------- DNS over HTTPS ---------- */
  const unquote = (d) => {
    const m = String(d).match(/"((?:[^"\\]|\\.)*)"/g);
    return m ? m.map((x) => x.slice(1, -1).replace(/\\(.)/g, '$1')).join('') : String(d);
  };
  function decodeCAA(d) {
    const m = /^\\#\s+(\d+)\s+([0-9a-f\s]+)$/i.exec(String(d).trim());
    if (!m) return String(d);
    const hex = m[2].replace(/\s+/g, '');
    const b = [];
    for (let i = 0; i + 1 < hex.length; i += 2) b.push(parseInt(hex.slice(i, i + 2), 16));
    const tl = b[1] || 0;
    return b[0] + ' ' + String.fromCharCode.apply(null, b.slice(2, 2 + tl)) + ' "' + String.fromCharCode.apply(null, b.slice(2 + tl)) + '"';
  }
  async function doh(name, type) {
    const r = await getJSON(DOH + '?name=' + encodeURIComponent(name) + '&type=' + type, { headers: { Accept: 'application/dns-json' } });
    const answers = (r.Answer || []).filter((a) => a.type === TYPENUM[type]).map((a) => (type === 'CAA' ? decodeCAA(a.data) : unquote(a.data)));
    return { status: r.Status, answers };
  }

  function analyzeDNS(apex, txt, dmarcTxt, caa) {
    const out = [];
    const mk = (ruleId, sev, loc, evidence) => {
      const r = RULES.find((x) => x.id === ruleId);
      out.push({ id: 'net:' + ruleId + ':' + loc, kind: 'net', ruleId, cat: r.cat, sev, cwe: r.cwe, file: loc, line: 0, col: 0, snippet: evidence });
    };
    const checks = {};
    const spfs = txt.filter((r) => /^v=spf1(\s|$)/i.test(r.trim()));
    if (!spfs.length) { mk('dns-spf-missing', 'high', apex + ' (TXT)', '(no v=spf1 record)'); checks.spf = 'fail'; }
    else {
      const rec = spfs[0].trim();
      const m = /(?:^|\s)([+\-~?]?)all(?:\s|$)/i.exec(rec);
      const q = m ? (m[1] || '+') : null;
      if (q === '-') checks.spf = 'pass';
      else { mk('dns-spf-weak', q === '+' ? 'high' : q === '~' ? 'low' : 'medium', apex + ' (TXT)', rec); checks.spf = 'warn'; }
    }
    const dm = dmarcTxt.find((r) => /^v=DMARC1\b/i.test(r.trim()));
    if (!dm) { mk('dns-dmarc-missing', 'high', '_dmarc.' + apex + ' (TXT)', '(no v=DMARC1 record)'); checks.dmarc = 'fail'; }
    else {
      const p = /(?:^|;)\s*p\s*=\s*(\w+)/i.exec(dm);
      if (p && p[1].toLowerCase() === 'none') { mk('dns-dmarc-monitor', 'medium', '_dmarc.' + apex + ' (TXT)', dm.trim()); checks.dmarc = 'warn'; }
      else checks.dmarc = 'pass';
    }
    if (caa === null) checks.caa = 'error';
    else if (!caa.length) { mk('dns-caa-missing', 'low', apex + ' (CAA)', '(no CAA record)'); checks.caa = 'warn'; }
    else checks.caa = 'pass';
    return { findings: out, checks };
  }

  /* ---------- certificate transparency ---------- */
  const SENSITIVE = /(^|[.-])(dev|test|testing|staging|stage|stg|uat|qa|admin|administrator|internal|intranet|vpn|jenkins|gitlab|git|jira|grafana|kibana|phpmyadmin|pma|backup|old|beta|sandbox|demo|debug|monitor|prometheus|sentry|vault|db|sql|mysql|redis|ftp|sftp|preprod|pre-prod|console|panel|cpanel|webmail)(\d*)([.-]|$)/;
  const HIGHER = /(^|[.-])(admin|administrator|jenkins|gitlab|git|phpmyadmin|pma|vault|grafana|kibana|db|sql|mysql|redis|backup|cpanel|console|panel)(\d*)([.-]|$)/;

  function analyzeCT(target, entries, now) {
    const findings = [];
    const names = new Map(); // host -> latest not_after
    for (const e of entries) {
      const na = Date.parse(String(e.not_after || '').replace(' ', 'T') + (/Z$|[+-]\d\d:?\d\d$/.test(String(e.not_after || '')) ? '' : 'Z'));
      for (const raw of String(e.name_value || '').split(/\n/)) {
        const n = raw.trim().toLowerCase();
        if (!n || n.includes(' ')) continue;
        const prev = names.get(n);
        if (prev === undefined || (isFinite(na) && na > prev)) names.set(n, isFinite(na) ? na : (prev || 0));
      }
    }
    const hosts = [...names.keys()].filter((n) => !n.startsWith('*.') && (n === target.apex || n.endsWith('.' + target.apex)));
    const bad = [];
    for (const h of hosts) {
      const label = h.slice(0, Math.max(0, h.length - target.apex.length - 1));
      if (label && SENSITIVE.test(label)) bad.push({ h, high: HIGHER.test(label) });
    }
    bad.sort((a, b) => (b.high ? 1 : 0) - (a.high ? 1 : 0) || (a.h < b.h ? -1 : 1));
    for (const b of bad.slice(0, 15)) {
      findings.push({ id: 'net:ct-exposed-subdomain:' + b.h, kind: 'net', ruleId: 'ct-exposed-subdomain', cat: 'ct', sev: b.high ? 'medium' : 'low', cwe: [200], file: b.h, line: 0, col: 0, snippet: b.h });
    }
    // newest certificate that covers the target host
    const parent = target.host.split('.').slice(1).join('.');
    let latest = 0;
    for (const [n, na] of names) {
      if (n === target.host || n === '*.' + parent || n === target.apex || n === '*.' + target.apex) latest = Math.max(latest, na || 0);
    }
    let certStatus = 'pass';
    if (latest) {
      const days = (latest - now) / 86400000;
      if (days < 14) {
        const when = new Date(latest).toISOString().slice(0, 10);
        findings.push({ id: 'net:ct-cert-expiry:' + target.host, kind: 'net', ruleId: 'ct-cert-expiry', cat: 'ct', sev: days < 0 ? 'high' : 'medium', cwe: [298], file: target.host, line: 0, col: 0, snippet: 'not_after = ' + when });
        certStatus = 'warn';
      }
    }
    if (bad.length) certStatus = certStatus === 'pass' ? 'warn' : certStatus;
    return { findings, hosts: hosts.length, status: certStatus };
  }

  /* ---------- public page source via CORS proxy ---------- */
  const reformat = (s) => (s.split('\n').some((l) => l.length > 1500) ? s.replace(/;(?=\S)/g, ';\n').replace(/\}(?=[,)\]])/g, '}\n') : s);
  function fileName(u, fallbackExt) {
    let p = u.pathname.replace(/\/+$/, '') || '/index';
    if (!/\.[a-z0-9]{1,5}$/i.test(p)) p += fallbackExt;
    return u.host + p;
  }
  async function proxied(url) {
    const r = await getJSON(PROXY + encodeURIComponent(url), {}, 20000);
    const code = r && r.status && r.status.http_code;
    if (typeof r.contents !== 'string' || !r.contents.length) throw fail('empty');
    if (code && code >= 400) throw fail('http', { status: code });
    return r.contents.slice(0, MAX_SRC_BYTES);
  }

  /* ---------- orchestrator ---------- */
  async function audit(target, opts, onStep) {
    const step = onStep || (() => {});
    const res = { findings: [], files: [], checks: [], hosts: 0, errors: {} };
    const addCheck = (id, status, detail) => res.checks.push({ id, status, detail });

    // 1. DNS
    step('dns', 'running');
    try {
      const [spf, dmarc] = await Promise.all([doh(target.apex, 'TXT'), doh('_dmarc.' + target.apex, 'TXT')]);
      let caa = null;
      try { caa = (await doh(target.apex, 'CAA')).answers; } catch (e) { caa = null; }
      const a = analyzeDNS(target.apex, spf.answers, dmarc.answers, caa);
      res.findings.push(...a.findings);
      addCheck('spf', a.checks.spf); addCheck('dmarc', a.checks.dmarc); addCheck('caa', a.checks.caa);
      step('dns', 'ok');
    } catch (e) {
      res.errors.dns = e.code || 'network';
      addCheck('spf', 'error'); addCheck('dmarc', 'error'); addCheck('caa', 'error');
      step('dns', 'failed', res.errors.dns);
    }

    // 2. certificate transparency
    step('ct', 'running');
    try {
      const data = await getJSON(CRT + '?q=' + encodeURIComponent('%.' + target.apex) + '&output=json', {}, 30000);
      if (!Array.isArray(data)) throw fail('parse');
      const a = analyzeCT(target, data.slice(0, 20000), Date.now());
      res.findings.push(...a.findings);
      res.hosts = a.hosts;
      addCheck('ct', a.status, a.hosts);
      step('ct', 'ok');
    } catch (e) {
      res.errors.ct = e.code || 'network';
      addCheck('ct', 'error');
      step('ct', 'failed', res.errors.ct);
    }

    // 3. public frontend source
    step('src', 'running');
    try {
      const page = await proxied(target.url);
      const pu = new URL(target.url);
      const pageName = fileName(pu, '.html');
      res.files.push({ id: 'src:' + target.url, name: /\.html?$/i.test(pageName) ? pageName : pageName + '.html', content: reformat(page), size: page.length });
      if (opts && opts.scripts) {
        const found = [];
        const re = /<script\b[^>]*\bsrc\s*=\s*["']([^"']+)["']/gi;
        let m;
        while ((m = re.exec(page)) && found.length < 5) {
          try {
            const su = new URL(m[1], target.url);
            if ((su.protocol === 'https:' || su.protocol === 'http:') && (su.hostname === target.apex || su.hostname.endsWith('.' + target.apex)) && !found.some((x) => x.href === su.href)) found.push(su);
          } catch (e) { /* ignore malformed src */ }
        }
        for (const su of found) {
          try {
            const js = await proxied(su.href);
            res.files.push({ id: 'src:' + su.href, name: fileName(su, '.js'), content: reformat(js), size: js.length });
          } catch (e) { /* skip scripts that cannot be fetched */ }
        }
      }
      addCheck('src', 'pass', res.files.length);
      step('src', 'ok');
    } catch (e) {
      res.errors.src = e.code || 'network';
      addCheck('src', 'error');
      step('src', 'failed', res.errors.src);
    }
    return res;
  }

  return { RULES, parseTarget, apexOf, analyzeDNS, analyzeCT, audit, decodeCAA, unquote };
})();
if (typeof module !== 'undefined') module.exports = Net;
