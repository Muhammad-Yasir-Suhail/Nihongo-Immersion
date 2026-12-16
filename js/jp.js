// Japanese text processing: tokenizer (kuromoji), furigana, kana conversion, TTS, speech recognition.
import { esc } from './util.js';
import { kv } from './store.js';

const W = window.wanakana;
export const toHira = s => W.toHiragana(s, { passRomaji: true });
export const toKata = s => W.toKatakana(s, { passRomaji: true });
export const toKana = s => W.toKana(s);
export const toRomaji = s => W.toRomaji(s);
export const isKana = s => W.isKana(s);
export const isJapanese = s => W.isJapanese(s);
export const hasKanji = s => /[㐀-鿿豈-﫿々〆ヶ]/.test(s);
export const isKanjiChar = ch => /[㐀-鿿豈-﫿々〆ヶ]/.test(ch);
export const bindIME = (input, opts = {}) => { try { W.bind(input, { IMEMode: opts.kata ? 'toKatakana' : true }); } catch { } return input; };
export const unbindIME = input => { try { W.unbind(input); } catch { } };

// ---------- tokenizer ----------
let tokenizer = null, tokPromise = null;
export function loadTokenizer() {
  if (tokenizer) return Promise.resolve(tokenizer);
  if (!tokPromise) tokPromise = new Promise((res, rej) => {
    window.kuromoji.builder({ dicPath: 'vendor/kuromoji/dict/' }).build((err, t) => { if (err) rej(err); else { tokenizer = t; res(t); } });
  });
  return tokPromise;
}
export const tokenizerReady = () => !!tokenizer;
export function tokenize(text) {
  if (!tokenizer) return [{ surface_form: text, reading: '', basic_form: text, pos: '' }];
  return tokenizer.tokenize(text);
}
// Kana reading of a full sentence (hiragana), used for speech/dictation comparison
export function readingOf(text) {
  if (!tokenizer) return toHira(text);
  return tokenize(text).map(t => isJapanese(t.surface_form) && t.reading && t.reading !== '*' ? toHira(t.reading) : toHira(t.surface_form)).join('');
}

// ---------- furigana ----------
// Align a word with its kana reading. Returns [[text, reading|null], ...]
export function alignFurigana(word, reading) {
  if (!reading || !hasKanji(word)) return [[word, null]];
  reading = toHira(reading);
  // split word into runs of kanji / non-kanji
  const runs = []; for (const ch of word) { const k = isKanjiChar(ch); if (runs.length && runs.at(-1).k === k) runs.at(-1).t += ch; else runs.push({ t: ch, k }); }
  // build a regex: kana runs literal, kanji runs (.+?)
  const pattern = '^' + runs.map(r => r.k ? '(.+?)' : `(${escapeRe(toHira(r.t))})`).join('') + '$';
  const m = reading.match(new RegExp(pattern, 'u'));
  if (!m) return [[word, reading]];
  return runs.map((r, i) => [r.t, r.k ? m[i + 1] : null]);
}
const escapeRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export function rubyHtml(word, reading) {
  return alignFurigana(word, reading).map(([t, r]) => r ? `<ruby>${esc(t)}<rt>${esc(r)}</rt></ruby>` : esc(t)).join('');
}
// Anki bracket syntax: 漢字[かんじ] → ruby
export function bracketFurigana(s) {
  return String(s).replace(/ ?([^ >\[\]]+?)\[([^\]]+)\]/g, (m, base, rd) => {
    // only the trailing kanji block receives the reading
    const mm = base.match(/^(.*?)([㐀-鿿豈-﫿々〆ヶ]+)$/u);
    if (mm) return `${mm[1]}<ruby>${mm[2]}<rt>${rd}</rt></ruby>`;
    return `<ruby>${base}<rt>${rd}</rt></ruby>`;
  });
}
export const bracketKanji = s => String(s).replace(/ ?([^ >\[\]]+?)\[[^\]]+\]/g, '$1');
export const bracketKana = s => String(s).replace(/ ?([^ >\[\]]*?)\[([^\]]+)\]/g, (m, base, rd) => { const mm = base.match(/^(.*?)([㐀-鿿々]+)$/u); return mm ? mm[1] + rd : rd; });

// Known-kanji set for "hide furigana for known kanji" mode, provided by main.js
let knownKanji = new Set();
export function setKnownKanji(s) { knownKanji = s; }
function furiMode() { return kv('settings', {}).furigana || 'always'; }

