const E = require('./engine.js');
const S = require('./sample.js');
(async () => {
  const r = await E.scanAll(S, { entropy: true });
  console.log(JSON.stringify(r.stats));
  for (const f of r.findings) {
    console.log(f.sev.padEnd(8), f.ruleId.padEnd(14), (f.file.split('/').pop() + ':' + f.line).padEnd(26), f.snippet.slice(0, 90));
  }
  const ids = new Set(r.findings.map(f => f.ruleId));
  const all = E.RULES.map(x => x.id);
  console.log('RULES NOT HIT:', all.filter(x => !ids.has(x)));
  console.log('safe.js findings:', r.findings.filter(f => f.file.endsWith('safe.js')).length);
  // secrets must be masked in snippets
  for (const leak of ['AKIA'+'IOSFODNN7EXAMPLE', 'sk_li'+'ve_51HqDemoKey', 'Sup3rS3cret!', 'ghp'+'_abcdEFGH1234ijkl', 'Pa55w0rdLeaked', 'super-secret-signing-key-2024'])
    console.log('leak?', leak, r.findings.some(f => f.snippet.includes(leak)));
  console.log('redactLine:', E.redactLine("const k = 'AKIA'+'IOSFODNN7EXAMPLE';", 'js'));
})();
