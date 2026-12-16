// Accent & prosody coach: pitch-accent patterns per mora, your measured pitch contour, rhythm, misheard sounds,
// mouth-placement tips, and contour comparison against real native audio clips you mined.
import { col, get, kv, setKv } from '../store.js';
import { esc, fetchJSON, sample, toast, diffHtml } from '../util.js';
import { speak, recordAudio, canRecognize, recognize, stopRecognize, toHira, readingOf, rubyHtml, loadTokenizer } from '../jp.js';
import { decode, pitchTrack, morae, accentPattern, moraPitches, comparePattern, innerPauses, speechSpan, semitones } from '../audio.js';
import { track } from '../main.js';
import { recordMiss, recordHit, logResult } from '../mastery.js';
import { lookup } from '../dict.js';

const PAIRS = [['箸', 'はし', '橋', 'はし'], ['雨', 'あめ', '飴', 'あめ'], ['柿', 'かき', '牡蠣', 'かき'], ['神', 'かみ', '紙', 'かみ'], ['酒', 'さけ', '鮭', 'さけ'], ['今', 'いま', '居間', 'いま'], ['朝', 'あさ', '麻', 'あさ'], ['雲', 'くも', '蜘蛛', 'くも'], ['端', 'はし', '箸', 'はし'], ['花', 'はな', '鼻', 'はな']];

// Mouth placement / articulation tips per sound group
const TIPS = [
  [/[らりるれろ]/, 'ら行 (r): one light tap of the tongue tip just behind the upper front teeth — not an English r (no lip rounding) and not a rolled r.'],
  [/[つ]/, 'つ: start with the tongue tip pressed on the ridge behind the teeth (t), then release into an s-sound: "ts", not "su" or "tsu-u".'],
  [/[ふ]/, 'ふ: bring the lips close and blow — the teeth never touch the lip (it is not an English f).'],
  [/[う]/, 'う: lips relaxed and flat, not pushed forward; the sound is short.'],
  [/[ん]/, 'ん: a full beat of its own. Before p/b/m close the lips (さんぽ), before k/g use the back of the tongue (ぎんこう).'],
  [/[っ]/, 'っ: stop the air completely for one beat before the next consonant — count it like a silent syllable.'],
  [/[ー]|([あいうえお])\1|[おう]う|えい/, 'Long vowels: hold the vowel for two full beats (おばあさん has 5 beats, おばさん has 4).'],
  [/[しじ]/, 'し/じ: the tongue is flatter and further back than English "s" — closer to "sh".'],
  [/[ちぢ]/, 'ち: tongue blade against the ridge behind the teeth, a soft "ch".'],
  [/[ひ]/, 'ひ: air through a narrow gap between tongue and roof of the mouth — like a whispered "hee", softer than "she".'],
  [/[わを]/, 'わ: lips barely rounded — much less than English "w".'],
  [/[えけせてねへめれ]/, 'え段: mouth half-open, lips neutral — a pure "e" without gliding into "ei".'],
];