// Tokenize + render plain Japanese text into HTML with furigana and clickable tokens
export function furiganaHtml(text, { clickable = true, mode = furiMode(), knownWords = null } = {}) {
  if (!text) return '';
  const out = [];
  for (const line of String(text).split(/(\n)/)) {
    if (line === '\n') { out.push('<br>'); continue; }
    for (const t of tokenize(line)) {
      const s = t.surface_form;
      let inner;
      const reading = t.reading && t.reading !== '*' ? t.reading : '';
      if (hasKanji(s) && reading) {
        const hide = mode === 'known' && [...s].filter(isKanjiChar).every(ch => knownKanji.has(ch));
        inner = hide ? esc(s) : rubyHtml(s, reading);
      } else inner = esc(s);
      if (clickable && isJapanese(s) && !/^[、。！？「」『』（）・…ー〜\s]+$/.test(s)) {
        const base = t.basic_form && t.basic_form !== '*' ? t.basic_form : s;
        const unk = knownWords && /^(名詞|動詞|形容詞|副詞)$/.test(t.pos) && !knownWords.has(base) && !knownWords.has(s) ? ' unknown' : '';
        out.push(`<span class="tok${unk}" data-w="${esc(base)}" data-s="${esc(s)}" data-r="${esc(toHira(reading))}">${inner}</span>`);
      } else out.push(inner);
    }
  }
  return out.join('');
}
// In "known" furigana mode, hide readings over words whose kanji are all known
export function hideKnownRuby(root) {
  if (furiMode() !== 'known') return;
  for (const r of root.querySelectorAll('ruby')) {
    const base = [...r.childNodes].filter(n => n.nodeName !== 'RT').map(n => n.textContent).join('');
    if ([...base].filter(isKanjiChar).every(ch => knownKanji.has(ch))) r.querySelector('rt')?.remove();
  }
}
// Process all .jp elements (that have not been processed) in a root
export async function furiganize(root) {
  const els = [...root.querySelectorAll('.jp:not([data-furi]), .jph:not([data-furi])')];
  if (!els.length) return;
  await loadTokenizer();
  for (const el of els) {
    el.dataset.furi = '1';
    if (el.classList.contains('jp')) { el.innerHTML = furiganaHtml(el.textContent, { clickable: !el.classList.contains('noclick') }); continue; }
    // .jph: keep inner markup, add furigana to each text node
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); const nodes = [];
    while (walker.nextNode()) if (!walker.currentNode.parentElement.closest('ruby,rt')) nodes.push(walker.currentNode);
    for (const n of nodes) { if (!hasKanji(n.data) && !isJapanese(n.data)) continue; const span = document.createElement('span'); span.innerHTML = furiganaHtml(n.data); n.replaceWith(span); }
  }
}

// ---------- text-to-speech ----------
let voices = [];
function refreshVoices() { voices = speechSynthesis.getVoices().filter(v => /^ja/i.test(v.lang)); }
if ('speechSynthesis' in window) { refreshVoices(); speechSynthesis.onvoiceschanged = refreshVoices; }
export const jaVoices = () => voices;

// Online Japanese voice for devices with no Japanese voice installed. Without it the browser falls
// back to an English voice, which skips kana and kanji and reads only the numbers.
const online = { audio: null, run: 0, urls: new Map() };
export const usingOnlineVoice = () => !voices.length;
function chunks(text, max = 180) {
  const parts = text.match(/[^。！？!?\n]+[。！？!?\n]*/g) || [text]; const out = [];
  for (let p of parts) {
    p = p.trim(); if (!p) continue;
    while (p.length > max) { const cut = Math.max(p.lastIndexOf('、', max), p.lastIndexOf(' ', max)); const n = cut > 20 ? cut + 1 : max; out.push(p.slice(0, n)); p = p.slice(n); }
    const last = out[out.length - 1];
    if (last && last.length + p.length <= max) out[out.length - 1] = last + p; else out.push(p);
  }
  return out;
}
async function onlineUrl(q) {
  if (online.urls.has(q)) return online.urls.get(q);
  let url;
  if (window.__nnFetch) { // Android app: fetched natively (no Referer, no CORS)
    const r = await window.__nnFetch('https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=ja&q=' + encodeURIComponent(q), { headers: { 'user-agent': 'Mozilla/5.0' } });
    if (!r.ok) throw new Error('voice ' + r.status);
    url = URL.createObjectURL(new Blob([await r.arrayBuffer()], { type: 'audio/mpeg' }));
  } else url = '/tts?q=' + encodeURIComponent(q); // through the app's own server (tools/serve.mjs)
  if (online.urls.size > 300) online.urls.delete(online.urls.keys().next().value);
  online.urls.set(q, url);
  return url;
}
function stopOnline() { online.run++; if (online.audio) { online.audio.pause(); online.audio = null; } }
async function speakOnline(text, rate, onend) {
  const run = ++online.run; const done = () => { if (run === online.run && onend) onend(); };
  const parts = chunks(text);
  for (let i = 0; i < parts.length; i++) {
    let url; try { url = await onlineUrl(parts[i]); if (i + 1 < parts.length) onlineUrl(parts[i + 1]).catch(() => { }); } catch { break; }
    if (run !== online.run) return;
    const a = online.audio = new Audio(url);
    a.playbackRate = Math.min(2, Math.max(0.5, rate || 1)); a.preservesPitch = true;
    const ok = await new Promise(res => { a.onended = () => res(true); a.onerror = () => res(false); a.play().catch(() => res(false)); });
    if (run !== online.run) return;
    if (!ok) { if (!speakOnline.warned) { speakOnline.warned = true; import('./util.js').then(m => m.toast('No Japanese voice: install one in Settings → Audio, or check the internet connection.')).catch(() => { }); } break; }
  }
  online.audio = null; done();
}

