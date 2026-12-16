// Dictionary web worker: loads JMdict (compact) once and answers lookups.
importScripts('../vendor/wanakana.min.js');
let E = null, forms = null, sortedForms = null, tags = {};
const ready = fetch('../data/dict.json').then(r => r.json()).then(d => {
  E = d.e; tags = d.tags; forms = new Map();
  const add = (f, i) => { let a = forms.get(f); if (!a) forms.set(f, a = []); if (!a.includes(i)) a.push(i); };
  E.forEach((e, i) => {
    if (e[1]) for (const k of e[1].split('|')) add(k, i);
    for (const r of e[2].split('|')) { add(r, i); const h = wanakana.toHiragana(r, { passRomaji: true }); if (h !== r) add(h, i); }
  });
  sortedForms = [...forms.keys()].sort();
});
const obj = i => { const e = E[i]; return { id: e[0], k: e[1] ? e[1].split('|') : [], r: e[2].split('|'), s: e[3].map(([pos, g, misc, info]) => ({ pos: pos ? pos.split(',') : [], g, misc: misc ? misc.split(',') : [], info })), common: !!e[4], jlpt: e[5] }; };
const rank = i => { const e = E[i]; return (e[5] ? 20 - e[5] : 0) + e[4] * 10; };
function exact(w, limit = 20) {
  const a = forms.get(w) || forms.get(wanakana.toHiragana(w, { passRomaji: true })) || [];
  return [...a].sort((x, y) => rank(y) - rank(x)).slice(0, limit);
}
function prefix(p, limit) {
  let lo = 0, hi = sortedForms.length;
  while (lo < hi) { const m = (lo + hi) >> 1; if (sortedForms[m] < p) lo = m + 1; else hi = m; }
  const out = new Set();
  for (let i = lo; i < sortedForms.length && sortedForms[i].startsWith(p) && out.size < limit * 4; i++) for (const x of forms.get(sortedForms[i])) out.add(x);
  return [...out].sort((x, y) => rank(y) - rank(x) || E[x][2].length - E[y][2].length).slice(0, limit);
}
function english(q, limit) {
  const ql = q.toLowerCase().trim(); if (!ql) return [];
  const re = new RegExp(`(^|[;( ])(to )?${ql.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}($|[;) ,])`, 'i');
  const hits = [];
  for (let i = 0; i < E.length; i++) {
    const ss = E[i][3]; let score = -1;
    for (let j = 0; j < ss.length; j++) {
      const g = ss[j][1].toLowerCase();
      if (g === ql || g === 'to ' + ql) { score = Math.max(score, 100 - j * 5); break; }
      if (g.split('; ').some(x => x === ql || x === 'to ' + ql)) score = Math.max(score, 80 - j * 5);
      else if (re.test(g)) score = Math.max(score, 40 - j * 5);
    }
    if (score >= 0) hits.push([i, score + rank(i)]);
  }
  return hits.sort((a, b) => b[1] - a[1]).slice(0, limit).map(h => h[0]);
}
function scan(text, limit = 8) {
  for (let len = Math.min(16, text.length); len > 0; len--) {
    const s = text.slice(0, len);
    const a = exact(s, limit); if (a.length) return { len, ids: a };
  }
  return { len: 0, ids: [] };
}
onmessage = async ({ data: { id, op, q, limit = 30 } }) => {
  await ready;
  let res;
  try {
    if (op === 'lookup') res = exact(q, limit).map(obj);
    else if (op === 'scan') { const s = scan(q, limit); res = { len: s.len, entries: s.ids.map(obj) }; }
    else if (op === 'byId') { const set = new Set(q); res = []; for (let i = 0; i < E.length && res.length < set.size; i++) if (set.has(E[i][0])) res.push(obj(i)); }
    else if (op === 'tags') res = tags;
    else if (op === 'search') {
      const isLatin = /^[\x00-\x7f]+$/.test(q);
      const ids = new Set();
      if (!isLatin) { for (const x of exact(q, limit)) ids.add(x); for (const x of prefix(q, limit)) ids.add(x); }
      else {
        const kana = wanakana.toHiragana(q.replace(/\s+/g, ''));
        if (wanakana.isKana(kana)) { for (const x of exact(kana, 10)) ids.add(x); }
        for (const x of english(q, limit)) ids.add(x);
        if (wanakana.isKana(kana)) for (const x of prefix(kana, 10)) ids.add(x);
      }
      res = [...ids].slice(0, limit).map(obj);
    }
  } catch (e) { res = { error: String(e) }; }
  postMessage({ id, res });
};