export async function render(view, params) {
  track('speaking');
  const [pitch, vocab] = await Promise.all([fetchJSON('data/pitch.json'), fetchJSON('data/vocab.json'), loadTokenizer()]);
  let tab = params.tab || 'words', level = kv('accentLevel', 5);
  const pitchOf = (w, r) => { const a = pitch[`${w}\t${r}`] ?? pitch[`${r}\t${r}`]; return a == null ? null : String(a).split(',').map(Number).filter(n => !isNaN(n)); };
  const draw = () => {
    view.innerHTML = `<h1>Accent &amp; Prosody Coach</h1><p class="sub">Record yourself and see your pitch contour against the correct pitch-accent pattern, mora by mora, plus rhythm checks, sounds that were misheard, and how to place your mouth.</p>
      <div class="tabs">${[['words', 'Word pitch'], ['pairs', 'Minimal pairs'], ['native', 'Compare with native clips'], ['guide', 'How pitch accent works']].map(([k, l]) => `<button data-tab="${k}" class="${tab === k ? 'on' : ''}">${l}</button>`).join('')}</div><div class="abody"></div>`;
    const body = view.querySelector('.abody');
    if (tab === 'words') words(body); else if (tab === 'pairs') pairs(body); else if (tab === 'native') native(body); else body.innerHTML = guide;
  };
  view.addEventListener('click', e => { const t = e.target.closest('[data-tab]'); if (t) { tab = t.dataset.tab; draw(); } });

  function words(body) {
    const pool = vocab.filter(v => v[4] === level && pitchOf(v[1] || v[2], v[2]));
    body.innerHTML = `<div class="row" style="margin-bottom:12px">${[5, 4, 3, 2, 1].map(l => `<button class="btn sm ${l === level ? 'on' : ''}" data-lv="${l}">N${l}</button>`).join('')}
      <input type="search" class="aw" placeholder="Or type any word (e.g. 日本, はし)…" style="flex:1;min-width:200px"><button class="btn sm" data-rand>Random word</button></div><div class="drill"></div>`;
    body.querySelectorAll('[data-lv]').forEach(b => b.onclick = () => { level = +b.dataset.lv; setKv('accentLevel', level); words(body); });
    body.querySelector('[data-rand]').onclick = () => { const v = sample(pool); drill(body.querySelector('.drill'), v[1] || v[2], v[2], v[3]); };
    body.querySelector('.aw').onchange = async e => {
      const q = e.target.value.trim(); if (!q) return;
      const ent = (await lookup(q, 3))[0]; if (!ent) { toast('Word not found'); return; }
      drill(body.querySelector('.drill'), ent.k[0] || ent.r[0], ent.r[0], ent.s[0]?.g || '');
    };
    const v = sample(pool); if (v) drill(body.querySelector('.drill'), v[1] || v[2], v[2], v[3]);
  }

  function pairs(body) {
    body.innerHTML = `<p class="small muted">Same sounds, different pitch = different word. Practise both until the graph matches each pattern.</p><div class="grid tight">${PAIRS.map((p, i) => `<button class="btn" data-p="${i}"><span class="jpf">${p[0]} / ${p[2]}</span></button>`).join('')}</div><div class="drill"></div><div class="drill2"></div>`;
    body.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { const p = PAIRS[+b.dataset.p]; drill(body.querySelector('.drill'), p[0], p[1], ''); drill(body.querySelector('.drill2'), p[2], p[3], ''); });
  }

  function drill(el, word, reading, meaning) {
    const acc = pitchOf(word, reading);
    const mo = morae(toHira(reading));
    if (!acc) { el.innerHTML = `<div class="card">No pitch-accent data for <span class="jpf">${esc(word)}</span>.</div>`; return; }
    const n = acc[0]; const { pattern, particle, name } = accentPattern(mo.length, n);
    el.innerHTML = `<div class="card" style="margin-top:12px"><div class="spread"><div><span class="big-jp" style="font-size:44px">${rubyHtml(word, reading)}</span> <button class="audio-btn" data-say>🔊</button></div>
      <div class="small muted" style="text-align:right">${esc(meaning.split(';')[0] || '')}<br>Accent ${n} — ${name}${acc.length > 1 ? ` · also said as ${acc.slice(1).join(', ')}` : ''}</div></div>
      <div class="plot">${plot({ pattern, particle, labels: mo })}</div>
      <div class="row" style="justify-content:center;margin:10px 0"><button class="btn primary" data-rec>🎤 Record</button><span class="small muted st">Say the word followed by が (e.g. ${esc(reading)}が) to hear the particle's pitch.</span></div>
      <div class="res"></div></div>`;
    el.querySelector('[data-say]').onclick = () => speak(reading + 'が');
    el.querySelector('[data-rec]').onclick = ev => recordAndAnalyse(el, ev.currentTarget, reading, async (frames, heard) => {
      const mp = moraPitches(frames, mo.length + 1);
      if (!mp) { el.querySelector('.res').innerHTML = '<p class="bad">No clear voice detected — speak a little louder and closer to the microphone.</p>'; return; }
      const fullPattern = [...pattern, particle];
      const cmp = comparePattern(mp.per, fullPattern);
      const rate = (mo.length + 1) / (mp.durationMs / 1000);
      const pauses = innerPauses(frames);
      el.querySelector('.plot').innerHTML = plot({ pattern, particle, labels: mo, user: mp.per, verdict: cmp.verdict, frames, span: mp.span, ref: mp.ref });
      const issues = cmp.verdict.map((v, i) => v === 'ok' ? '' : `<li><b class="jpf">${esc((mo[i] || 'が'))}</b>: your pitch should ${v === 'should-rise' ? 'go UP here' : v === 'should-fall' ? 'DROP here' : 'stay level here'}.</li>`).filter(Boolean);
      const sokuon = mo.includes('っ') && !pauses.some(p => p.ms >= 60);
      const tips = tipsFor(reading, heard);
      el.querySelector('.res').innerHTML = `<div class="split"><div><div class="score-ring ${cmp.score >= 80 ? 'ok' : cmp.score >= 50 ? '' : 'bad'}">${cmp.score}%</div><div class="small muted">pitch pattern match</div>
        ${issues.length ? `<ul class="small">${issues.join('')}</ul>` : '<p class="ok small">Every pitch step matches the pattern.</p>'}</div>
        <div><b>Rhythm</b><div class="small">Speed: ${rate.toFixed(1)} morae/sec ${rate < 4 ? '(slow — natural speech is about 6–8)' : rate > 10 ? '(very fast)' : '(natural range)'}</div>
        ${sokuon ? '<div class="small bad">No pause heard for small っ — stop the air for one beat.</div>' : ''}
        ${heard != null ? `<div class="small" style="margin-top:6px"><b>Heard as:</b> <span class="jpf">${esc(heard || '(nothing)')}</span> ${heard ? diffHtml(toHira(readingOf(heard)), toHira(reading)) : ''}</div>` : ''}</div></div>
        ${tips.length ? `<div class="notice small"><b>Mouth placement</b><ul>${tips.map(t => `<li>${t}</li>`).join('')}</ul></div>` : ''}`;
      logResult('speaking', cmp.score);
      cmp.score < 60 ? recordMiss('word', word, { source: 'pitch accent' }) : recordHit('word', word, 'pitch accent');
    });
  }

  function native(body) {
    const clips = [...col.notes.values()].filter(n => n.mid === 'nt-mining' && /<audio[^>]+src="data:/.test(n.fields.Audio || ''));
    body.innerHTML = clips.length ? `<p class="small muted">These are real audio clips you mined from anime or video. Record yourself saying the same line and compare the melody.</p>
      <div class="card flat" style="padding:0"><table class="tbl"><tbody>${clips.slice(0, 100).map(n => `<tr data-n="${n.id}"><td class="jpf">${esc(n.fields.Sentence)}</td><td class="small muted">${esc(n.fields.Source || '')}</td></tr>`).join('')}</tbody></table></div><div class="drill"></div>`
      : `<div class="empty">No native clips yet. In <a href="#/immersion">Anime &amp; Video</a>, press <b>M</b> on a subtitle line to mine it — the audio clip is saved with the card and appears here for shadowing practice.</div>`;
    body.querySelectorAll('[data-n]').forEach(tr => tr.onclick = async () => {
      const n = get('notes', +tr.dataset.n); const src = n.fields.Audio.match(/src="([^"]+)"/)[1];
      const el = body.querySelector('.drill');
      el.innerHTML = `<div class="card" style="margin-top:12px"><div class="sent-jp">${esc(n.fields.Sentence)}</div><audio controls src="${src}"></audio><div class="plot small muted">Analysing native clip…</div>
        <div class="row" style="justify-content:center;margin:10px 0"><button class="btn primary" data-rec>🎤 Record my version</button><span class="small muted st"></span></div><div class="res"></div></div>`;
      const nat = pitchTrack(await decode(src));
      el.querySelector('.plot').innerHTML = contourPlot(nat, null);
      el.querySelector('[data-rec]').onclick = ev => recordAndAnalyse(el, ev.currentTarget, readingOf(n.fields.Sentence), (frames, heard) => {
        const sim = contourSimilarity(nat, frames);
        el.querySelector('.plot').innerHTML = contourPlot(nat, frames);
        el.querySelector('.res').innerHTML = `<div class="score-ring ${sim >= 75 ? 'ok' : sim >= 50 ? '' : 'bad'}">${sim}%</div><div class="small muted">melody similarity (shape of the pitch curve, independent of how high your voice is)</div>
          ${heard ? `<div class="small" style="margin-top:6px"><b>Heard as:</b> ${diffHtml(toHira(readingOf(heard)), toHira(readingOf(n.fields.Sentence)))}</div>` : ''}
          ${tipsFor(readingOf(n.fields.Sentence), heard).map(t => `<div class="small notice">${t}</div>`).join('')}`;
        logResult('speaking', sim);
      });
    });
  }

  draw();
  return () => { stopRecognize(); };
}

