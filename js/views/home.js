// Home: daily plan + the zero-to-N1 path
import { col, get, kv, all } from '../store.js';
import { esc, fmtDuration } from '../util.js';
import { deckByName, deckCounts, today, dayOf, subtreeIds } from '../sched.js';
import { ROOT } from '../install.js';
import { readiness, weakItems } from '../mastery.js';

const STAGES = [
  { key: 'kana', name: 'Kana', deck: `${ROOT}::0 Kana`, goal: 'Read and write all hiragana and katakana.',
    todo: ['Learn the hiragana chart row by row in <a href="#/kana">Kana</a> (stroke order + sound).', 'Do the kana flashcards daily (recognition + handwriting).', 'Then katakana — practise with loanwords.', 'Start listening to Japanese daily, even if you understand nothing yet: your ear needs hours.'],
    immerse: 'Passive listening: children\'s songs, simple anime openings, Japanese ambient vlogs. Focus on the sounds, not meaning.' },
  { key: 'n5', name: 'N5', deck: `${ROOT}::N5`, goal: '~100 kanji, ~700 words, basic grammar: introduce yourself, daily routines.',
    todo: ['Study the 日本語 deck daily — it mixes kanji, vocab, grammar, listening and speaking.', 'Read the N5 graded passages in <a href="#/reader">Reading</a>.', 'Do 5–10 minutes of <a href="#/listening">dictation</a> per day.', 'Shadow sentences in <a href="#/speaking">Speaking</a>.', 'Take the N5 mock test in <a href="#/jlpt">JLPT</a> when the level bar is ~90%.'],
    immerse: 'Very simple content with Japanese subtitles: slice-of-life anime for kids, picture books, learner podcasts. Pause and click words — mine 1–3 sentences per episode.' },
  { key: 'n4', name: 'N4', deck: `${ROOT}::N4`, goal: '~300 kanji total, ~1,500 words, everyday conversation, て-form patterns, conditionals, keigo basics.',
    todo: ['Keep the daily deck going (≈25 new cards/day).', 'Read N4 passages and paste simple texts into the Reader.', 'Write a short daily journal in <a href="#/writing">Writing</a>.', 'Answer the conversation prompts out loud in Speaking.'],
    immerse: 'Slice-of-life anime with Japanese subtitles (Yotsuba-style comedies, school stories). Rewatch episodes — the second time is where learning happens.' },
  { key: 'n3', name: 'N3', deck: `${ROOT}::N3`, goal: '~650 kanji, ~3,700 words. Bridge to native material: follow most of an episode with subtitles.',
    todo: ['Switch more time from flashcards to immersion (aim for 1h+/day).', 'Mine sentences from what you watch instead of only premade cards.', 'Read manga / light novels with the click dictionary.', 'Take N3 mock tests; drill weak sections.'],
    immerse: 'Most anime with Japanese subtitles, YouTubers talking about hobbies, easy light novels and manga. Try watching with subtitles blurred, revealing only when lost.' },
  { key: 'n2', name: 'N2', deck: `${ROOT}::N2`, goal: '~1,000 kanji, ~6,000 words. Understand news, articles, most TV.',
    todo: ['Read news articles in the Reader daily.', 'Listen without subtitles; use subtitles only on rewatch.', 'Write opinion paragraphs using N2 grammar.', 'Mine unknown words from native material.'],
    immerse: 'Dramas, variety shows, news, podcasts for natives, novels. Turn subtitles off for content you know well.' },
  { key: 'n1', name: 'N1', deck: `${ROOT}::N1`, goal: '~2,000 kanji, ~10,000 words. Abstract texts, editorials, formal speech.',
    todo: ['Read essays/editorials and novels.', 'Listen to lectures, debates and documentaries.', 'Practise formal writing and keigo.', 'Full N1 mock tests under time pressure.'],
    immerse: 'Anything native: literature, academic talks, discussion shows. At this stage immersion is the main teacher — the deck only catches what you mine.' },
];

export function stageProgress() {
  const out = {};
  for (const s of STAGES) {
    const d = deckByName(s.deck); if (!d) { out[s.key] = { seen: 0, mature: 0, total: 0 }; continue; }
    const ids = subtreeIds(d.id); let total = 0, seen = 0, mature = 0;
    for (const c of col.cards.values()) if (ids.has(c.odid || c.did)) { total++; if (c.type !== 0) seen++; if (c.ivl >= 21) mature++; }
    out[s.key] = { total, seen, mature };
  }
  return out;
}

