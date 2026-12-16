// Builds the data for the Android kanji widget: android/app/src/main/assets/widget-kanji.json
// { "5": [[kanji, meaning, on, onRomaji, kun, kunRomaji, word, wordReading, wordMeaning, wordRomaji], ...], "4": [...], ... }
// Run after changing data/kanji.json or data/vocab.json: node tools/build-widget-data.mjs
// Kanji are ordered by frequency (most common first) within each JLPT level.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ctx = { window: {}, self: {} }; ctx.globalThis = ctx; vm.createContext(ctx);
vm.runInContext(readFileSync(path.join(root, 'vendor', 'wanakana.min.js'), 'utf8'), ctx);
const wk = ctx.wanakana || ctx.window.wanakana || ctx.self.wanakana;
if (!wk) throw new Error('wanakana not found');

const kanji = JSON.parse(readFileSync(path.join(root, 'data', 'kanji.json'), 'utf8'));
const byKanji = new Map(); // kanji → JLPT vocabulary words containing it
for (const v of JSON.parse(readFileSync(path.join(root, 'data', 'vocab.json'), 'utf8'))) {
  if (!v[1]) continue;
  for (const ch of new Set(v[1])) { if (!byKanji.has(ch)) byKanji.set(ch, []); byKanji.get(ch).push(v); }
}

// "つ.ぐ" → "つ(ぐ)", "-ぶ" → "〜ぶ"
const kana = r => r.replace(/^-|-$/g, '〜').replace(/\.(.+)$/, '($1)');
const roma = r => wk.toRomaji(r.replace(/[-〜.]/g, m => (m === '.' ? '' : ''))).replace(/\s+/g, '');
const pick = (arr, n) => arr.slice(0, n);
const gloss = m => m.split(/\s*\/\s*/)[0].split(/;\s*/).slice(0, 2).join(', ');

const out = { 5: [], 4: [], 3: [], 2: [], 1: [] };
for (const k of kanji) {
  if (!k.j || !out[k.j]) continue;
  const on = pick(k.on || [], 2), kun = pick(k.kun || [], 2);
  // easiest JLPT word containing the kanji (highest N-level number), preferring short words
  let best = null;
  const score = v => v[4] * 10 - Math.abs(v[1].length - 2) - (v[1] === k.c ? 3 : 0); // easy level, about 2 characters, not the bare kanji
  for (const v of byKanji.get(k.c) || []) if (!best || score(v) > score(best)) best = v;
  out[k.j].push({
    f: k.f || 99999,
    row: [k.c, pick(k.m || [], 3).join(', '),
      on.map(kana).join('・'), on.map(roma).join(' · '),
      kun.map(kana).join('・'), kun.map(roma).join(' · '),
      best ? best[1] : '', best ? best[2] : '', best ? gloss(best[3]) : '', best ? roma(best[2]) : ''],
  });
}
const data = {};
for (const L of Object.keys(out)) data[L] = out[L].sort((a, b) => a.f - b.f).map(x => x.row);
const dir = path.join(root, 'android', 'app', 'src', 'main', 'assets');
mkdirSync(dir, { recursive: true });
writeFileSync(path.join(dir, 'widget-kanji.json'), JSON.stringify(data));
console.log(Object.entries(data).map(([L, a]) => `N${L}: ${a.length}`).join(', '));
console.log('sample', JSON.stringify(data[5].slice(0, 3)), JSON.stringify(data[1][0]));