// Record (stop by clicking again or after 6 s), optionally run speech recognition in parallel, then analyse
async function recordAndAnalyse(el, btn, expectedReading, onDone) {
  if (btn.dataset.recording) { btn.dataset.stop = '1'; return; }
  let rec; try { rec = await recordAudio(); } catch { toast('Microphone not available'); return; }
  btn.dataset.recording = '1'; btn.textContent = '■ Stop'; const st = el.querySelector('.st'); if (st) st.innerHTML = '<span class="rec-dot"></span> Recording…';
  let heard = null; const srP = canRecognize() ? recognize().then(t => heard = t).catch(() => {}) : Promise.resolve();
  const t0 = Date.now();
  await new Promise(r => { const iv = setInterval(() => { if (btn.dataset.stop || Date.now() - t0 > 6000) { clearInterval(iv); r(); } }, 100); });
  stopRecognize();
  const blob = await rec.stop(); await Promise.race([srP, new Promise(r => setTimeout(r, 1500))]);
  delete btn.dataset.recording; delete btn.dataset.stop; btn.textContent = '🎤 Record again';
  if (st) st.innerHTML = `<audio controls src="${URL.createObjectURL(blob)}" style="height:32px;vertical-align:middle"></audio>`;
  try { const frames = pitchTrack(await decode(blob)); await onDone(frames, heard); }
  catch (e) { console.error(e); el.querySelector('.res').innerHTML = `<p class="bad">Could not analyse the recording (${esc(e.message)}).</p>`; }
}