export async function render(view) {
  const root = deckByName(ROOT);
  const c = root ? deckCounts(root.id) : { new: 0, learn: 0, review: 0 };
  const t = today();
  const goals = { reading: 10, listening: 10, speaking: 5, writing: 5, immersion: 30, ...kv('settings', {}).goals };
  const actToday = {}; for (const a of all('activity')) if (a.day === t) actToday[a.module] = a.ms;
  const revToday = [...col.revlog.values()].filter(r => dayOf(r.id) === t);
  const newToday = revToday.filter(r => r.wasNew).length;
  const prog = stageProgress();
  let curIdx = STAGES.findIndex(s => { const p = prog[s.key]; return p.total && p.seen / p.total < 0.85; }); if (curIdx < 0) curIdx = STAGES.length - 1;
  // streak
  const days = new Set([...col.revlog.values()].map(r => dayOf(r.id))); let streak = 0; for (let d = days.has(t) ? t : t - 1; days.has(d); d--) streak++;
  // known counts
  let kKnown = 0, vKnown = 0; for (const card of col.cards.values()) if (card.ord === 0 && card.ivl >= 21) { const n = get('notes', card.nid); if (n?.mid === 'nt-kanji') kKnown++; else if (n?.mid === 'nt-vocab' || n?.mid === 'nt-mining') vKnown++; }
  const due = c.review + c.learn;
  const min = ms => Math.round((ms || 0) / 60000);
  const item = (done, label, detail, href) => `<label><input type="checkbox" disabled ${done ? 'checked' : ''}><span class="grow">${href ? `<a href="${href}">${label}</a>` : label}</span><span class="small muted">${detail}</span></label>`;
  const st = STAGES[curIdx];

  const g = await import('../game.js'); const { fox } = await import('../mascot.js');
  const me = await import('./me.js'); const { nextLesson, lessonSteps, stepsFor } = await import('./lesson.js');
  const p = g.profile(); const xpT = g.xpToday(), goal = g.dailyGoalXp(); const gs = g.streak();
  const hr = new Date().getHours(); const hello = hr < 11 ? 'おはよう' : hr < 18 ? 'こんにちは' : 'こんばんは';
  const les = nextLesson();
  // the single most useful next step
  const cont = due ? { eyebrow: 'Flashcards', title: `Review ${due} card${due === 1 ? '' : 's'}`, text: 'Your reviews are due — they take a few minutes and keep everything fresh.', href: `#/review?deck=${root.id}`, cta: 'Start review' }
    : ['new', 'kana'].includes(p.level) && (prog.kana?.seen || 0) < 20 ? { eyebrow: 'Kana', title: 'Learn hiragana', text: 'Start with the first rows of the hiragana chart, with sound and stroke order.', href: '#/kana', cta: 'Start' }
      : les ? { eyebrow: les.kind === 'scene' ? 'Real-life situation' : 'Course', title: les.title, text: `${les.intro || ''} ${lessonSteps(les) ? `(${lessonSteps(les)}/${stepsFor(les).length} steps done)` : ''}`, href: `#/lesson/${les.id}`, cta: lessonSteps(les) ? 'Continue' : 'Start lesson', photo: les.photo }
        : c.new ? { eyebrow: 'Flashcards', title: `Learn ${c.new} new cards`, text: 'New words, kanji and grammar for your level.', href: `#/review?deck=${root.id}`, cta: 'Learn' }
          : { eyebrow: 'Immersion', title: 'Watch something in Japanese', text: 'All caught up! Put on an anime or drama episode with Japanese captions.', href: '#/videos', cta: 'Open videos' };
  view.innerHTML = `
    <div class="home-head">
      <div class="home-fox">${fox(gs > 0 ? 'wave' : 'happy', 92)}</div>
      <div class="grow"><h1>${hello}${p.name ? `, ${esc(p.name)}` : ''}！</h1><p class="sub" style="margin:0">${gs ? `${gs}-day streak — keep it going!` : 'Start your streak today.'} Stage: <b>${st.name}</b> · Level ${g.levelOf().level}</p></div>
    </div>
    <a class="card hero continue" href="${cont.href}">
      <div class="grow"><div class="eyebrow light"><span>Continue</span><span>${cont.eyebrow}</span></div><h2>${cont.title}</h2><p>${cont.text}</p><span class="btn white lg">${cont.cta} →</span></div>
      <div class="continue-art">${cont.photo ? `<span class="cont-photo photo" data-photo="${esc(cont.photo)}"></span>` : fox('cheer', 150)}</div></a>
    <div class="home-grid">
      <div class="card goal-card"><div class="spread"><h3 style="margin:0">Daily goal</h3><a class="small" href="#/me">Change</a></div>
        <div class="row" style="gap:18px;margin-top:10px">${me.ring(xpT / goal, 108, 12, `<b>${xpT}</b><small>/ ${goal} XP</small>`)}<div class="grow"><div class="small muted">${xpT >= goal ? 'Goal reached today 🎉' : `${goal - xpT} XP to go`}</div>${me.weekDots()}</div></div></div>
      <div class="card"><div class="spread"><h3 style="margin:0">Daily quests</h3><a class="small" href="#/me">All</a></div>${me.questList()}</div>
      <div class="card"><div class="spread"><h3 style="margin:0">This week</h3><a class="small" href="#/me">League</a></div>${me.leagueCard(true)}</div>
    </div>
    <div class="quick">${[['#/course', '📚', 'Course'], ['#/situations', '🗾', 'Roleplay'], [root ? `#/review?deck=${root.id}` : '#/decks', '🃏', due ? `Review · ${due}` : 'Flashcards'], ['#/games', '🎮', 'Games'], ['#/speaking', '🎤', 'Speak'], ['#/videos', '🎬', 'Videos'], ['#/dictionary', '辞', 'Dictionary']]
      .map(([h, i, t]) => `<a class="quick-tile" href="${h}"><span>${i}</span>${t}</a>`).join('')}</div>
    <div class="grid two">
      <div class="card"><h3>Today's plan</h3><div class="checklist">
        ${item(due === 0, 'Flashcard reviews', due ? `${due} left` : 'done', root ? `#/review?deck=${root.id}` : '')}
        ${item(c.new === 0 || newToday >= 10, 'New cards', `${newToday} learned`, root ? `#/review?deck=${root.id}` : '')}
        ${item(min(actToday.immersion) >= goals.immersion, 'Immersion (anime / video / audio)', `${min(actToday.immersion)}/${goals.immersion} min`, '#/immersion')}
        ${item(min(actToday.reading) >= goals.reading, 'Reading', `${min(actToday.reading)}/${goals.reading} min`, '#/reader')}
        ${item(min(actToday.listening) >= goals.listening, 'Listening practice', `${min(actToday.listening)}/${goals.listening} min`, '#/listening')}
        ${item(min(actToday.speaking) >= goals.speaking, 'Speaking (shadowing)', `${min(actToday.speaking)}/${goals.speaking} min`, '#/speaking')}
        ${item(min(actToday.writing) >= goals.writing, 'Writing', `${min(actToday.writing)}/${goals.writing} min`, '#/writing')}
      </div></div>
      <div class="card"><h3>Your Japanese</h3>
        <div class="row" style="gap:26px"><div><div class="stat-big">${kKnown}</div><div class="small muted">kanji known</div></div><div><div class="stat-big">${vKnown}</div><div class="small muted">words known</div></div><div><div class="stat-big">${revToday.length}</div><div class="small muted">reviews today</div></div></div>
        <p class="small muted">"Known" = recognition card with an interval of 21+ days. Furigana can automatically disappear over kanji you know (Settings → Furigana).</p>
        ${(() => { const L = st.key === 'kana' ? 5 : +st.key.slice(1); const r = readiness(L); const w = weakItems().length; return `<div style="margin:8px 0"><div class="spread small"><span>N${L} readiness</span><b>${r.score}%</b></div><div class="bar"><span style="width:${r.score}%"></span></div><div class="small muted">${w} weak spot${w === 1 ? '' : 's'} being resurfaced</div></div>`; })()}
        <div class="row"><a class="btn sm" href="#/progress">Progress</a><a class="btn sm" href="#/stats">Statistics</a><a class="btn sm" href="#/dictionary">Dictionary</a><a class="btn sm" href="#/jlpt">Mock test</a></div></div>
    </div>
    <h2>Your path: zero → N1</h2>
    <div class="path">${STAGES.map((s, i) => {
      const p = prog[s.key]; const pct = p.total ? Math.round(100 * p.seen / p.total) : 0; const mpct = p.total ? Math.round(100 * p.mature / p.total) : 0;
      const cls = i < curIdx ? 'done' : i === curIdx ? 'cur' : '';
      const d = deckByName(s.deck);
      return `<div class="stage ${cls}"><div class="badge">${s.name}</div><div class="card ${i === curIdx ? '' : 'flat'}">
        <div class="spread"><b>${s.goal}</b>${d ? `<a class="btn sm" href="#/decks?deck=${d.id}">Deck</a>` : ''}</div>
        <div class="bar" style="margin:10px 0 4px"><span style="width:${pct}%"></span></div><div class="small muted">${pct}% introduced · ${mpct}% mature · ${p.total.toLocaleString()} cards</div>
        ${i === curIdx ? `<h3>What to do now</h3><ul>${s.todo.map(x => `<li>${x}</li>`).join('')}</ul><div class="notice"><b>Immersion at this stage:</b> ${s.immerse}</div>` : `<details><summary class="small">Plan &amp; immersion tips</summary><ul class="small">${s.todo.map(x => `<li>${x}</li>`).join('')}</ul><p class="small">${s.immerse}</p></details>`}
      </div></div>`;
    }).join('')}</div>
    <h2>How this method works</h2>
    <details class="card"><summary><b>Six habits that take you to N1</b></summary><ol>
      <li><b>Input first.</b> You acquire a language by understanding lots of it. The flashcards exist to make native content understandable sooner — they are not the goal.</li>
      <li><b>Spaced repetition daily.</b> 20–40 minutes in the 日本語 deck. Never skip reviews; lower new cards per day if reviews pile up.</li>
      <li><b>Immerse every day.</b> Watch anime/dramas with Japanese subtitles in the <a href="#/immersion">player</a>. Click unknown words, mine good sentences into cards.</li>
      <li><b>Read with support.</b> Furigana everywhere, a click-dictionary on every word, and audio on every sentence.</li>
      <li><b>Output follows input.</b> Shadow, answer prompts out loud, write a little journal. Output gets easy once you've heard enough.</li>
      <li><b>Check yourself.</b> Mock JLPT tests show what to drill next.</li>
    </ol></details>`;
  import('../photos.js').then(p => p.hydratePhotos(view));
}
