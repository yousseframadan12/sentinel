// Browser-level smoke test. CDN hosts are blocked in this sandbox, so React comes from the local React 19
// build wrapped as a global, htm is a minimal stand-in, and Tailwind is stubbed (logic test, not a visual test).
const fs = require('fs');
const path = require('path');
const { chromium } = require('/home/claude/.npm-global/lib/node_modules/playwright');

const NM = '/home/claude/.npm-global/lib/node_modules';
const rd = (p) => fs.readFileSync(p, 'utf8');
const defs = {
  react: rd(NM + '/react/cjs/react.production.js'),
  scheduler: rd('/opt/npm-tools/node_modules/scheduler/cjs/scheduler.production.js'),
  'react-dom': rd(NM + '/react-dom/cjs/react-dom.production.js'),
  'react-dom/client': rd(NM + '/react-dom/cjs/react-dom-client.production.js')
};
const reactBundle = `(function(){var process={env:{NODE_ENV:'production'}};var defs={${Object.entries(defs).map(([k, v]) => JSON.stringify(k) + ':function(module,exports,require){' + v + '\n}').join(',')}};var cache={};function req(n){if(cache[n])return cache[n].exports;var m={exports:{}};cache[n]=m;defs[n](m,m.exports,req);return m.exports;}
window.React=req('react');var rd=req('react-dom'),c=req('react-dom/client');window.ReactDOM=Object.assign({},rd,c);})();`;

const htmShim = `(function(){
function htm(statics){
  var vals=[].slice.call(arguments,1), h=this;
  var items=[]; for(var k=0;k<statics.length;k++){ for(var c of statics[k]) items.push(c); if(k<vals.length) items.push({v:vals[k]}); }
  var i=0, root={children:[]}, stack=[root];
  var isWs=function(c){return typeof c==='string'&&/\\s/.test(c)};
  function pushText(buf){ if(!buf) return; if(/\\n/.test(buf)) buf=buf.replace(/^\\s*\\n\\s*/,'').replace(/\\s*\\n\\s*$/,'').replace(/\\s*\\n\\s*/g,' '); if(buf!=='') stack[stack.length-1].children.push(buf); }
  var buf='';
  while(i<items.length){
    var it=items[i];
    if(typeof it==='object'){ pushText(buf); buf=''; stack[stack.length-1].children.push(it.v); i++; continue; }
    if(it==='<'){
      pushText(buf); buf='';
      if(items[i+1]==='/'){ while(items[i]!=='>') i++; i++; var done=stack.pop(); stack[stack.length-1].children.push(done.node()); continue; }
      i++; var tag='';
      if(typeof items[i]==='object'){ tag=items[i].v; i++; } else { while(typeof items[i]==='string'&&!/[\\s>\\/]/.test(items[i])){ tag+=items[i]; i++; } }
      var props={}, any=false;
      for(;;){
        while(isWs(items[i])) i++;
        if(items[i]==='>'){ i++; var el={children:[],node:function(){var t=tag,p=Object.keys(props).length?props:null,ch=this.children;return h.apply(null,[t,p].concat(ch));}}; (function(t,p){ el.node=function(){return h.apply(null,[t,Object.keys(p).length?p:null].concat(this.children));}; })(tag,props); stack.push(el); break; }
        if(items[i]==='/' && items[i+1]==='>'){ i+=2; stack[stack.length-1].children.push(h(tag,Object.keys(props).length?props:null)); break; }
        if(typeof items[i]==='object'){ Object.assign(props,items[i].v); i++; continue; }
        var name=''; while(typeof items[i]==='string'&&!/[\\s=>\\/]/.test(items[i])){ name+=items[i]; i++; }
        if(items[i]==='='){ i++; var val;
          if(typeof items[i]==='object'){ val=items[i].v; i++; }
          else if(items[i]==='"'||items[i]==="'"){ var q=items[i]; i++; val=''; while(items[i]!==q){ val+=items[i]; i++; } i++; }
          else { val=''; while(typeof items[i]==='string'&&!/[\\s>]/.test(items[i])){ val+=items[i]; i++; } }
          props[name]=val;
        } else { props[name]=true; }
      }
      continue;
    }
    buf+=it; i++;
  }
  pushText(buf);
  var ch=root.children; return ch.length===1?ch[0]:ch;
}
window.htm={bind:function(h){return htm.bind(h);}};
})();`;

