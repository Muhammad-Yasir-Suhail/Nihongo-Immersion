// Landing page for the website (first visit): what the app is, how it works, what you can do, FAQ.
// All numbers are real counts from the app's own data — no invented ratings or reviews.
import { fox, foxMark } from '../mascot.js';
import { SCENES } from '../content/scenes.js';
import { hasProfile } from '../game.js';

const isAndroid = () => !!window.NihongoApp?.android;
const phone = (inner, cls = '') => `<div class="phone ${cls}"><div class="phone-notch"></div><div class="phone-screen">${inner}</div></div>`;

const MOCK = {
  cards: phone(`<div class="m-top"><span>日本語 · N5</span><span class="m-dot">12</span></div>
    <div class="m-card"><ruby>学校<rt>がっこう</rt></ruby><div class="m-mean">school</div><div class="m-ex">毎日<b>学校</b>に行きます。</div></div>
    <div class="m-btns"><i class="r">Again</i><i class="a">Hard</i><i class="g">Good</i><i class="b">Easy</i></div>`),
  speak: phone(`<div class="m-top"><span>Accent coach</span></div><div class="m-big">はし <small>(chopsticks)</small></div>
    <svg viewBox="0 0 200 70" class="m-pitch"><polyline points="10,20 60,20 110,55 190,55" class="exp"/><polyline points="10,24 40,18 70,22 100,48 130,57 190,52" class="you"/></svg>
    <div class="m-score">92%</div><div class="m-mic">🎤</div>`),
  talk: phone(`<div class="m-top"><span>☕ カフェで</span></div>
    <div class="m-msg them">サイズはどうなさいますか。</div><div class="m-msg me">Mサイズでお願いします。</div>
    <div class="m-msg them">店内で召し上がりますか。</div><div class="m-msg me typing">持ち帰りで…</div>`),
  scenes: phone(`<div class="m-top"><span>Situations</span></div>${SCENES.slice(0, 5).map(s => `<div class="m-row"><span class="m-em" style="background:${s.color}">${s.emoji}</span><span><b>${s.jp}</b><small>${s.title}</small></span></div>`).join('')}`),
  video: phone(`<div class="m-video"><div class="m-play">▶</div><div class="m-sub"><ruby>今日<rt>きょう</rt></ruby>は<ruby>天気<rt>てんき</rt></ruby>がいいね</div></div>
    <div class="m-pop"><b>天気</b> てんき<br><small>weather</small></div><div class="m-btn">＋ Mine sentence</div>`, 'dark'),
  streak: phone(`<div class="m-flame">🔥<b>12</b><small>day streak</small></div><div class="m-week">${'MTWTFSS'.split('').map((d, i) => `<span class="${i < 5 ? 'on' : ''}">${d}</span>`).join('')}</div>
    <div class="m-league"><b>Gold league</b><div class="m-bar"><i style="width:68%"></i></div><small>132 XP to Sapphire</small></div>`),
  words: phone(`<div class="m-top"><span>Grammar · N5</span></div><div class="m-gram"><b>〜たい</b><small>want to do</small></div>
    <div class="m-ex"><ruby>日本<rt>にほん</rt></ruby>に<b>行きたい</b>です。<small>I want to go to Japan.</small><small class="ur">میں جاپان جانا چاہتا ہوں۔</small></div>`),
  play: phone(`<div class="m-top"><span>Match pairs</span><span>⏱ 41s</span></div><div class="m-match">${['水', 'fire', '火', 'tree', 'water', '木'].map((t, i) => `<i class="${i === 1 || i === 2 ? 'gone' : ''} ${/[a-z]/.test(t) ? '' : 'jpk'}">${t}</i>`).join('')}</div>`),
};

