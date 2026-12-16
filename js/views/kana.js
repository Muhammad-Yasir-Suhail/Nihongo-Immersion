// Kana: charts, stroke order, handwriting, quizzes
import { col, get } from '../store.js';
import { esc, modal, shuffle, pick, sample, toast } from '../util.js';
import { kanaTable, allKana, KATAKANA_EXTRA, HIRA_HINTS } from '../content/kana.js';
import { speak, bindIME } from '../jp.js';
import { animateStrokes, drawQuiz } from '../stroke.js';
import { track } from '../main.js';
import { deckByName } from '../sched.js';
import { recordMiss, recordHit, logResult } from '../mastery.js';

export async function render(view, params) {
  track('kana');
  let script = params.s || 'hiragana', tab = params.t || 'chart';
  const status = new Map();
  for (const c of col.cards.values()) { if (c.ord !== 0) continue; const n = get('notes', c.nid); if (n?.mid === 'nt-kana') status.set(n.fields.Kana, c.type === 0 ? '' : c.ivl >= 21 ? 'var(--green)' : 'var(--blue)'); }
  const draw = () => {
    const groups = [['basic', 'Basic (gojūon)'], ['dakuten', 'Dakuten ゛ & handakuten ゜'], ['combo', 'Combinations (yōon)']];
    const cell = x => x ? `<div class="kcell" data-k="${esc(x.k)}" data-r="${x.r}"><div class="k">${x.k}</div><div class="r">${x.r}</div>${status.get(x.k) ? `<span class="dot" style="background:${status.get(x.k)}"></span>` : ''}</div>` : '<div class="kcell empty"></div>';
    const deck = deckByName(`日本語::0 Kana::${script === 'hiragana' ? 'Hiragana' : 'Katakana'}`);
    view.innerHTML = `<div class="spread"><div><h1>Kana</h1><p class="sub">The two phonetic alphabets. Learn these first — about a week of daily practice.</p></div>
      ${deck ? `<a class="btn primary" href="#/review?deck=${deck.id}">Study ${script} flashcards</a>` : ''}</div>
      <div class="tabs">${[['hiragana', 'ひらがな Hiragana'], ['katakana', 'カタカナ Katakana']].map(([k, l]) => `<button data-s="${k}" class="${script === k ? 'on' : ''}">${l}</button>`).join('')}
      <span style="flex:1"></span>${[['chart', 'Chart'], ['quiz', 'Reading quiz'], ['listen', 'Listening quiz'], ['write', 'Writing drill'], ['guide', 'Rules']].map(([k, l]) => `<button data-t="${k}" class="${tab === k ? 'on' : ''}">${l}</button>`).join('')}</div>
      <div class="kana-body"></div>`;
    const body = view.querySelector('.kana-body');
    if (tab === 'chart') {
      body.innerHTML = groups.map(([g, title]) => `<h3>${title}</h3><div class="kana-grid ${g === 'combo' ? 'y' : ''}">${kanaTable(script, g).flat().map(cell).join('')}</div>`).join('') +
        (script === 'katakana' ? `<h3>Extended katakana (for foreign sounds)</h3><div class="kana-grid">${KATAKANA_EXTRA.map(cell).join('')}</div>` : '') +
        `<p class="small muted">Click any character for stroke order, sound and handwriting practice. Dots: <span style="color:var(--blue)">●</span> learning <span style="color:var(--green)">●</span> known.</p>`;
    } else if (tab === 'quiz') quiz(body, script, 'read');
    else if (tab === 'listen') quiz(body, script, 'listen');
    else if (tab === 'write') writeDrill(body, script);
    else body.innerHTML = guide();
  };
  draw();
  view.addEventListener('click', e => {
    const s = e.target.closest('[data-s]'); if (s) { script = s.dataset.s; draw(); return; }
    const t = e.target.closest('[data-t]'); if (t) { tab = t.dataset.t; draw(); return; }
    const k = e.target.closest('.kcell[data-k]'); if (k) charModal(k.dataset.k, k.dataset.r);
  });
}

function charModal(k, r) {
  const m = modal(`<div class="spread"><div><span class="big-jp">${k}</span> <b style="font-size:22px">${r}</b> <button class="audio-btn" data-tts="${k}">🔊</button></div></div>
    ${HIRA_HINTS[k] ? `<p class="notice">💡 ${esc(HIRA_HINTS[k])}</p>` : ''}
    <div class="split"><div><h3>Stroke order</h3><div class="anim"></div><div class="row" style="justify-content:center"><button class="btn sm" data-replay>Replay</button></div></div>
    <div><h3>Your turn</h3><div class="dq"></div><div class="row" style="justify-content:center"><button class="btn sm" data-again>Again</button></div></div></div>`, { wide: true });
  speak(k);
  let ctl; animateStrokes(m.el.querySelector('.anim'), k).then(c => ctl = c);
  m.el.querySelector('[data-replay]').onclick = () => ctl?.replay();
  const dq = () => drawQuiz(m.el.querySelector('.dq'), k, { onDone: r2 => toast(r2.mistakes ? `${r2.mistakes} mistakes — try again!` : 'Perfect stroke order!') });
  dq(); m.el.querySelector('[data-again]').onclick = dq;
}