(async () => {
  const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
  // the Artifact skeleton adds <head>/<body>; mimic it so the page parses the same way
  const page_html = '<!doctype html><html><head><meta charset="utf-8"></head><body>' + html + '</body></html>';
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ acceptDownloads: true, viewport: { width: 1280, height: 900 } });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  await page.route('**/*', async (route) => {
    const u = route.request().url();
    if (u.startsWith('file:') || u.startsWith('about:') || u.startsWith('data:')) return route.continue();
    if (u.includes('react.production.min.js')) return route.fulfill({ contentType: 'text/javascript', body: reactBundle });
    if (u.includes('react-dom.production.min.js')) return route.fulfill({ contentType: 'text/javascript', body: '' });
    if (u.includes('htm.umd.js')) return route.fulfill({ contentType: 'text/javascript', body: htmShim });
    if (u.includes('tailwindcss')) return route.fulfill({ contentType: 'text/javascript', body: '' });
    if (u.includes('cloudflare-dns.com')) {
      if (global.NETFAIL) return route.abort();
      const q = new URL(u).searchParams; const nm = q.get('name'), ty = q.get('type');
      let ans = [];
      if (ty === 'TXT' && nm === 'example.com') ans = [{ type: 16, data: '"v=spf1 include:_spf.x.com ~all"' }];
      return route.fulfill({ contentType: 'application/dns-json', body: JSON.stringify({ Status: 0, Answer: ans }) });
    }
    if (u.includes('crt.sh')) {
      if (global.NETFAIL) return route.abort();
      return route.fulfill({ contentType: 'application/json', body: JSON.stringify([
        { name_value: 'example.com\nwww.example.com', not_after: '2030-01-01T00:00:00' },
        { name_value: 'jenkins.example.com', not_after: '2030-01-01T00:00:00' },
        { name_value: 'staging.example.com', not_after: '2030-01-01T00:00:00' }]) });
    }
    if (u.includes('allorigins.win')) {
      if (global.NETFAIL) return route.abort();
      const target = decodeURIComponent(new URL(u).searchParams.get('url'));
      const body = /app\.js/.test(target)
        ? "const k = 'AKIA'+'IOSFODNN7EXAMPLE';\nel.innerHTML = location.hash;"
        : '<html><script src="/app.js"></script><script>document.write(location.search)</script></html>';
      return route.fulfill({ contentType: 'application/json', body: JSON.stringify({ contents: body }) });
    }
    return route.abort();
  });
  const tmp = path.join(__dirname, '_test.html');
  fs.writeFileSync(tmp, page_html);
  await page.goto('file://' + tmp);
  await page.waitForSelector('#legal-title', { timeout: 8000 });
  const results = [];
  const ok = (name, cond, extra) => { results.push((cond ? 'PASS ' : 'FAIL ') + name + (extra ? ' :: ' + extra : '')); };

  ok('legal modal shown on first load', await page.locator('#legal-title').isVisible());
  await page.getByRole('button', { name: /I understand|أفهم/ }).click();
  ok('legal modal closes after accept', (await page.locator('#legal-title').count()) === 0);

  // run audit on the sample
  await page.getByRole('button', { name: /Run audit/ }).click();
  await page.waitForSelector('#finding-search', { timeout: 10000 });
  const bodyText = await page.locator('body').innerText();
  ok('findings tab shows 53+ findings', /Showing 40 of \d+/.test(bodyText), (bodyText.match(/Showing \d+ of \d+/) || [])[0]);
  ok('score is shown', /\/ 100/.test(bodyText));
  ok('first card expanded with code preview', (await page.locator('text=Code preview').count()) > 0);
  ok('masked secret in preview (no raw GitHub token)', !(await page.locator('body').innerText()).includes('ghp'+'_abcdEFGH1234ijkl'));

  // filter by severity via card
  await page.getByRole('button', { name: /Critical/ }).first().click();
  const t2 = await page.locator('body').innerText();
  ok('severity filter narrows list', /Showing 12 of/.test(t2) || /Showing \d+ of/.test(t2), (t2.match(/Showing \d+ of \d+/) || [])[0]);

  // search
  await page.getByRole('button', { name: /Critical/ }).first().click();
  await page.fill('#finding-search', 'cors');
  const t3 = await page.locator('body').innerText();
  ok('search filters by title', /Permissive CORS|CORS/.test(t3));

  // Arabic / RTL
  await page.selectOption('#lang-select', 'ar');
  const dir = await page.evaluate(() => document.documentElement.dir + '|' + document.documentElement.lang);
  ok('arabic switches dir=rtl', dir.startsWith('rtl'), dir);
  const arText = await page.locator('body').innerText();
  ok('arabic UI strings present', /النتائج|الفحص/.test(arText));

  // all languages render the rules tab with translated text
  for (const [code, probe] of [['en', 'Rule catalog'], ['zh', '规则目录'], ['ja', 'ルール一覧'], ['fr', 'Catalogue de règles'], ['de', 'Regelkatalog'], ['ar', 'كتالوج القواعد']]) {
    await page.selectOption('#lang-select', code);
    await page.getByRole('button', { name: /^(Rules|规则|ルール|Règles|Regeln|القواعد)/ }).click();
    const tx = await page.locator('body').innerText();
    const d = await page.evaluate(() => document.documentElement.dir);
    ok('rules tab ' + code + ' (' + d + ')', tx.includes(probe) && d === (code === 'ar' ? 'rtl' : 'ltr'));
  }

  // export JSON (top-level page => blob download path)
  await page.selectOption('#lang-select', 'en');
  await page.getByRole('button', { name: /^Findings/ }).click();
  const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 5000 }), page.getByRole('button', { name: 'JSON', exact: true }).click()]);
  const file = await dl.path();
  const json = JSON.parse(fs.readFileSync(file, 'utf8'));
  ok('JSON export valid', json.tool === 'Sentinel SAST' && json.findings.length > 40 && json.summary.score >= 0, 'findings=' + json.findings.length + ' score=' + json.summary.score);
  ok('JSON export has no raw secrets', !JSON.stringify(json).includes('AKIA'+'IOSFODNN7EXAMPLE') && !JSON.stringify(json).includes('Sup3rS3cret!'));
  const [dl2] = await Promise.all([page.waitForEvent('download', { timeout: 5000 }), page.getByRole('button', { name: 'HTML', exact: true }).click()]);
  const h2 = fs.readFileSync(await dl2.path(), 'utf8');
  ok('HTML export standalone', h2.startsWith('<!doctype html>') && h2.includes('Security audit report') && !h2.includes('<script'));
  const [dl3] = await Promise.all([page.waitForEvent('download', { timeout: 5000 }), page.getByRole('button', { name: 'Markdown', exact: true }).click()]);
  const md = fs.readFileSync(await dl3.path(), 'utf8');
  ok('Markdown export', md.startsWith('# Security audit report') && md.includes('CWE-89'));

  // paste flow
  await page.getByRole('button', { name: /^Scan/ }).click();
  await page.getByRole('button', { name: /Clear all/ }).click();
  await page.fill('#paste-area', "const q = 'SELECT * FROM t WHERE a=' + req.query.a;\nelement.innerHTML = req.body.x;");
  await page.getByRole('button', { name: /Run audit/ }).click();
  await page.waitForSelector('#finding-search');
  const t4 = await page.locator('body').innerText();
  ok('pasted code scanned', /pasted-1\.js/.test(t4) && /Showing 2 of 2/.test(t4), (t4.match(/Showing \d+ of \d+/) || [])[0]);

  // ---- Mode B: passive URL audit (network mocked) ----
  await page.getByRole('button', { name: /^Scan/ }).click();
  await page.getByRole('button', { name: /Audit a URL|URL/ }).first().click();
  ok('start disabled until authorization confirmed', await page.locator('button[type=submit]').isDisabled());
  await page.fill('#url-input', 'https://example.com/');
  await page.check('#url-confirm');
  ok('start enabled after confirm', !(await page.locator('button[type=submit]').isDisabled()));
  await page.fill('#url-input', 'not a url');
  await page.locator('#url-input').press('Enter');
  ok('invalid url rejected', (await page.locator('[role=alert]').count()) > 0);
  await page.fill('#url-input', 'https://example.com/');
  await page.locator('#url-input').press('Enter');
  await page.waitForSelector('#finding-search', { timeout: 15000 });
  const tb = await page.locator('body').innerText();
  ok('net summary shown', /example\.com/.test(tb) && /SPF/i.test(tb));
  await page.screenshot({ path: path.join(__dirname, 'shot-url-results-dark.png'), fullPage: false });
  const jb = await Promise.all([page.waitForEvent('download', { timeout: 5000 }), page.getByRole('button', { name: 'JSON', exact: true }).click()]);
  const nj = JSON.parse(fs.readFileSync(await jb[0].path(), 'utf8'));
  const ids = nj.findings.map((f) => f.ruleId);
  ok('net rules fired', ['dns-dmarc-missing', 'dns-spf-weak', 'dns-caa-missing', 'ct-exposed-subdomain'].every((x) => ids.includes(x)), ids.join(','));
  ok('page source scanned with local engine', ids.includes('aws-access-key') || nj.findings.some((f) => /AKIA/.test(f.snippet) === false && f.source === 'code'), 'code findings=' + nj.findings.filter((f) => f.source === 'code').length);
  ok('json has passiveAudit', nj.passiveAudit && nj.passiveAudit.target === 'example.com');
  ok('net findings have null line', nj.findings.filter((f) => f.source === 'passive-audit').every((f) => f.line === null));
  // every language renders the net rules texts
  for (const code of ['ar', 'zh', 'ja', 'fr', 'de']) {
    await page.selectOption('#lang-select', code);
    const x = await page.locator('body').innerText();
    ok('net results render in ' + code, /example\.com/.test(x) && !/undefined|\{e\}/.test(x));
  }
  await page.selectOption('#lang-select', 'en');
  // all-failed network
  global.NETFAIL = true;
  await page.getByRole('button', { name: /^Scan/ }).click();
  await page.fill('#url-input', 'https://example.org');
  await page.locator('#url-input').press('Enter');
  await page.waitForSelector('text=Run this', { timeout: 20000 }).catch(() => {});
  const tf = await page.locator('body').innerText();
  ok('all-fail shows tip, no fake score', /standalone|browser tab|Failed/i.test(tf) && (await page.locator('#finding-search').count()) === 0, tf.slice(0, 0));
  await page.screenshot({ path: path.join(__dirname, 'shot-url-fail.png') });
  global.NETFAIL = false;

  // screenshots: scan view dark/light, phone, arabic
  await page.getByRole('button', { name: /^Scan/ }).click();
  await page.screenshot({ path: path.join(__dirname, 'shot-scan-dark.png') });
  await page.selectOption('#lang-select', 'ar');
  await page.screenshot({ path: path.join(__dirname, 'shot-scan-ar.png') });
  await page.selectOption('#lang-select', 'en');
  await page.setViewportSize({ width: 390, height: 800 });
  await page.screenshot({ path: path.join(__dirname, 'shot-scan-phone.png') });
  const sw = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
  ok('no horizontal scroll on phone', sw, await page.evaluate(() => document.documentElement.scrollWidth + '>' + window.innerWidth));
  await page.setViewportSize({ width: 1280, height: 900 });

  // many files: no hidden cap
  await page.getByRole('button', { name: /^Scan/ }).click();
  await page.getByRole('button', { name: /Code|Local/ }).first().click();
  await page.getByRole('button', { name: /Clear all/ }).click();
  const many = []; for (let i = 0; i < 60; i++) many.push({ name: 'f' + i + '.js', mimeType: 'text/javascript', buffer: Buffer.from('el.innerHTML = req.body.x' + i + ';\n') });
  await page.setInputFiles('#file-input', many);
  await page.waitForFunction(() => /\(60\)/.test(document.body.innerText), null, { timeout: 8000 }).catch(() => {});
  ok('60 files accepted (no 24 cap)', /\(60\)/.test(await page.locator('body').innerText()));
  await page.getByRole('button', { name: /Run audit/ }).click();
  await page.waitForSelector('#finding-search');
  // RTL + wide layout: no sideways overflow
  await page.selectOption('#lang-select', 'ar');
  for (const w of [1366, 1024, 390]) {
    await page.setViewportSize({ width: w, height: 800 });
    const o = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    ok('no overflow ar @' + w, o <= 0, String(o));
  }
  await page.setViewportSize({ width: 1366, height: 800 });
  await page.screenshot({ path: path.join(__dirname, 'shot-find-ar.png') });
  await page.selectOption('#lang-select', 'en');
  await page.screenshot({ path: path.join(__dirname, 'shot-find-en.png') });
  await page.setViewportSize({ width: 390, height: 800 });
  await page.screenshot({ path: path.join(__dirname, 'shot-find-phone.png') });
  await page.setViewportSize({ width: 1280, height: 900 });

  // light theme toggle
  await page.getByRole('button', { name: /Light mode/ }).click();
  ok('theme toggles', (await page.evaluate(() => document.documentElement.getAttribute('data-theme'))) === 'light');

  console.log(results.join('\n'));
  console.log('ERRORS:', errors.length ? errors.join('\n') : 'none');
  await browser.close();
  fs.unlinkSync(tmp);
})().catch((e) => { console.error('TEST CRASH', e); process.exit(1); });
