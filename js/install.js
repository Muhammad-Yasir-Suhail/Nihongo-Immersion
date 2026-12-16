// Builds the premade curriculum decks (Kana → N5 → N1) from the bundled data.
import { put, get, kv, setKv, flush, col } from './store.js';
import { fetchJSON } from './util.js';
import { getOrCreateDeck, invalidate } from './sched.js';
import { addNote, commitBulk, ensureNotetypes } from './notes.js';
import { allKana, KATAKANA_EXTRA, HIRA_HINTS } from './content/kana.js';
import { GRAMMAR, plain, blanked, targets, highlighted } from './content/grammar.js';
import { alignFurigana } from './jp.js';
import { posName } from './views/common.js';

export const ROOT = '日本語';
export const INSTALL_VERSION = 1;
const LEVELS = [5, 4, 3, 2, 1];
const levelBase = L => 10000 + (5 - L) * 1000000;
export const deckName = (L, part) => `${ROOT}::N${L}::${part}`;

const bracket = (word, reading) => alignFurigana(word, reading).map(([t, r]) => r ? ` ${t}[${r}]` : t).join('').trim();

export function isInstalled() { return kv('installed', 0) >= INSTALL_VERSION; }

export async function installPremade(progress = () => {}) {
  ensureNotetypes();
  put('dconf', { id: 1, name: 'Default', newPerDay: 9999, revPerDay: 9999, learnSteps: [1, 10], relearnSteps: [10], retention: 0.9, maxIvl: 36500, leechThreshold: 8, leechAction: 'tag', burySiblings: true, newOrder: 'due', newMix: 'mix', autoplay: true });
  put('dconf', { id: 2, name: 'Core path (daily limits)', newPerDay: 25, revPerDay: 500, learnSteps: [1, 10], relearnSteps: [10], retention: 0.9, maxIvl: 36500, leechThreshold: 8, leechAction: 'tag', burySiblings: true, newOrder: 'due', newMix: 'mix', autoplay: true });
  put('dconf', { id: 3, name: 'Mining', newPerDay: 15, revPerDay: 500, learnSteps: [1, 10], relearnSteps: [10], retention: 0.9, maxIvl: 36500, leechThreshold: 8, leechAction: 'tag', burySiblings: true, newOrder: 'due', newMix: 'mix', autoplay: true });
  const root = getOrCreateDeck(ROOT, 1); root.conf = 2; root.desc = 'The complete path from zero to N1. Study this deck daily — new cards arrive in curriculum order: kana, then kanji → vocabulary → grammar → listening/speaking for each JLPT level.'; put('decks', root);
  const mining = getOrCreateDeck(`${ROOT}::Mining`, 3); mining.desc = 'Sentences you mine from anime, video and reading.'; put('decks', mining);

  progress('Loading data…', 2);
  const [vocab, kanji, examples, vex, ur] = await Promise.all([fetchJSON('data/vocab.json'), fetchJSON('data/kanji.json'), fetchJSON('data/examples.json'), fetchJSON('data/vocab-examples.json'), fetchJSON('data/urdu.json')]);
  const bulk = { notes: [], cards: [] };

  // ---- Kana ----
  progress('Kana decks…', 10);
  let pos = 1;
  for (const script of ['hiragana', 'katakana']) {
    const did = getOrCreateDeck(`${ROOT}::0 Kana::${script === 'hiragana' ? 'Hiragana' : 'Katakana'}`, 1).id;
    const list = [...allKana(script), ...(script === 'katakana' ? KATAKANA_EXTRA : [])];
    for (const k of list) addNote('nt-kana', { Kana: k.k, Romaji: k.r, Script: script === 'hiragana' ? 'Hiragana' : 'Katakana', Hint: script === 'hiragana' ? (HIRA_HINTS[k.k] || '') : '' }, did, ['kana', script], { pos: pos++, bulk });
  }

  // ---- Per level ----
  const exByEntry = new Map(); for (const e of examples) if (!exByEntry.has(e[2]) && e[0].length <= 40) exByEntry.set(e[2], e);
  const kanjiByLevel = new Map(LEVELS.map(L => [L, kanji.filter(k => k.j === L).sort((a, b) => (a.f || 9999) - (b.f || 9999))]));
  const kanjiOrder = new Map(); let ko = 0; for (const L of LEVELS) for (const k of kanjiByLevel.get(L)) kanjiOrder.set(k.c, ko++);
  const vocabSeen = new Set();
  const vocabByLevel = new Map(LEVELS.map(L => [L, []]));
  for (const v of vocab) { const key = v[0] + v[1] + v[2]; if (vocabSeen.has(key)) continue; vocabSeen.add(key); vocabByLevel.get(v[4])?.push(v); }
  // kanji example words from the vocab list
  const wordsWithKanji = new Map();
  for (const v of vocab) if (v[1]) for (const ch of new Set(v[1])) { const a = wordsWithKanji.get(ch) || []; if (a.length < 4 && !a.some(x => x[1] === v[1])) { a.push(v); wordsWithKanji.set(ch, a); } }

  let step = 0;
  for (const L of LEVELS) {
    progress(`N${L} decks…`, 15 + step++ * 15);
    const base = levelBase(L), span = 900000;
    const dk = getOrCreateDeck(deckName(L, '1 Kanji')).id, dv = getOrCreateDeck(deckName(L, '2 Vocabulary')).id, dg = getOrCreateDeck(deckName(L, '3 Grammar')).id;
    const dl = getOrCreateDeck(deckName(L, '4 Listening')).id, ds = getOrCreateDeck(deckName(L, '5 Speaking')).id, dw = getOrCreateDeck(deckName(L, '6 Writing')).id;
    // Kanji
    const ks = kanjiByLevel.get(L);
    ks.forEach((k, i) => {
      const ex = (wordsWithKanji.get(k.c) || []).map(v => `${bracket(v[1], v[2])} — ${v[3].split(' / ')[0].split('; ').slice(0, 2).join('; ')}`).join('<br>');
      addNote('nt-kanji', { Kanji: k.c, Meaning: k.m.slice(0, 3).join(', '), Onyomi: k.on.join('、'), Kunyomi: k.kun.join('、'), Strokes: String(k.s), JLPT: `N${L}`, Examples: ex, Components: k.cp.join(' ') },
        dk, ['kanji', `N${L}`], { pos: base + Math.floor(i / ks.length * span), deckFor: ord => ord === 1 ? dw : dk, bulk });
    });
    // Vocabulary: order so that words come after their kanji
    const vs = vocabByLevel.get(L).map(v => {
      const ks2 = v[1] ? [...v[1]].filter(ch => kanjiOrder.has(ch)).map(ch => kanjiOrder.get(ch)) : [];
      const kpos = ks2.length ? Math.max(...ks2) : -1;
      return { v, kpos };
    });
    const firstK = kanjiOrder.get(ks[0]?.c) ?? 0, lastK = kanjiOrder.get(ks.at(-1)?.c) ?? 1;
    vs.sort((a, b) => a.kpos - b.kpos || a.v[2].length - b.v[2].length);
    vs.forEach(({ v, kpos }, i) => {
      const [seq, word, kana, gloss, , pos2] = v;
      const w = word || kana;
      // place after its kanji, but keep spread over the level
      const frac = Math.max(i / vs.length, kpos >= firstK ? Math.min(1, (kpos - firstK + 1) / Math.max(1, lastK - firstK + 1)) : 0);
      addNote('nt-vocab', { Word: w, Reading: kana, Furigana: word ? bracket(word, kana) : kana, Meaning: gloss, POS: (pos2 || '').split(',').filter(Boolean).map(posName).join(', '), ...vocabSentence(seq, vex, ur), JLPT: `N${L}` },
        dv, ['vocab', `N${L}`], { pos: base + Math.floor(frac * span) + 1, deckFor: ord => ord === 1 ? dl : dv, bulk });
    });
    // Grammar
    const gs = GRAMMAR.filter(g => g.lv === L);
    gs.forEach((g, i) => {
      addNote('nt-grammar', { ...grammarFields(g), JLPT: `N${L}` },
        dg, ['grammar', `N${L}`, g.id], { pos: base + Math.floor((i + 0.5) / gs.length * span), bulk });
    });
    // Sentences for listening + shadowing
    // prefer sentences that already have an Urdu translation
    const sents = examples.filter(e => e[4] === L && e[0].length >= 6 && e[0].length <= (L >= 4 ? 22 : 34)).sort((a, b) => !!ur[b[0]] - !!ur[a[0]] || a[0].length - b[0].length);
    const chosen = []; const seenKey = new Set();
    for (const e of sents) { if (chosen.length >= 300) break; if (seenKey.has(e[3])) continue; seenKey.add(e[3]); chosen.push(e); }
    chosen.sort((a, b) => a[0].length - b[0].length);
    chosen.forEach((e, i) => {
      addNote('nt-sentence', { Sentence: e[0], Meaning: e[1], MeaningUrdu: ur[e[0]] || '', Keyword: e[3], JLPT: `N${L}` }, dl, ['sentence', `N${L}`],
        { pos: base + Math.floor((0.15 + 0.85 * i / chosen.length) * span) + 2, deckFor: ord => ord === 1 ? ds : dl, bulk });
    });
  }
  progress('Saving cards…', 92);
  commitBulk(bulk);
  setKv('installed', INSTALL_VERSION);
  setKv('dataVersion', DATA_VERSION);
  await flush();
  invalidate();
  progress('Done', 100);
  return bulk.cards.length;
}

