// Converts tools/raw/* into compact JSON under data/. Run after fetch-data.mjs.
import { readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const raw = p => path.join(root, 'tools', 'raw', p);
const out = path.join(root, 'data');
mkdirSync(path.join(out, 'strokes'), { recursive: true });
const write = (f, o) => { const s = JSON.stringify(o); writeFileSync(path.join(out, f), s); console.log(f, (s.length / 1e6).toFixed(2) + 'MB'); };
const firstFile = dir => path.join(raw(dir), readdirSync(raw(dir)).find(f => f.endsWith('.json')));

// ---------- JLPT vocab (tanos lists keyed by JMdict seq) ----------
function parseCsv(text) {
  const rows = []; let row = [], cur = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) { if (ch === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += ch; }
    else if (ch === '"') q = true;
    else if (ch === ',') { row.push(cur); cur = ''; }
    else if (ch === '\n') { row.push(cur.replace(/\r$/, '')); rows.push(row); row = []; cur = ''; }
    else cur += ch;
  }
  if (cur || row.length) { row.push(cur); rows.push(row); }
  return rows;
}
const jlptOf = new Map(); const vocab = [];
for (const n of [5, 4, 3, 2, 1]) {
  const rows = parseCsv(readFileSync(raw(`jlpt-n${n}.csv`), 'utf8')).slice(1).filter(r => r[0]);
  // known mis-mappings in the source list: [level, wrong seq] → [seq, kanji, definition]
  const FIX = { '4:1394730': ['1319580', '叱る', 'to scold'] };
  for (let [seq, kana, kanji, def] of rows) {
    const fx = FIX[`${n}:${seq}`]; if (fx) [seq, kanji, def] = fx;
    if (!jlptOf.has(seq)) jlptOf.set(seq, n);
    vocab.push([+seq, kanji || '', kana, def, n]);
  }
}

// ---------- JMdict ----------
const jm = JSON.parse(readFileSync(firstFile('jmdict'), 'utf8'));
const tags = jm.tags;
const entries = []; const examples = []; const seenEx = new Set(); const byId = new Map();
for (const w of jm.words) {
  const k = w.kanji.filter(x => !x.tags.includes('sK')).map(x => x.text);
  const r = w.kana.filter(x => !x.tags.includes('sk')).map(x => x.text);
  const common = (w.kanji.some(x => x.common) || w.kana.some(x => x.common)) ? 1 : 0;
  const senses = [];
  for (const s of w.sense.slice(0, 8)) {
    const g = s.gloss.slice(0, 6).map(x => x.text).join('; ');
    if (!g) continue;
    senses.push([s.partOfSpeech.join(','), g, [...s.misc, ...s.field, ...s.dialect].join(','), s.info.join('; ')]);
    for (const ex of s.examples || []) {
      const jp = ex.sentences.find(x => x.lang === 'jpn')?.text, en = ex.sentences.find(x => x.lang === 'eng')?.text;
      if (jp && en && !seenEx.has(jp)) { seenEx.add(jp); examples.push([jp, en, +w.id, ex.text]); }
    }
  }
  if (!senses.length) continue;
  const e = [+w.id, k.join('|'), r.join('|'), senses, common, jlptOf.get(w.id) || 0];
  entries.push(e); byId.set(+w.id, e);
}
// Prefer JLPT/common entries first so lookups rank them higher
entries.sort((a, b) => (b[5] ? 6 - b[5] + 10 : 0) + b[4] * 5 - ((a[5] ? 6 - a[5] + 10 : 0) + a[4] * 5));
const usedTags = {}; for (const [k, v] of Object.entries(tags)) usedTags[k] = v;
write('dict.json', { tags: usedTags, e: entries });

// examples: level = JLPT level of the keyword (0 = unknown → treat as N1+)
const exOut = examples.map(([jp, en, id, key]) => [jp, en, id, key, byId.get(id)?.[5] || 0]);
write('examples.json', exOut);