export function speak(text, { rate, onend, onboundary } = {}) {
  const clean = String(text).replace(/<[^>]+>/g, '').replace(/\[[^\]]*\]/g, '');
  const st = kv('settings', {});
  stopOnline();
  if ('speechSynthesis' in window) { speechSynthesis.cancel(); if (!voices.length) refreshVoices(); }
  if (!('speechSynthesis' in window) || !voices.length) { speakOnline(clean, rate ?? st.ttsRate ?? 0.95, onend); return null; }
  const u = new SpeechSynthesisUtterance(clean);
  u.lang = 'ja-JP';
  const v = voices.find(v => v.name === st.voice) || voices.find(v => /Natural|Online/i.test(v.name)) || voices[0];
  if (v) u.voice = v;
  u.rate = rate ?? st.ttsRate ?? 0.95;
  if (onend) u.onend = onend;
  if (onboundary) u.onboundary = onboundary;
  speechSynthesis.speak(u);
  return u;
}
export const stopSpeaking = () => { stopOnline(); if ('speechSynthesis' in window) speechSynthesis.cancel(); };

// ---------- speech recognition ----------
export const canRecognize = () => !!(window.SpeechRecognition || window.webkitSpeechRecognition);
export function recognize({ onInterim } = {}) {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) return Promise.reject(new Error('Speech recognition is not supported in this browser. Use Chrome or Edge.'));
  return new Promise((res, rej) => {
    const r = new SR(); r.lang = 'ja-JP'; r.interimResults = true; r.maxAlternatives = 3;
    let final = '';
    r.onresult = e => { let interim = ''; for (const x of e.results) { if (x.isFinal) final = x[0].transcript; else interim += x[0].transcript; } onInterim?.(final || interim); };
    r.onerror = e => rej(new Error(e.error === 'not-allowed' ? 'Microphone permission denied' : e.error));
    r.onend = () => res(final);
    r.start();
    recognize.current = r;
  });
}
export const stopRecognize = () => recognize.current?.stop();

// Compare two Japanese strings by reading; returns 0..100
export function similarity(a, b) {
  const norm = s => readingOf(String(s)).replace(/[\s、。！？!?.,「」『』・ー〜]/g, '');
  const x = norm(a), y = norm(b);
  if (!y) return 0;
  const d = levenshteinLocal(x, y);
  return Math.max(0, Math.round(100 * (1 - d / Math.max(x.length, y.length))));
}
function levenshteinLocal(a, b) {
  const m = a.length, n = b.length; const d = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) { let p = d[0]; d[0] = i; for (let j = 1; j <= n; j++) { const t = d[j]; d[j] = Math.min(d[j] + 1, d[j - 1] + 1, p + (a[i - 1] === b[j - 1] ? 0 : 1)); p = t; } }
  return d[n];
}

// ---------- mic recording ----------
export async function recordAudio() {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  const rec = new MediaRecorder(stream); const chunks = [];
  rec.ondataavailable = e => chunks.push(e.data);
  rec.start();
  return {
    stop: () => new Promise(res => { rec.onstop = () => { stream.getTracks().forEach(t => t.stop()); res(new Blob(chunks, { type: rec.mimeType })); }; rec.stop(); }),
  };
}
