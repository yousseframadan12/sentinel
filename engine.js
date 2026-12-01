/* ===== Sentinel scan engine: pure JS, no network, no DOM ===== */
const Engine = (() => {
  'use strict';

  const JS = ['js', 'jsx', 'ts', 'tsx', 'mjs', 'cjs', 'vue', 'html', 'htm'];
  const PY = ['py'];
  const PHP = ['php', 'phtml', 'inc'];
  const JAVA = ['java'];
  const GO = ['go'];
  const CODE = [...JS, ...PY, ...PHP, ...JAVA, ...GO];
  const CONFIG = ['env', 'ini', 'cfg', 'conf', 'properties', 'yml', 'yaml', 'toml'];
  const SUPPORTED = [...CODE, ...CONFIG, 'json', 'sql', 'xml', 'sh', 'rb', 'cs'];
  const SKIP_DIRS = /(^|\/)(node_modules|\.git|\.svn|dist|build|out|vendor|bower_components|__pycache__|\.next|\.nuxt|coverage|target|\.venv|venv|\.idea|\.vscode)(\/|$)/i;
  const SKIP_FILES = /(^|\/)(package-lock\.json|yarn\.lock|pnpm-lock\.yaml|composer\.lock|Pipfile\.lock|go\.sum)$|\.min\.(js|css)$|\.bundle\.js$/i;
  const MAX_FILE_BYTES = 2 * 1024 * 1024;
  const MAX_LINE = 4000;

  const SEV_ORDER = ['critical', 'high', 'medium', 'low'];
  const SEV_RANK = { critical: 0, high: 1, medium: 2, low: 3 };

  const getExt = (name) => {
    const b = String(name).split('/').pop().toLowerCase();
    if (/^\.env(\.|$)/.test(b) || b.endsWith('.env')) return 'env';
    const i = b.lastIndexOf('.');
    return i < 0 ? '' : b.slice(i + 1);
  };

  const isSupported = (name) => SUPPORTED.includes(getExt(name));
  const shouldSkipPath = (name) => SKIP_DIRS.test(name) || SKIP_FILES.test(name);

  function entropy(s) {
    const f = Object.create(null);
    for (const c of s) f[c] = (f[c] || 0) + 1;
    let h = 0;
    const n = s.length;
    for (const k in f) {
      const p = f[k] / n;
      h -= p * Math.log2(p);
    }
    return h;
  }

  const PLACEHOLDER = /^(?:x{3,}|\*{3,}|\.{3,}|<[^>]*>|\$\{[^}]*\}|\{\{[^}]*\}\}|%\([^)]*\)s|%[sd]|your[_\- ]?\w*|\w*(?:example|placeholder|changeme|change_me|dummy|redacted|insert[_-]?here|replace[_-]?me)\w*|process\.env.*|os\.environ.*|getenv.*|env\(.*\))$/i;
  const isPlaceholder = (v) => PLACEHOLDER.test(v.trim());

  const mask = (s) => (s.length <= 8 ? '••••' : s.slice(0, 4) + '••••••' + s.slice(-2));

  // user-controlled input markers across the supported languages
  const UI = /\b(?:req|request)\b[.\[]|\$_(?:GET|POST|REQUEST|COOKIE|FILES|SERVER)|getParameter|\bparams\b|\.query\b|\.body\b|r\.URL|FormValue|\bargv\b|\binput\(/i;

  const PURE_LITERAL = /^\s*(["'`])(?:(?!\1)[^\\$\n]|\\.)*\1\s*$/;
  const LITERAL_THEN_ARG = /^\s*(["'`])(?:(?!\1)[^\\$\n]|\\.)*\1\s*[,)]/;

  // generic matcher: runs regexes, optional test(line, match, ctx) => bool | {sev}
  const rx = (res, test) => (line, ctx) => {
    const out = [];
    for (const re of res) {
      const g = new RegExp(re.source, re.flags.includes('g') ? re.flags : re.flags + 'g');
      let m;
      while ((m = g.exec(line))) {
        if (m[0] === '') { g.lastIndex++; continue; }
        const r = test ? test(line, m, ctx) : true;
        if (r) {
          const hit = { i: m.index, t: m[0], s: m.groups && m.groups.s };
          if (typeof r === 'object') Object.assign(hit, r);
          out.push(hit);
        }
        if (out.length > 4) break;
      }
    }
    return out;
  };

  const firstArg = (a) => {
    let depth = 0, q = null;
    for (let i = 0; i < a.length; i++) {
      const c = a[i];
      if (q) { if (c === '\\') i++; else if (c === q) q = null; continue; }
      if (c === '"' || c === "'" || c === '`') { q = c; continue; }
      if (c === '(' || c === '[' || c === '{') depth++;
      else if (c === ')' || c === ']' || c === '}') { if (depth === 0) return a.slice(0, i); depth--; }
      else if (c === ',' && depth === 0) return a.slice(0, i);
    }
    return a;
  };

  const SAFE_PATH = /\b(?:basename|secure_filename|realpath|filepath\.Base|Path\.GetFileName|sanitize\w*)\s*\(/;
  const LITERAL_JOIN = /^(?:path\.(?:join|resolve)|os\.path\.join|filepath\.Join)\(\s*(?:__dirname|process\.cwd\(\)|os\.getcwd\(\)|__file__)?\s*,?\s*(?:["'][^"'$\n]*["']\s*,?\s*)+\)$/;

  function pathSev(arg, requireDollar) {
    const a = arg.trim();
    if (!a || PURE_LITERAL.test(a) || LITERAL_JOIN.test(a) || SAFE_PATH.test(a)) return null;
    if (requireDollar && !a.includes('$')) return null;
    if (UI.test(a)) return 'high';
    if (/\+|\$\{|\bf["']|\.format\(|%\s*[\w(]|\.\s*\$/.test(a)) return 'medium';
    return 'low';
  }

  /* ---------- rule finders ---------- */

  const SQLKW = /\b(?:select\s+(?:distinct\s+)?(?:\*|[\w.`"(),\s*]+?)\s+from\s+[\w.`"\[\]${}]+|insert\s+into\s+[\w.`"\[\]${}]+|update\s+[\w.`"\[\]${}]+\s+set\b|delete\s+from\s+[\w.`"\[\]${}]+)/i;
  const STR = /(["'`])((?:\\.|(?!\1)[^\\\n])*)\1/g;

  function sqliFind(line, ctx) {
    const out = [];
    if (ctx.ext === 'sql') {
      const m = /\bEXEC(?:UTE)?\s*\(\s*['"][^'"]*['"]\s*\+\s*@\w+/i.exec(line);
      if (m) out.push({ i: m.index, t: m[0], sev: 'high' });
      return out;
    }
    const re = new RegExp(STR.source, 'g');
    let m;
    while ((m = re.exec(line))) {
      const body = m[2];
      if (!SQLKW.test(body)) continue;
      const before = line.slice(0, m.index);
      const after = line.slice(m.index + m[0].length);
      let hit = false;
      if (m[1] === '`' && /\$\{[^}]+\}/.test(body)) hit = true;
      else if (m[1] === '"' && PHP.includes(ctx.ext) && /\$\w+|\{\$/.test(body)) hit = true;
      else if (/\b[fF][rR]?$/.test(before) && /\{[^{}]+\}/.test(body)) hit = true;
      else if (/^\s*\.format\s*\(/.test(after)) hit = true;
      else if (/%[sd]/.test(body) && /^\s*%\s*[\w(]/.test(after)) hit = true;
      else if (/^\s*\+\s*[\w$(\[]/.test(after) && !/^\s*\+\s*["'`]/.test(after)) hit = true;
      else if (/[\w)\]]\s*\+\s*$/.test(before)) hit = true;
      else if (/^\s*\.\s*\$/.test(after)) hit = true;
      else if (/^\s*\+\s*["'`]/.test(after) &&
        /\+\s*[A-Za-z_$@][\w$.@]*(?:\(|\[|\s*[;)+,]|\s*$)/.test(after.replace(new RegExp(STR.source, 'g'), '""'))) hit = true;
      if (!hit && /(?:String\.format|fmt\.Sprintf|sprintf)\s*\(\s*$/.test(before)) hit = true;
      if (hit) out.push({ i: m.index, t: m[0].slice(0, 120), sev: UI.test(line) ? 'critical' : 'high' });
    }
    return out;
  }

  const literalArgAfter = (line, m) => LITERAL_THEN_ARG.test(line.slice(m.index + m[0].length));

  function cmdFind(line, ctx) {
    const e = ctx.ext;
    const sevOf = () => (UI.test(line) ? 'critical' : 'high');
    if (JS.includes(e)) {
      const res = [/(?:^|[^\w.$])(?:exec|execSync)\s*\(/, /\b(?:child_process|cp)\.(?:exec|execSync)\s*\(/, /\bspawn(?:Sync)?\s*\([^)]*\bshell\s*:\s*true/];
      return rx(res, (l, m) => {
        if (/shell\s*:/.test(m[0])) return { sev: sevOf() };
        if (!/child_process|execa/.test(ctx.src) && !/child_process|cp\./.test(m[0])) return false;
        return literalArgAfter(l, m) ? false : { sev: sevOf() };
      })(line, ctx);
    }
    if (PY.includes(e)) {
      return rx([/\bos\.(?:system|popen)\s*\(/, /\bsubprocess\.\w+\s*\([^)\n]*\bshell\s*=\s*True/, /\bcommands\.getoutput\s*\(/],
        (l, m) => (/shell\s*=/.test(m[0]) ? { sev: sevOf() } : literalArgAfter(l, m) ? false : { sev: sevOf() }))(line, ctx);
    }
    if (PHP.includes(e)) {
      return rx([/(?<![\w>$:])(?:system|shell_exec|passthru|popen|proc_open|pcntl_exec|exec)\s*\([^)\n]*\$/, /`[^`\n]*\$\w+[^`\n]*`/],
        () => ({ sev: sevOf() }))(line, ctx);
    }
    if (JAVA.includes(e)) {
      return rx([/\bRuntime\.getRuntime\(\)\.exec\s*\(/, /\bnew\s+ProcessBuilder\s*\(/],
        (l, m) => (literalArgAfter(l, m) ? false : { sev: sevOf() }))(line, ctx);
    }
    if (GO.includes(e)) {
      return rx([/\bexec\.Command(?:Context)?\s*\(\s*(?:\w+\.)?["`](?:sh|bash|cmd|cmd\.exe|powershell)["`]\s*,\s*["`]-c["`]/, /\bexec\.Command\s*\(\s*[A-Za-z_][\w.]*\s*[,)]/],
        () => ({ sev: sevOf() }))(line, ctx);
    }
    return [];
  }

  function evalFind(line, ctx) {
    const e = ctx.ext;
    const sev = (l, m) => (literalArgAfter(l, m) ? 'medium' : UI.test(l) ? 'critical' : 'high');
    let res = [];
    if (JS.includes(e)) res = [/(?:^|[^\w.$])eval\s*\(/, /\bnew\s+Function\s*\(/, /\bset(?:Timeout|Interval)\s*\(\s*["'`]/];
    else if (PY.includes(e)) res = [/(?:^|[^\w.$])(?:eval|exec)\s*\(/];
    else if (PHP.includes(e)) res = [/(?:^|[^\w>$:])eval\s*\(/, /\bcreate_function\s*\(/, /\bassert\s*\(\s*\$/];
    else if (JAVA.includes(e)) res = [/\b(?:ScriptEngine|engine)\.eval\s*\(/];
    return rx(res, (l, m) => ({ sev: sev(l, m) }))(line, ctx);
  }

  const GENERIC_KEY = '[\\w.-]*(?:pass(?:word|wd)?|pwd|secret|api[_-]?key|apikey|auth[_-]?token|access[_-]?token|token|private[_-]?key|credential)[\\w.-]*';
  const GQ = new RegExp('["\']?(?<k>' + GENERIC_KEY + ')["\']?\\s*(?:[:=]|=>)\\s*["\'`](?<s>[^"\'`\\n]{6,})["\'`]', 'ig');
  const GU = new RegExp('^\\s*(?:export\\s+)?(?<k>' + GENERIC_KEY + ')\\s*[:=]\\s*(?<s>[^\\s"\'#`$][^\\s#"\'`]{5,})\\s*(?:#.*)?$', 'i');
  const NONSECRET = /^(?:pass(?:word|wd)?|token|secret|api[_-]?key|bearer|basic|string|text|number|boolean|required|optional|none|null|true|false|undefined|empty|enter|confirm|username|email|oauth2?|authorization|authenticate)$/i;
  const KEY_SKIP = /(?:url|uri|endpoint|type|name|path|file|header|field|label|prompt|regex|pattern|length|expires?|ttl|prefix|placeholder|hint|id)$/i;

  function genericOk(k, s) {
    if (KEY_SKIP.test(k)) return false;
    if (/\s/.test(s) || NONSECRET.test(s) || isPlaceholder(s)) return false;
    if (/\$\{|\{\{|%s|^\.{0,2}\//.test(s)) return false;
    if (/^https?:\/\//i.test(s) && !s.includes('@')) return false;
    return true;
  }

  function genericFind(line, ctx) {
    const out = [];
    let m;
    const g = new RegExp(GQ.source, 'ig');
    while ((m = g.exec(line))) {
      if (genericOk(m.groups.k, m.groups.s)) out.push({ i: m.index, t: m[0], s: m.groups.s });
      if (out.length > 2) break;
    }
    if (!out.length && CONFIG.includes(ctx.ext)) {
      m = GU.exec(line);
      if (m && genericOk(m.groups.k, m.groups.s)) out.push({ i: m.index, t: m[0].trim(), s: m.groups.s });
    }
    return out;
  }

  const LIT = /(["'`])(?<s>[A-Za-z0-9+\/=_\-.~]{20,200})\1/g;
  const ENVV = /^\s*(?:export\s+)?[A-Za-z_][\w.-]*\s*[:=]\s*(?<s>[A-Za-z0-9+\/=_\-.~]{20,200})\s*$/;
  const ENT_SKIP_LINE = /integrity|sha(?:256|384|512)-|\bresolved\b|checksum|sourceMappingURL|xmlns|^\s*(?:import|from|export)\b|\brequire\(|\bhref\b|\bsrc\b|data:/i;

  function entropyFind(line, ctx) {
    if (!ctx.opts.entropy || ENT_SKIP_LINE.test(line)) return [];
    const cands = [];
    const g = new RegExp(LIT.source, 'g');
    let m;
    while ((m = g.exec(line))) cands.push({ i: m.index, s: m.groups.s });
    if (!cands.length && CONFIG.includes(ctx.ext)) {
      m = ENVV.exec(line);
      if (m) cands.push({ i: m.index, s: m.groups.s });
    }
    const keyish = /secret|token|key|pass|auth|credential|signature|salt/i.test(line);
    const out = [];
    for (const c of cands) {
      const s = c.s;
      if (!/\d/.test(s) || !/[A-Za-z]/.test(s)) continue;
      if (/^(?:https?:|data:|\.|\/|@)/.test(s)) continue;
      if (s.includes('/') && s.includes('.')) continue;
      if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s)) continue;
      if (isPlaceholder(s)) continue;
      const hex = /^[0-9a-f]+$/i.test(s);
      if (hex && (s.length < 32 || !keyish)) continue;
      const h = entropy(s);
      const thr = hex ? 3.5 : s.length >= 40 ? 4.0 : 4.3;
      if (h >= thr) out.push({ i: c.i, t: s, s, e: Math.round(h * 100) / 100, sev: keyish ? 'high' : 'medium' });
    }
    return out;
  }

  const PT_PATTERNS = {
    js: [/\bfs(?:\.promises)?\.(?:readFile|readFileSync|createReadStream|writeFile|writeFileSync|appendFile|appendFileSync|unlink|unlinkSync|readdir|readdirSync|rm|rmSync|rename|copyFile|stat|statSync|access)\s*\(\s*(?<a>[^\n]*)/,
      /\bres\.(?:sendFile|download)\s*\(\s*(?<a>[^\n]*)/],
    py: [/(?:^|[^\w.])open\s*\(\s*(?<a>[^\n]*)/, /\b(?:send_file|send_from_directory)\s*\(\s*(?<a>[^\n]*)/, /\bos\.(?:remove|unlink|rename|listdir)\s*\(\s*(?<a>[^\n]*)/],
    php: [/(?<![\w>$:])(?:file_get_contents|fopen|readfile|file|unlink|file_put_contents|highlight_file|show_source|copy|rename|scandir|opendir)\s*\(\s*(?<a>[^\n]*)/],
    java: [/\bnew\s+(?:File|FileInputStream|FileReader|FileOutputStream|FileWriter)\s*\(\s*(?<a>[^\n]*)/, /\bPaths\.get\s*\(\s*(?<a>[^\n]*)/, /\bFiles\.(?:readAllBytes|readString|newInputStream|lines|delete)\s*\(\s*(?<a>[^\n]*)/],
    go: [/\b(?:os\.(?:Open|OpenFile|ReadFile|Create|Remove|RemoveAll)|ioutil\.ReadFile|http\.ServeFile)\s*\(\s*(?<a>[^\n]*)/]
  };

  function pathFind(line, ctx) {
    const e = ctx.ext;
    const key = JS.includes(e) ? 'js' : PY.includes(e) ? 'py' : PHP.includes(e) ? 'php' : JAVA.includes(e) ? 'java' : GO.includes(e) ? 'go' : null;
    if (!key) return [];
    const out = [];
    for (const re of PT_PATTERNS[key]) {
      const m = new RegExp(re.source, 'g').exec(line);
      if (!m) continue;
      const arg = firstArg(m.groups.a);
      const sev = pathSev(arg, key === 'php');
      if (sev && !(sev === 'low' && key !== 'js')) out.push({ i: m.index, t: (m[0]).slice(0, 120), sev });
    }
    return out;
  }

  function inclusionFind(line, ctx) {
    const e = ctx.ext;
    if (PHP.includes(e)) {
      const m = /\b(?:include|include_once|require|require_once)\b\s*\(?\s*(?<a>[^;\n]*)/.exec(line);
      if (m && m.groups.a.includes('$')) return [{ i: m.index, t: m[0].trim().slice(0, 120), sev: /\$_(?:GET|POST|REQUEST|COOKIE)/.test(m.groups.a) ? 'critical' : 'medium' }];
      return [];
    }
    const dyn = (a) => { const s = a.trim(); return s && !/^["'`][^"'`$]*["'`]$/.test(s); };
    if (JS.includes(e)) {
      return rx([/(?:^|[^\w.$])require\s*\(\s*(?<a>[^)\n]*)\)/, /(?:^|[^\w.$])import\s*\(\s*(?<a>[^)\n]*)\)/],
        (l, m) => (dyn(m.groups.a) ? { sev: UI.test(m.groups.a) ? 'high' : 'medium' } : false))(line, ctx);
    }
    if (PY.includes(e)) {
      return rx([/\b(?:__import__|importlib\.import_module)\s*\(\s*(?<a>[^)\n]*)/],
        (l, m) => (dyn(m.groups.a) ? { sev: UI.test(m.groups.a) ? 'high' : 'medium' } : false))(line, ctx);
    }
    return [];
  }

  /* ---------- rule table ---------- */

  const R = (id, cat, sev, cwe, exts, find, extra) => ({ id, cat, sev, cwe, exts, find, ...extra });
  const sevByPass = (l) => (/pass|pwd/i.test(l) ? { sev: 'high' } : true);

  const RULES = [
    // 1. secrets
    R('aws-key', 'secrets', 'critical', [798], null, rx([
      /\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/,
      /aws_?secret_?(?:access_?)?key["']?\s*[:=]\s*["']?(?<s>[A-Za-z0-9\/+=]{40})\b/i]), { secret: true, specific: true }),
    R('google-api', 'secrets', 'high', [798], null, rx([/\bAIza[0-9A-Za-z_\-]{35}\b/]), { secret: true, specific: true }),
    R('stripe-key', 'secrets', 'critical', [798], null, rx([/\b(?:sk|rk)_live_[0-9A-Za-z]{16,}\b/]), { secret: true, specific: true }),
    R('github-token', 'secrets', 'critical', [798], null, rx([/\b(?:gh[pousr]_[A-Za-z0-9]{36,}|github_pat_[A-Za-z0-9_]{50,})\b/]), { secret: true, specific: true }),
    R('private-key', 'secrets', 'critical', [321], null, rx([/-----BEGIN (?:RSA |EC |DSA |OPENSSH |PGP |ENCRYPTED )?PRIVATE KEY(?: BLOCK)?-----/]), { specific: true }),
    R('jwt-secret', 'secrets', 'high', [798], null, rx([
      /\bjwt\.(?:sign|verify)\s*\([^)]*?,\s*(["'`])(?<s>[^"'`\n$]{3,})\1/,
      /\bjwt[_.-]?(?:secret|key)\w*["']?\s*[:=]\s*["'](?<s>[^"'\n]{4,})["']/i,
      /\b(?:SECRET_KEY|APP_SECRET|JWT_SECRET|signing[_-]?key)\w*["']?\s*[:=]\s*["'](?<s>[^"'\n]{6,})["']/i
    ], (l, m) => !isPlaceholder(m.groups.s)), { secret: true, specific: true }),
    R('db-conn', 'secrets', 'high', [798], null, rx([
      /\b(?:mongodb(?:\+srv)?|postgres(?:ql)?|mysql|mariadb|mssql|sqlserver|redis|rediss|amqps?|ftp):\/\/[^\s:@\/'"`]+:(?<s>[^\s@\/'"`]+)@[^\s'"`]+/i,
      /\bjdbc:[a-z0-9]+:[^\s'"`]*?[?&;]password=(?<s>[^&;\s'"`]+)/i
    ], (l, m) => !isPlaceholder(m.groups.s) && !/^[$<{]|%s|\$\{/.test(m.groups.s)), { secret: true, specific: true }),
    R('sql-password', 'secrets', 'high', [259], ['sql'], rx([
      /\b(?:IDENTIFIED\s+BY|WITH\s+PASSWORD|PASSWORD(?:\s*=)?)\s+['"](?<s>[^'"\n]{3,})['"]/i
    ], (l, m) => !isPlaceholder(m.groups.s)), { secret: true, specific: true }),
    R('generic-secret', 'secrets', 'high', [798], null, genericFind, { secret: true, tier: 2 }),
    R('high-entropy', 'secrets', 'medium', [798], null, entropyFind, { secret: true, tier: 3 }),

    // 2. injection
    R('sqli', 'injection', 'high', [89], [...CODE, 'sql'], sqliFind),
    R('cmd-exec', 'injection', 'critical', [78], CODE, cmdFind),
    R('code-eval', 'injection', 'high', [95], CODE, evalFind),
    R('nosql', 'injection', 'high', [943], JS, rx([
      /\.(?:find|findOne|findOneAndUpdate|findOneAndDelete|updateOne|updateMany|deleteOne|deleteMany|count|countDocuments|aggregate)\s*\(\s*(?:req\.(?:body|query|params)\b|\{[^)]*\breq\.(?:body|query|params)\b)/,
      /\$where\s*['"]?\s*:/,
      /\{\s*\$(?:ne|gt|gte|lt|lte|regex|where)\s*:\s*req\./
    ])),

    // 3. xss
    R('xss-react', 'xss', 'high', [79], JS, rx([/dangerouslySetInnerHTML/], (l) =>
      (/__html\s*:\s*(["'`])(?:(?!\1)[^$\\])*\1\s*\}/.test(l) ? { sev: 'low' } : true))),
    R('xss-innerhtml', 'xss', 'high', [79], JS, rx([
      /\.(?:inner|outer)HTML\s*\+?=(?!=)/,
      /\.insertAdjacentHTML\s*\(/,
      /\$\([^)]*\)\.html\s*\(\s*[^'"\s)]/,
      /\bv-html\s*=/,
      /\bbypassSecurityTrust(?:Html|Script|Url)\s*\(/
    ], (l, m) => {
      const rest = l.slice(m.index + m[0].length);
      return /^\s*(["'`])(?:(?!\1)[^$+\\])*\1\s*;?\s*$/.test(rest) ? { sev: 'low' } : true;
    })),
    R('xss-docwrite', 'xss', 'medium', [79], JS, rx([/\bdocument\.write(?:ln)?\s*\(/])),
    R('xss-unescaped', 'xss', 'high', [79], [...JS, ...PHP, ...PY, ...JAVA, ...GO], rx([
      /\b(?:echo|print)\b[^;\n]*\$_(?:GET|POST|REQUEST|COOKIE|SERVER)\b/,
      /<\?=\s*\$_(?:GET|POST|REQUEST|COOKIE)/,
      /\|\s*safe\b/,
      /\{!!\s*[^}]+!!\}/,
      /\bmark_safe\s*\(/,
      /\{\{\{[^}]+\}\}\}/,
      /<%-\s*[^%]+%>/,
      /\bres\.(?:send|write|end)\s*\([^)]*\breq\.(?:query|body|params)\b/,
      /\.(?:println|print|write)\s*\(\s*request\.getParameter/,
      /\btemplate\.HTML\s*\(/
    ])),

    // 4. crypto / config
    R('weak-md5', 'crypto', 'medium', [328], null, rx([
      /\bcreateHash\(\s*["']md5["']/i, /\bhashlib\.md5\b/, /\bMessageDigest\.getInstance\(\s*"MD5"/i,
      /(?:^|[^\w.$])md5\s*\(/i, /\bcrypto\/md5\b|\bmd5\.(?:New|Sum)\b/, /require\(\s*["']md5["']\s*\)/
    ], sevByPass)),
    R('weak-sha1', 'crypto', 'medium', [328], null, rx([
      /\bcreateHash\(\s*["']sha1["']/i, /\bhashlib\.sha1\b/, /\bMessageDigest\.getInstance\(\s*"SHA-?1"/i,
      /(?:^|[^\w.$])sha1\s*\(/i, /\bcrypto\/sha1\b|\bsha1\.(?:New|Sum)\b/
    ], sevByPass)),
    R('hardcoded-iv', 'crypto', 'medium', [760, 329], CODE, rx([
      /\b(?:salt|iv|nonce|init(?:ialization)?_?vector)\b["']?\s*[:=]\s*(?:Buffer\.from\(\s*|bytes\(\s*|b)?(["'])(?<s>[^"'\n]{4,})\1/i,
      /\bnew\s+IvParameterSpec\(\s*"[^"]+"\s*\.getBytes/,
      /\bcreate(?:Cipheriv|Decipheriv)\s*\([^)]*,\s*[^,()]*,\s*(["'])[^"']{8,}\1\s*\)/
    ], (l, m) => !m.groups || !m.groups.s || !isPlaceholder(m.groups.s))),
    R('debug-mode', 'crypto', 'medium', [489], [...CODE, ...CONFIG], rx([
      /\bDEBUG\s*=\s*(?:True|true|1)\b/, /\bapp\.run\s*\([^)]*\bdebug\s*=\s*True/, /\bdebug\s*=\s*True\b/,
      /\bAPP_DEBUG\s*=\s*(?:true|1)\b/i, /\bFLASK_DEBUG\s*=\s*(?:1|true)\b/i, /\bapp\.debug\s*=\s*(?:true|True)/,
      /\bini_set\s*\(\s*["']display_errors["']\s*,\s*["']?(?:1|on|true)["']?/i, /\bdisplay_errors\s*=\s*(?:On|1)\b/i,
      /\bgin\.SetMode\(\s*gin\.DebugMode/
    ])),
    R('tls-disabled', 'crypto', 'high', [295], [...CODE, ...CONFIG], rx([
      /\brejectUnauthorized\s*:\s*false\b/, /\bNODE_TLS_REJECT_UNAUTHORIZED\b["']?\s*[\]:=]?\s*["']?0\b/,
      /\bverify\s*=\s*False\b/, /\bInsecureSkipVerify\s*:\s*true\b/, /\bCURLOPT_SSL_VERIFY(?:PEER|HOST)\s*,\s*(?:false|0)\b/i,
      /\b_create_unverified_context\b|\bssl\.CERT_NONE\b|\bcheck_hostname\s*=\s*False\b/,
      /\b(?:TrustAllCerts|ALLOW_ALL_HOSTNAME_VERIFIER|NoopHostnameVerifier|TrustAllStrategy)\b/, /\bstrictSSL\s*:\s*false\b/
    ])),
    R('cors-wildcard', 'crypto', 'medium', [942], [...CODE, ...CONFIG], rx([
      /Access-Control-Allow-Origin["']?\s*[,:=]?\s*["']?\s*\*/i, /\borigin\s*:\s*["'`]\*["'`]/,
      /\ballow_origins\s*=\s*\[\s*["']\*["']/, /\bCORS_(?:ORIGIN_ALLOW_ALL|ALLOW_ALL_ORIGINS)\s*=\s*True/,
      /\bAllowAllOrigins\s*:\s*true|\bAllowedOrigins\s*:\s*\[\]string\{\s*"\*"/,
      /\.(?:setAllowedOrigins|allowedOrigins|addAllowedOrigin)\s*\([^)]*"\*"/, /\bapp\.use\(\s*cors\(\s*\)\s*\)/
    ])),

    // 5. path traversal / inclusion
    R('path-traversal', 'path', 'high', [22], CODE, pathFind),
    R('file-inclusion', 'path', 'high', [98], [...JS, ...PHP, ...PY], inclusionFind)
  ];

  const COMMENT_PREFIX = {
    js: ['//', '/*', '*'], java: ['//', '/*', '*'], go: ['//', '/*', '*'], php: ['//', '#', '/*', '*'],
    py: ['#'], env: ['#'], yml: ['#'], yaml: ['#'], ini: [';', '#'], toml: ['#'], conf: ['#'], cfg: ['#'], sql: ['--', '/*'], html: ['<!--']
  };
  function isComment(line, ext) {
    const t = line.trim();
    const fam = JS.includes(ext) && ext !== 'html' && ext !== 'htm' ? 'js' : ext;
    const list = COMMENT_PREFIX[fam] || [];
    return list.some((p) => t.startsWith(p)) && !/\bPRIVATE KEY\b/.test(t);
  }

  const IGNORE = /\b(?:nosec|sast-ignore|audit-ignore)\b/i;
  const rulesFor = (ext) => RULES.filter((r) => !r.exts || r.exts.includes(ext));

  function sensitiveOf(hit) { return hit.s || hit.t; }

  const PEM_HEAD = /-----BEGIN [A-Z ]*PRIVATE KEY(?: BLOCK)?-----/;
  function cutPem(s) {
    const m = PEM_HEAD.exec(s);
    if (!m) return s;
    const end = m.index + m[0].length;
    return s.slice(0, end) + (s.length > end ? ' ••••' : '');
  }

  function redactLine(line, ext, opts) {
    let out = line.length > MAX_LINE ? line.slice(0, MAX_LINE) : line;
    if (PEM_HEAD.test(out)) return cutPem(out);
    if (/^\s*[A-Za-z0-9+\/=]{40,}\s*$/.test(out)) return '••••••••••••••••••••';
    const ctx = { ext, name: '', src: '', opts: opts || { entropy: true } };
    for (const r of rulesFor(ext)) {
      if (!r.secret) continue;
      let hits = [];
      try { hits = r.find(out, ctx); } catch (e) { hits = []; }
      for (const h of hits) {
        const s = sensitiveOf(h);
        if (s && s.length >= 6) out = out.split(s).join(mask(s));
      }
    }
    return out;
  }

  function scanFile(file, opts) {
    const o = Object.assign({ entropy: true }, opts);
    const ext = getExt(file.name);
    const lines = String(file.content).split(/\r?\n/);
    const rules = rulesFor(ext);
    const findings = [];
    const ctx = { ext, name: file.name, src: file.content, opts: o };
    for (let n = 0; n < lines.length; n++) {
      let line = lines[n];
      if (!line || !line.trim()) continue;
      if (line.length > MAX_LINE) line = line.slice(0, MAX_LINE);
      if (IGNORE.test(line)) continue;
      const comment = isComment(line, ext);
      const seen = new Set();
      let specificSecret = false, genericSecret = false;
      for (const r of rules) {
        if (comment && !r.secret) continue;
        if (r.tier === 2 && specificSecret) continue;
        if (r.tier === 3 && (specificSecret || genericSecret)) continue;
        let hits;
        try { hits = r.find(line, ctx); } catch (e) { continue; }
        if (!hits || !hits.length) continue;
        if (r.specific) specificSecret = true;
        if (r.tier === 2) genericSecret = true;
        const hit = hits[0];
        if (seen.has(r.id)) continue;
        seen.add(r.id);
        // snippet around the hit, with secrets masked
        let start = 0;
        if (line.length > 240) start = Math.max(0, hit.i - 80);
        let snippet = line.slice(start, start + 240).trim();
        if (r.secret) {
          for (const h of hits) {
            const s = sensitiveOf(h);
            if (s && s.length >= 6) snippet = snippet.split(s).join(mask(s));
          }
        }
        if (r.id === 'private-key') snippet = cutPem(snippet);
        findings.push({
          id: file.name + ':' + (n + 1) + ':' + r.id,
          ruleId: r.id, cat: r.cat, sev: hit.sev || r.sev, cwe: r.cwe,
          file: file.name, line: n + 1, col: hit.i + 1, snippet,
          entropy: hit.e
        });
      }
    }
    return { findings, lines: lines.length };
  }

  function score(counts) {
    const penalty = counts.critical * 15 + counts.high * 8 + counts.medium * 3 + counts.low * 1;
    let s = Math.round(100 / (1 + penalty / 40));
    if (counts.critical > 0) s = Math.min(s, 59);
    else if (counts.high > 0) s = Math.min(s, 79);
    return Math.max(0, Math.min(100, s));
  }

  const tick = () => new Promise((r) => setTimeout(r, 0));

  async function scanAll(files, opts, onProgress) {
    const t0 = Date.now();
    const findings = [];
    let lines = 0, last = Date.now();
    for (let i = 0; i < files.length; i++) {
      const r = scanFile(files[i], opts);
      findings.push(...r.findings);
      lines += r.lines;
      if (Date.now() - last > 40) {
        if (onProgress) onProgress(i + 1, files.length);
        await tick();
        last = Date.now();
      }
    }
    if (onProgress) onProgress(files.length, files.length);
    findings.sort((a, b) => SEV_RANK[a.sev] - SEV_RANK[b.sev] || (a.file < b.file ? -1 : a.file > b.file ? 1 : 0) || a.line - b.line);
    const counts = { critical: 0, high: 0, medium: 0, low: 0 };
    for (const f of findings) counts[f.sev]++;
    return { findings, stats: { files: files.length, lines, total: findings.length, counts, score: score(counts), ms: Date.now() - t0 } };
  }

  return { RULES, SEV_ORDER, SEV_RANK, SUPPORTED, CODE, CONFIG, MAX_FILE_BYTES, getExt, isSupported, shouldSkipPath, scanFile, scanAll, redactLine, entropy, mask, score };
})();
if (typeof module !== 'undefined') module.exports = Engine;
