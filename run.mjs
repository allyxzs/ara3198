import { readFileSync, existsSync } from 'node:fs';
import assert from 'node:assert';
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const m = html.match(/<script id="agent-data" type="application\/json">([\s\S]*?)<\/script>/);
assert(m, 'agent-data block present');
const DATA = JSON.parse(m[1]);
assert.equal(DATA.repo, 'ara3198');
assert.equal(DATA.num, 3198);
for (const lang of ['en','pt','es']) {
  assert(DATA.ui[lang], 'ui ' + lang);
  for (const k of Object.keys(DATA.ui.en)) assert(DATA.ui[lang][k], `ui.${lang}.${k}`);
  assert(DATA.name[lang] && DATA.tagline[lang] && DATA.group[lang], 'names ' + lang);
  assert(DATA.toolTitle[lang] && DATA.toolDesc[lang], 'tool meta ' + lang);
  assert.equal(DATA.tips[lang].length, 3, '3 tips ' + lang);
  for (const tip of DATA.tips[lang]) assert(tip.length > 5, 'tip text ' + lang);
}
assert(html.includes('name="viewport"'), 'mobile viewport');
assert(html.includes('data-tool="ara3198"'), 'tool hook');
assert(html.includes('localStorage'), 'local-first storage');
assert(html.includes('DATA.repo+":"'), 'namespaced storage keys');
for (const l of ['en','pt','es']) assert(html.includes(`data-lang="${l}"`), 'language selector ' + l);
assert(!/\bLia\b/.test(html), 'no Lia sprite/character');
assert(!/fetch\(|XMLHttpRequest|WebSocket/.test(DATA.toolJs), 'tool makes no network calls');
for (const lang of ['en','pt','es'])
  assert(new RegExp(lang + '\\s*:').test(DATA.toolJs), 'tool strings include ' + lang);
new Function('el','t','lang','NS', DATA.toolJs); // tool JS parses
for (const f of ['README.md','README.pt-BR.md','README.es.md','CHANGELOG.md','LICENSE','docs/banner.svg'])
  assert(existsSync(new URL('../' + f, import.meta.url)), f + ' exists');
console.log('OK ara3198: trilingual data, tool, local-first checks passed');