// ---------- content helpers shared by install and upgrade ----------
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export function vocabSentence(seq, vex, ur) {
  const s = vex[seq];
  return { Sentence: s?.[0] || '', SentenceMeaning: s?.[1] || '', SentenceUrdu: (s && ur[s[0]]) || '' };
}
export function grammarFields(g) {
  const [jp, en, urdu] = g.ex[0];
  const more = g.ex.slice(1).map(([j, e, u]) => `<span class="jph">${highlighted(j)}</span><br><span class="muted">${esc(e)}</span>${u ? `<div class="ur" lang="ur" dir="rtl">${esc(u)}</div>` : ''}`).join('<br>');
  return { Pattern: g.p, Meaning: g.m, Formation: g.f, Explanation: g.e, Question: blanked(jp), Answer: plain(jp), Sentence: `<span class="jph">${highlighted(jp)}</span>`, SentenceMeaning: en, SentenceUrdu: urdu || '', More: more };
}

// ---------- upgrades for collections installed by an older version ----------
export const DATA_VERSION = 4; // 2: EN/UR sentences N5–N4 + grammar · 3: Urdu for N3 · 4: Urdu for N2–N1
export async function upgradeContent(progress = () => {}) {
  if (kv('dataVersion', 1) >= DATA_VERSION) return 0;
  progress('Adding example sentences with English and Urdu…', 10);
  const [vex, ur, vocab] = await Promise.all([fetchJSON('data/vocab-examples.json'), fetchJSON('data/urdu.json'), fetchJSON('data/vocab.json')]);
  const seqOf = new Map(); for (const v of vocab) seqOf.set(`${v[1] || v[2]}|${v[2]}`, v[0]);
  const byId = new Map(GRAMMAR.map(g => [g.id, g]));
  let n = 0;
  for (const note of col.notes.values()) {
    let f = null;
    if (note.mid === 'nt-vocab' && note.fields.Word === '然る' && note.fields.JLPT === 'N4') Object.assign(note.fields, { Word: '叱る', Furigana: '叱[しか]る', Meaning: 'to scold; to chide; to rebuke; to reprimand', POS: 'godan verb, transitive' });
    if (note.mid === 'nt-vocab') { const seq = seqOf.get(`${note.fields.Word}|${note.fields.Reading}`); if (seq) f = vocabSentence(seq, vex, ur); }
    else if (note.mid === 'nt-grammar') { const g = byId.get(note.tags.find(t => /^g\d+$/.test(t))); if (g) f = grammarFields(g); }
    else if (note.mid === 'nt-sentence') f = { MeaningUrdu: ur[note.fields.Sentence] || '' };
    if (f) { note.fields = { ...note.fields, ...f }; put('notes', note); n++; }
  }
  setKv('dataVersion', DATA_VERSION);
  await flush();
  return n;
}