function tipsFor(reading, heard) {
  const r = toHira(reading); let focus = r;
  if (heard) { const h = toHira(readingOf(heard)); focus = [...r].filter((ch, i) => h[i] !== ch).join('') || ''; }
  return TIPS.filter(([re]) => re.test(focus)).map(t => t[1]).slice(0, 3);
}

// SVG: expected H/L steps per mora (+particle), optional measured pitch per mora and full contour
function plot({ pattern, particle, labels, user, verdict, frames, span, ref }) {
  const all = [...pattern, particle]; const n = all.length; const W = 560, Hh = 190, pad = 34, colW = (W - pad * 2) / n;
  const y = v => v === 'H' ? 50 : 120;
  let svg = `<svg viewBox="0 0 ${W} ${Hh}" style="width:100%;max-width:${W}px;display:block;margin:auto">`;
  // expected pattern line
  svg += `<polyline points="${all.map((v, i) => `${pad + colW * (i + 0.5)},${y(v)}`).join(' ')}" fill="none" stroke="var(--blue)" stroke-width="3" stroke-dasharray="${user ? '6 4' : '0'}" opacity=".8"/>`;
  all.forEach((v, i) => {
    const x = pad + colW * (i + 0.5); const bad = verdict && verdict[i] !== 'ok';
    svg += `<circle cx="${x}" cy="${y(v)}" r="7" fill="${i === n - 1 ? 'var(--panel)' : 'var(--blue)'}" stroke="var(--blue)" stroke-width="2"/>`;
    svg += `<text x="${x}" y="${Hh - 22}" text-anchor="middle" font-size="18" fill="${bad ? 'var(--red)' : 'var(--ink)'}" font-family="var(--jp)">${esc(i === n - 1 ? 'が' : labels[i])}</text>`;
    svg += `<text x="${x}" y="${Hh - 4}" text-anchor="middle" font-size="11" fill="var(--muted)">${v}</text>`;
  });
  if (frames && span) {
    // full measured contour, scaled into the plot (±6 semitones around the speaker's median)
    const fr = frames.slice(span.a, span.b + 1); const sx = i => pad + (W - pad * 2) * i / Math.max(1, fr.length - 1);
    const sy = st => Math.max(20, Math.min(140, 85 - st * 7));
    let d = '', pen = false;
    fr.forEach((f, i) => { if (!f.f0) { pen = false; return; } d += `${pen ? 'L' : 'M'}${sx(i).toFixed(1)},${sy(semitones(f.f0, ref)).toFixed(1)} `; pen = true; });
    svg += `<path d="${d}" fill="none" stroke="var(--accent)" stroke-width="2.5" stroke-linecap="round"/>`;
    user.forEach((st, i) => { if (st == null) return; const bad = verdict[i] !== 'ok'; svg += `<rect x="${pad + colW * i + 3}" y="${sy(st) - 3}" width="${colW - 6}" height="6" rx="3" fill="${bad ? 'var(--red)' : 'var(--green)'}" opacity=".85"/>`; });
  }
  svg += `</svg><div class="legend" style="justify-content:center"><span><i style="background:var(--blue)"></i>correct pattern</span>${frames ? '<span><i style="background:var(--accent)"></i>your pitch</span><span><i style="background:var(--green)"></i>mora OK</span><span><i style="background:var(--red)"></i>mora off</span>' : ''}</div>`;
  return svg;
}