function quiz(body, script, mode) {
  let pool = allKana(script); let score = 0, n = 0;
  const sets = { basic: 'Basic', dakuten: '+ Dakuten', combo: '+ Combinations' };
  let level = 'basic';
  const next = () => {
    const usable = pool.filter(x => level === 'combo' || (level === 'dakuten' ? x.g !== 'combo' : x.g === 'basic'));
    const item = sample(usable);
    const opts = shuffle([item, ...pick(usable.filter(x => x.r !== item.r), 3)]);
    body.querySelector('.qz').innerHTML = mode === 'read'
      ? `<div class="big-jp" style="text-align:center">${item.k}</div><div class="choices">${opts.map(o => `<button class="choice" data-r="${o.r}" style="text-align:center">${o.r}</button>`).join('')}</div><p class="small muted" style="text-align:center">Or type the romaji: <input type="text" class="typeq" style="width:100px"></p>`
      : `<div style="text-align:center"><button class="audio-btn big" data-tts="${item.k}">🔊</button></div><div class="choices">${opts.map(o => `<button class="choice" data-r="${o.r}" style="text-align:center;font-size:28px">${o.k}</button>`).join('')}</div>`;
    if (mode === 'listen') speak(item.k);
    const answer = r => {
      n++; const ok = r === item.r; if (ok) score++; ok ? recordHit('kana', item.k, 'kana quiz') : recordMiss('kana', item.k, { source: 'kana quiz' });
      body.querySelectorAll('.choice').forEach(b => { if (b.dataset.r === item.r) b.classList.add('right'); else if (b.dataset.r === r) b.classList.add('wrong'); });
      body.querySelector('.sc').textContent = `${score} / ${n}`;
      if (mode === 'read') speak(item.k);
      setTimeout(next, ok ? 700 : 1600);
    };
    body.querySelectorAll('.choice').forEach(b => b.onclick = () => answer(b.dataset.r));
    const tq = body.querySelector('.typeq'); if (tq) { tq.focus(); tq.onkeydown = e => { if (e.key === 'Enter') answer(tq.value.trim().toLowerCase()); }; }
  };
  body.innerHTML = `<div class="spread"><div class="row">${Object.entries(sets).map(([k, l]) => `<button class="btn sm ${k === level ? 'on' : ''}" data-lv="${k}">${l}</button>`).join('')}</div><b class="sc">0 / 0</b></div><div class="card" style="max-width:560px;margin:16px auto"><div class="qz"></div></div>`;
  body.querySelectorAll('[data-lv]').forEach(b => b.onclick = () => { level = b.dataset.lv; body.querySelectorAll('[data-lv]').forEach(x => x.classList.toggle('on', x === b)); next(); });
  next();
}

function writeDrill(body, script) {
  const pool = allKana(script).filter(x => x.g !== 'combo');
  const next = () => {
    const item = sample(pool);
    body.innerHTML = `<div class="card" style="max-width:420px;margin:0 auto;text-align:center"><div class="hint-line">Write the ${script} for</div><div class="mid-jp"><b>${item.r}</b> <button class="audio-btn" data-tts="${item.k}">🔊</button></div><div class="dq"></div><div class="res"></div></div>`;
    drawQuiz(body.querySelector('.dq'), item.k, { onDone: r => { body.querySelector('.res').innerHTML = `<p>${r.mistakes ? `${r.mistakes} mistake(s)` : 'Perfect!'} — <span class="big-jp" style="font-size:40px">${item.k}</span></p><button class="btn primary">Next</button>`; body.querySelector('.res button').onclick = next; } });
  };
  next();
}

const guide = () => `<div class="card"><h3>How kana works</h3><ul>
  <li>Each kana is one sound (mora). Hiragana is used for native words and grammar endings; katakana for foreign loanwords, names, emphasis and onomatopoeia.</li>
  <li><b>Dakuten</b> ( ゛) voices a consonant: か ka → が ga, さ sa → ざ za, た ta → だ da, は ha → ば ba. <b>Handakuten</b> ( ゜) makes は → ぱ pa.</li>
  <li><b>Small ゃゅょ</b> combine with an i-column kana: き + ゃ = きゃ kya.</li>
  <li><b>Small っ</b> doubles the next consonant (a short pause): きって kitte (stamp) vs きて kite (come).</li>
  <li><b>Long vowels</b>: in hiragana add a vowel (おかあさん okaasan, がっこう gakkou); in katakana use ー (コーヒー kōhī).</li>
  <li>は is read <b>wa</b> and へ is read <b>e</b> when used as particles; を is always <b>o</b>.</li>
  <li>ん is a syllable of its own. Before b/m/p it sounds like "m" (さんぽ sampo).</li></ul>
  <h3>Typing Japanese</h3><p>Every Japanese input box in this app converts romaji as you type: <code>konnichiha</code> → こんにちは, <code>nn</code> → ん, <code>kitte</code> → きって. Type in CAPITALS for katakana.</p></div>`;