// vocab list with best gloss from JMdict when available
const vOut = vocab.map(([seq, kanji, kana, def, n]) => {
  const e = byId.get(seq);
  const gloss = e ? e[3].slice(0, 3).map(s => s[1]).join(' / ') : def;
  const pos = e ? e[3][0][0] : '';
  return [seq, kanji, kana, gloss, n, pos];
});
write('vocab.json', vOut);

// ---------- Kanji ----------
const kd = JSON.parse(readFileSync(firstFile('kanjidic'), 'utf8'));
const kdata = JSON.parse(readFileSync(raw('kanji-data.json'), 'utf8'));
const kvg = readFileSync(raw('kanjivg.xml'), 'utf8');
const strokesOf = new Map(); const compOf = new Map();
for (const m of kvg.matchAll(/<kanji id="kvg:kanji_([0-9a-f]+)">([\s\S]*?)<\/kanji>/g)) {
  const ch = String.fromCodePoint(parseInt(m[1], 16));
  const body = m[2];
  strokesOf.set(ch, [...body.matchAll(/<path [^>]*\bd="([^"]+)"/g)].map(x => x[1]));
  const comps = new Set();
  for (const g of body.matchAll(/kvg:element="([^"]+)"/g)) if (g[1] !== ch) comps.add(g[1]);
  compOf.set(ch, [...comps].slice(0, 8));
}
// vocab examples for kanji: JLPT words first, then common words
const kanjiWords = new Map();
for (const e of entries) {
  if (!e[1] || !(e[5] || e[4])) continue;
  const w = e[1].split('|')[0];
  for (const ch of new Set(w)) {
    if (!/[一-鿿々]/.test(ch)) continue;
    const arr = kanjiWords.get(ch) || []; if (arr.length < 8) { arr.push(e[0]); kanjiWords.set(ch, arr); }
  }
}
const kOut = [];
for (const c of kd.characters) {
  const ch = c.literal; const extra = kdata[ch] || {};
  const g = c.readingMeaning?.groups || [];
  const rd = t => g.flatMap(x => x.readings.filter(r => r.type === t).map(r => r.value));
  const meanings = extra.wk_meanings?.length ? [...new Set([...extra.wk_meanings.map(m => m.replace(/^[\^!]/, '')), ...g.flatMap(x => x.meanings.filter(m => m.lang === 'en').map(m => m.value))])] : g.flatMap(x => x.meanings.filter(m => m.lang === 'en').map(m => m.value));
  if (!meanings.length) continue;
  const seenM = new Set(); meanings.splice(0, meanings.length, ...meanings.filter(m => { const k = m.toLowerCase(); if (seenM.has(k)) return false; seenM.add(k); return true; }));
  kOut.push({
    c: ch, m: meanings.slice(0, 6), on: rd('ja_on'), kun: rd('ja_kun'), na: c.readingMeaning?.nanori || [],
    s: c.misc.strokeCounts[0], g: c.misc.grade || 0, f: c.misc.frequency || 0, j: extra.jlpt_new || 0,
    rad: c.radicals.find(r => r.type === 'classical')?.value || 0, cp: compOf.get(ch) || [], v: kanjiWords.get(ch) || [],
  });
}
write('kanji.json', kOut);

// pitch accent: { "word\treading": "0,2", ... } (first number is the most common pattern)
try {
  const pitch = {};
  for (const line of readFileSync(raw('accents.txt'), 'utf8').split(/\r?\n/)) {
    const [w, r, a] = line.split('\t'); if (!w || !a) continue;
    pitch[`${w}\t${r || w}`] = a.replace(/\([^)]*\)/g, '');
  }
  write('pitch.json', pitch);
} catch (e) { console.warn('pitch data skipped:', e.message); }

// stroke shards: 64 files keyed by codepoint % 64
const shards = Array.from({ length: 64 }, () => ({}));
for (const [ch, paths] of strokesOf) shards[ch.codePointAt(0) % 64][ch] = paths;
shards.forEach((s, i) => writeFileSync(path.join(out, 'strokes', `${i}.json`), JSON.stringify(s)));
console.log('strokes', strokesOf.size, 'chars');
console.log('entries', entries.length, 'examples', exOut.length, 'vocab', vOut.length, 'kanji', kOut.length);