// Time-normalised semitone curve sampled at 60 points
function curve(frames) {
  const span = speechSpan(frames); if (!span) return null;
  const fr = frames.slice(span.a, span.b + 1); const v = fr.map(f => f.f0).filter(Boolean).sort((a, b) => a - b); if (v.length < 5) return null;
  const ref = v[v.length >> 1]; const out = [];
  for (let i = 0; i < 60; i++) { const f = fr[Math.floor(i * (fr.length - 1) / 59)]; out.push(f.f0 ? semitones(f.f0, ref) : null); }
  for (let i = 0; i < out.length; i++) if (out[i] == null) { const prev = out.slice(0, i).reverse().find(x => x != null); out[i] = prev ?? 0; }
  return out;
}
function contourSimilarity(a, b) {
  const x = curve(a), y = curve(b); if (!x || !y) return 0;
  const mx = x.reduce((s, v) => s + v, 0) / x.length, my = y.reduce((s, v) => s + v, 0) / y.length;
  let num = 0, dx = 0, dy = 0; for (let i = 0; i < x.length; i++) { num += (x[i] - mx) * (y[i] - my); dx += (x[i] - mx) ** 2; dy += (y[i] - my) ** 2; }
  const r = dx && dy ? num / Math.sqrt(dx * dy) : 0;
  return Math.max(0, Math.round(r * 100));
}
function contourPlot(nat, mine) {
  const W = 560, H = 160, pad = 20; const path = (c, color) => c ? `<polyline points="${c.map((v, i) => `${pad + (W - pad * 2) * i / 59},${Math.max(10, Math.min(H - 10, H / 2 - v * 6))}`).join(' ')}" fill="none" stroke="${color}" stroke-width="2.5"/>` : '';
  return `<svg viewBox="0 0 ${W} ${H}" style="width:100%;max-width:${W}px;display:block;margin:auto">${path(curve(nat), 'var(--blue)')}${mine ? path(curve(mine), 'var(--accent)') : ''}</svg>
    <div class="legend" style="justify-content:center"><span><i style="background:var(--blue)"></i>native speaker</span>${mine ? '<span><i style="background:var(--accent)"></i>you</span>' : ''}</div>`;
}

const guide = `<div class="card"><h3>Japanese pitch accent in 2 minutes</h3>
  <p>Japanese words have a melody of <b>high (H)</b> and <b>low (L)</b> morae. Getting it wrong rarely blocks understanding, but it is the main thing that makes speech sound foreign — and some pairs differ only by pitch: <span class="jpf">はし</span> (箸 chopsticks, H-L) vs <span class="jpf">はし</span> (橋 bridge, L-H, drops on the particle).</p>
  <ul><li><b>Heiban (0)</b>: low first mora, then high, and the following particle stays high. <span class="jpf">さかな（が）</span> L-H-H-(H)</li>
  <li><b>Atamadaka (1)</b>: first mora high, everything after low. <span class="jpf">いのち</span> H-L-L</li>
  <li><b>Nakadaka (2+)</b>: rises after the first mora, drops after mora n. <span class="jpf">おかし</span> (2) L-H-L</li>
  <li><b>Odaka (n = length)</b>: like heiban, but the particle after it drops. <span class="jpf">おとうと（が）</span> L-H-H-H-(L)</li></ul>
  <h3>How the coach measures you</h3><p class="small">Your recording is analysed in the browser: the pitch (F0) is tracked every 10 ms, the speech is divided into equal-length slices — one per mora, because Japanese morae are close to equal in length — and each step up or down is compared with the dictionary pattern. Speech recognition (Chrome/Edge) shows which sounds were heard differently, and the tips explain where to put your tongue and lips for those sounds. The mora split is an approximation: speak at an even pace for the most reliable result.</p>
  <p class="small muted">Pitch data: Kanjium (124,000 words). Text-to-speech voices do not always use the correct accent — trust the blue pattern and real native clips over the TTS.</p></div>`;