export async function render(view) {
  document.body.classList.add('landing');
  const appHref = hasProfile() ? '#/' : '#/start';
  const feature = (eyebrow, title, text, mock, href, flip) => `<section class="feature ${flip ? 'flip' : ''}">
    <div class="feature-art">${mock}</div>
    <div class="feature-copy"><div class="eyebrow">${eyebrow.map(e => `<span>${e}</span>`).join('')}</div><h2>${title}</h2><p>${text}</p><a class="link-arrow" href="${href}">Try it →</a></div></section>`;
  view.innerHTML = `
  <div class="lp">
    <header class="lp-nav"><a class="brand" href="#/welcome">${foxMark(40)}<span><b>Nihongo</b><small>Immersion</small></span></a>
      <nav><a href="#how">How it works</a><a href="#features">Features</a><a href="#faq">FAQ</a></nav>
      <a class="btn primary" href="${appHref}">${hasProfile() ? 'Open the app' : 'Start learning'}</a></header>

    <section class="lp-hero">
      <div class="lp-hero-copy">
        <h1 class="lp-title"><span>Learn</span><span>Japanese</span></h1>
        <p class="lp-tag">from your first あ to JLPT N1</p>
        <p class="lp-lead">Flashcards, real-life conversations, anime with clickable subtitles, speaking practice and games — in one app that works offline. Kitsune the fox keeps you company.</p>
        <div class="row lp-ctas"><a class="btn primary lg" href="${appHref}">Start learning — free</a><button class="btn dark lg pwa-install">📲 Install app</button>${isAndroid() ? '' : '<a class="btn dark lg" href="dist/NihongoImmersion.apk" download>⬇ Android app</a>'}</div>
        ${isAndroid() ? '' : '<p class="lp-apk-note">Phone won\'t install the APK (Samsung Auto Blocker or Play Protect)? Open this page in Chrome on the phone and tap <b>Install app</b>, or Chrome menu ⋮ → <b>Add to Home screen</b> → Install. Same app, no APK needed. On iPhone: Share → Add to Home Screen.</p>'}
      </div>
      <div class="lp-hero-art"><span class="kana-bg">あ</span><span class="kana-bg two">ヌ</span>${fox('wave', 300)}</div>
    </section>
    <div class="lp-facts">
      <div><b>2,211</b><span>JLPT kanji</span></div><div><b>8,000+</b><span>words N5–N1</span></div><div><b>150</b><span>grammar points</span></div><div><b>${SCENES.length}</b><span>real-life situations</span></div><div><b>100%</b><span>offline &amp; free</span></div>
    </div>

    <section id="how" class="lp-section">
      <div class="lp-head"><h2>How it works</h2>${fox('study', 90)}</div>
      <div class="how">
        <div class="how-step card"><div class="eyebrow"><span>Step 1</span></div><h3>Build your vocabulary</h3><p class="muted">Learn the words, kanji and grammar you will actually use, with spaced repetition that shows each card just before you forget it.</p>${MOCK.cards}</div>
        <div class="how-arrow">↘</div>
        <div class="how-step card"><div class="eyebrow"><span>Step 2</span></div><h3>Practise speaking</h3><p class="muted">Shadow native audio, see your pitch next to the real accent, and get a pronunciation score on every try.</p>${MOCK.speak}</div>
        <div class="how-arrow">↙</div>
        <div class="how-step card"><div class="eyebrow"><span>Step 3</span></div><h3>Use it in conversation</h3><p class="muted">Play your part in everyday scenes — or talk freely with an AI partner who answers back.</p>${MOCK.talk}</div>
      </div>
    </section>

    <section id="features" class="lp-section">
      <div class="lp-head center">${fox('happy', 90)}<h2>What you can do</h2></div>
      ${feature(['Real-life situations', 'Roleplay'], 'Learn by real-life situations', `${SCENES.length} everyday scenes — the café, the konbini, the train, the doctor, your first day at work. Key phrases with English and Urdu, a model conversation, a quiz, then you play your part.`, MOCK.scenes, '#/situations')}
      ${feature(['Speaking practice', 'Pitch feedback'], 'Speak from day one', 'Say each new phrase out loud and get instant feedback. The accent coach draws your pitch against the dictionary accent, mora by mora. Practise as often as you like.', MOCK.speak, '#/speaking', true)}
      ${feature(['Anime & dramas', 'Click any word'], 'Learn from real Japanese videos', 'Watch anime, dramas or YouTube with Japanese subtitles and furigana. Tap any word for its meaning and turn the line into a flashcard with audio and a screenshot.', MOCK.video, '#/immersion')}
      ${feature(['Streaks & leagues', 'Daily goal'], 'Built to keep you going', 'XP for everything you do, a daily goal, a streak with freezes for busy days, three daily quests, badges, and a weekly league against your own best weeks.', MOCK.streak, '#/me', true)}
      ${feature(['Vocabulary', 'Grammar', 'Kanji'], 'The words and grammar you need to talk', 'Every JLPT word and kanji from N5 to N1, and 150 grammar points, each with example sentences in English and Urdu, audio and furigana.', MOCK.words, '#/grammar')}
      ${feature(['Games', 'Two-minute rounds'], 'Learn like you play', 'Match pairs, ear training, particle puzzles and kanji rush — quick games built from real sentences that feed your weak spots back into review.', MOCK.play, '#/games', true)}
    </section>

    <section class="lp-section">
      <div class="lp-head"><h2>And everything else</h2></div>
      <div class="lp-tiles">
        ${[['辞', 'Dictionary', '219,000 entries, works offline'], ['験', 'JLPT mock tests', 'N5–N1 with scaled scores'], ['演', 'AI simulators', 'Job interviews, visa checks, OPI'], ['資', 'My Material', 'Learn from your own emails & PDFs'], ['音', 'Accent coach', 'Pitch accent, rhythm, っ'], ['書', 'Handwriting', 'Stroke-by-stroke checking'], ['◎', 'Weak spots', 'Mistakes come back before you forget'], ['📱', 'Kanji widget', 'On your home & lock screen (Android)']]
          .map(([i, t, d]) => `<div class="lp-tile"><span class="lp-tile-i">${i}</span><b>${t}</b><small>${d}</small></div>`).join('')}
      </div>
    </section>

    <section class="lp-section">
      <div class="lp-head"><h2>Why it works</h2>${fox('think', 90)}</div>
      <div class="grid two">
        <div class="card"><h3>📈 Remember for good</h3><p class="muted">A modern spaced-repetition scheduler (FSRS) plans every review. Anything you get wrong anywhere in the app comes back sooner.</p></div>
        <div class="card"><h3>👂 Lots of real input</h3><p class="muted">You learn a language by understanding it. Graded reading, listening and real videos with a click-dictionary make native Japanese usable early.</p></div>
        <div class="card"><h3>🗣️ Speaking from the start</h3><p class="muted">Short, low-pressure speaking tasks in every lesson — so talking to a real person later feels familiar.</p></div>
      </div>
    </section>

    <section id="faq" class="lp-section faq">
      <div class="lp-head center">${fox('happy', 80)}<h2>FAQ</h2></div>
      ${[
        ['I\'m a complete beginner — is that OK?', 'Yes. You start with hiragana and katakana and the simplest situations (greetings, introducing yourself). Furigana appears over every kanji, and everything has English (and Urdu) translations.'],
        ['How far can it take me?', 'The path goes from zero to JLPT N1: all JLPT vocabulary, kanji and grammar, graded reading, listening, and mock tests for every level. From N3 on, most of your time should go to real Japanese content, which the video player is built for.'],
        ['Can I practise speaking without a teacher?', 'Yes. Every situation has a speaking step and a roleplay; the speaking section has shadowing and a pitch-accent coach. Connect any AI (your own key, or a free model on your computer) for open conversations and graded mock interviews.'],
        ['How does review work? Will I forget what I learn?', 'Each card is scheduled to come back just before you would forget it. Mistakes in quizzes, games or lookups are tracked as weak spots and resurfaced early.'],
        ['How much time do I need each day?', 'Pick 5, 10, 15 or 20 minutes when you start. A short session every day beats a long one once a week — the streak and daily goal help with that.'],
        ['Does it work on phone and computer? Offline?', 'Yes. Use it in the browser on your computer, or install the Android app. Everything except the optional AI features works offline. Your progress stays on your device; export a backup from Settings.'],
        ['Is it free?', 'Yes. There are no ads, accounts or subscriptions. The only cost would be an AI provider, if you choose to connect one.'],
      ].map(([q, a]) => `<details class="faq-item"><summary>${q}</summary><p>${a}</p></details>`).join('')}
    </section>

    <section class="lp-cta card hero">
      <div><h2>Ten minutes a day.<br>Kitsune will remind you.</h2><p>Start with a two-minute setup and your first real-life conversation.</p><a class="btn white lg" href="${appHref}">Get started</a></div>
      <div class="lp-cta-art">${fox('cheer', 200)}</div>
    </section>

    <footer class="lp-foot"><a class="brand" href="#/welcome">${foxMark(34)}<span><b>Nihongo</b><small>Immersion</small></span></a>
      <nav><a href="${appHref}">Open the app</a>${isAndroid() ? '' : '<a href="dist/NihongoImmersion.apk" download>Android app</a>'}<a href="#/settings">Data sources &amp; licences</a></nav>
      <nav class="lp-sisters">Also free: <a href="https://zhongwen-immersion.vercel.app/">Learn Chinese</a><a href="https://hangugeo-immersion.vercel.app/">Learn Korean</a><a href="https://arabiya-immersion.vercel.app/">Learn Arabic</a></nav>
      <small class="muted">Made for learners of Japanese. Dictionary data © EDRDG (CC BY-SA), sentences from Tatoeba (CC BY).</small></footer>
  </div>`;
  view.querySelectorAll('.lp-nav nav a').forEach(a => a.onclick = e => { e.preventDefault(); view.querySelector(a.getAttribute('href'))?.scrollIntoView({ behavior: 'smooth' }); });
  return () => document.body.classList.remove('landing');
}
