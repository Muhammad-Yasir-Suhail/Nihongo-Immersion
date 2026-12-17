# Nihongo Immersion

A self-contained Japanese learning system that takes you from zero to JLPT N1. It combines an Anki-style spaced-repetition engine, premade decks, an anime/video immersion player, a full dictionary, and practice for reading, listening, speaking and writing. Furigana appears over every kanji.

<!-- top -->
<p align="center"><img src="docs/screenshots/01-welcome.jpg" alt="Nihongo Immersion home page" width="860"></p>

<p align="center"><b><a href="https://nihongo-immersion.vercel.app">🌐 Open the website</a></b> &nbsp;·&nbsp; <b><a href="dist/NihongoImmersion.apk">⬇ Download the Android app (APK)</a></b> &nbsp;·&nbsp; <a href="#running-it">Run the website</a> &nbsp;·&nbsp; <a href="#whats-inside">All features</a></p>

## Highlights

- **From zero to N1:** about 33,000 premade flashcards (kana, 2,211 kanji, 8,000+ words, 150 grammar points, listening and shadowing) on an FSRS spaced-repetition engine that replaces Anki.
- **Anime, dramas and all of YouTube Japan** with tappable subtitles: furigana and romaji over every word, an English line under it, and a dictionary on every tap.
- **14 real-life situations** (café, konbini, trains, doctor…) with phrases, a model conversation, a speaking step and a roleplay.
- **Speaking:** shadowing with a score and an Accent Coach that plots your pitch against the dictionary accent.
- **Games, streaks, XP and a weekly league**, with Kitsune the fox as your guide.
- **A kanji widget for Android** that shows a new kanji every time you unlock your phone.
- **Every video has subtitles.** The app uses the channel's Japanese subtitles, YouTube's automatic ones, or YouTube's auto-translation into Japanese, and hides videos that have no subtitles at all.
- **No account and no sign-in.** YouTube plays through youtube-nocookie.com and the app sends no cookies. Your progress stays on your own device.
- **Free, and works offline** (except YouTube and the optional AI features).

## Screenshots

| | |
|---|---|
| <img src="docs/screenshots/02-home.jpg" alt="Home: your daily goal, quests and league"><br>**Home: your daily goal, quests and league** | <img src="docs/screenshots/04-course.jpg" alt="The course: short lessons in order"><br>**The course: short lessons in order** |
| <img src="docs/screenshots/06-situation.jpg" alt="Real-life situations with audio"><br>**Real-life situations with audio** | <img src="docs/screenshots/14-video-subtitles.jpg" alt="YouTube Japan with tappable subtitles (furigana and romaji)"><br>**YouTube Japan with tappable subtitles (furigana and romaji)** |
| <img src="docs/screenshots/07-script.jpg" alt="Kana"><br>**Kana** | <img src="docs/screenshots/08-characters.jpg" alt="Kanji by level"><br>**Kanji by level** |
| <img src="docs/screenshots/09-grammar.jpg" alt="Grammar with examples"><br>**Grammar with examples** | <img src="docs/screenshots/10-flashcards.jpg" alt="Flashcard decks (FSRS spaced repetition)"><br>**Flashcard decks (FSRS spaced repetition)** |
| <img src="docs/screenshots/11-games.jpg" alt="Games"><br>**Games** | <img src="docs/screenshots/12-speaking.jpg" alt="Speaking and shadowing"><br>**Speaking and shadowing** |

**On a phone** (the same app, also as the Android APK):

<p align="center"><img src="docs/screenshots/20-phone-home.jpg" alt="Home on a phone" width="200"> <img src="docs/screenshots/21-phone-situation.jpg" alt="A situation on a phone" width="200"> <img src="docs/screenshots/22-phone-video.jpg" alt="A video with subtitles on a phone" width="200"> <img src="docs/screenshots/23-phone-flashcards.jpg" alt="Flashcards on a phone" width="200"></p>

<sub>Video thumbnails and frames are blurred in these screenshots; they belong to their channels.</sub>
<!-- /top -->

## Running it

**Hosted version:** https://nihongo-immersion.vercel.app works in any browser with nothing to install. On the hosted site YouTube doesn't let the app read subtitles, so videos show YouTube's own captions in the player; tappable subtitles need the Android app or the version below that runs on your computer.

Requires [Node.js](https://nodejs.org) (any recent version). No install step and no internet needed after setup.

- **Windows:** double-click `start.bat`
- **Any OS:** `node tools/serve.mjs` then open http://localhost:8642

The first visit shows a short introduction and a two-minute setup (your goal, level and daily goal). After that the app builds your decks (about 33,000 cards), which takes 10–30 seconds. The introduction stays available under **About this app**.

Use **Chrome or Edge**. They give the best Japanese text-to-speech, and their speech recognition is used for the speaking exercises.

## Android app

`dist/NihongoImmersion.apk` is the whole app for Android 8 or newer, working offline. It also adds a **kanji widget**.

**Installing:** copy the APK to your phone and open it. Android will ask you to allow installing apps from that source (for example from Files or Chrome). The first launch builds the decks, which takes about a minute.

**If the phone blocks the APK** (Samsung *Auto Blocker*, or Google Play Protect saying it is from an unknown developer): those protections only allow apps from Google Play or the Galaxy Store, so a downloaded APK can't get past them. Install the website as an app instead. Open https://nihongo-immersion.vercel.app in Chrome on the phone and tap **📲 Install app** (or Chrome menu ⋮ → *Add to Home screen* → *Install*). It gets its own icon, opens full-screen and works offline. On iPhone, use Safari: Share → *Add to Home Screen*. If you still want the APK, the phone's owner can turn Auto Blocker off for a moment in *Settings → Security and privacy → Auto Blocker*, install it, then turn it back on.

**Kanji widget:** long-press the home screen → Widgets → Nihongo Immersion → **Kanji card**. You can also open the app's Settings → *Kanji widget & lock screen* → *Add the kanji card to my home screen*.

- Choose the JLPT level: N5, N4, N3, N2 or N1. Kanji come in order of frequency, and the widget remembers where you are.
- It shows the kanji, its readings in kana and romaji, its meaning and an easy example word.
- 🔊 speaks the readings and the word. ▶| moves to the next kanji. Tapping the kanji opens its page in the app.
- **Next kanji every time you unlock** (on by default). Each unlock moves every widget and the lock-screen card to the next kanji.
- **On the lock screen:**
  - A kanji card appears on the lock screen with 🔊 Listen and Next buttons. It works on every phone.
  - Optionally, the kanji can also be drawn as your lock-screen wallpaper, updated on every unlock. This replaces your current lock-screen wallpaper.
  - If your phone supports widgets on the lock screen, the Kanji card widget can be placed there too.
- For the voice, the phone needs a Japanese text-to-speech voice: Settings → System → Languages → Text-to-speech → Speech Services by Google → install Japanese.

**Differences from the desktop version:**
- Voice uses Android's text-to-speech, and speech recognition uses the phone's recogniser (Google's, on most phones).
- Backups are saved through Android's "Save as" screen.
- AI requests go straight from the phone, so a model on your PC works too. Use its network address, for example `http://192.168.1.20:11434/v1` for Ollama started with `OLLAMA_HOST=0.0.0.0`.

**Building the APK** (Windows):

```
powershell -ExecutionPolicy Bypass -File android\build-apk.ps1
```

- **Requirements:** JDK 17 (in `%USERPROFILE%\.jdks`), the Android SDK (platform 34 and build-tools 34) and Gradle 8.7 (in `%USERPROFILE%\.gradle-dist`).
- **What the script does:** it regenerates the widget data (`tools/build-widget-data.mjs`), copies the web app into the APK, and signs it with the key in `android/keystore/`.
- **The signing key:** the script creates that key the first time it runs. Back it up and keep it private. Updates installed over the app must be signed with the same key.

## What's inside

| Area | Features |
|---|---|
| **SRS (Anki replacement)** | FSRS-5 scheduler, decks and subdecks, deck option presets (limits, learning steps, desired retention, max interval, leeches, bury siblings), custom study, filtered decks, card browser with Anki search syntax, note types with editable templates (incl. cloze, type-in, furigana and TTS filters), add/edit notes, images, flags, mark, suspend, bury, undo, CSV import/export, full backup/restore, statistics (forecast, heatmap, retention, intervals, hourly, buttons) |
| **Premade decks** | Hiragana and katakana (recognition + handwriting); ~2,200 kanji N5–N1 (meaning/reading + handwriting); ~8,000 JLPT vocabulary words (recognition, listening, production); 150 grammar points; 1,500 listening sentences; 1,500 shadowing sentences. New cards arrive in curriculum order. |
| **Kana** | Charts, stroke-order animation, handwriting checker, reading and listening quizzes, rules |
| **Kanji** | Explorer by JLPT level, stroke animation, components, readings, words, example sentences, handwriting practice |
| **Vocabulary / Grammar** | JLPT lists with status, quizzes; grammar reference with explanations and audio examples |
| **Reading** | Graded passages N5–N1 with comprehension questions, sentence reading, a reader for any pasted text or .txt/.srt file, read-aloud, unknown-word highlighting |
| **Listening** | Dictation, comprehension, sound discrimination (long vowels, っ, voicing), speed control |
| **Speaking** | Shadowing with recording and automatic pronunciation score, conversation prompts with model answers, pronunciation guide |
| **Writing** | Kanji handwriting with stroke-by-stroke checking, translation drills, journal with furigana preview |
| **Anime, Dramas & YouTube Japan** | Live feeds of anime, dramas, variety, travel, J-pop and learner videos, Shorts, and a full **YouTube Japan** section (search, channels, history). Subtitles are tappable, with furigana, romaji and an English line. The app uses the channel's Japanese subtitles, YouTube's automatic ones or YouTube's auto-translation, and hides videos that have none. No account or sign-in. |
| **Immersion player** | Local video/audio or YouTube with Japanese subtitles (.srt/.ass/.vtt), furigana subtitles, click-to-lookup, blur/hide modes, auto-pause, line loop, offset, English secondary subtitles, comprehension estimate. Sentence mining creates cards with a screenshot and an audio clip. Watch time is logged. |
| **Dictionary** | JMdict (219,000 entries): search in English, romaji, kana or kanji, deinflection, sentence breakdown, kanji panel, example sentences, mark as known |
| **JLPT** | Mock tests N5–N1 (vocabulary, kanji, grammar, reading, listening) with scaled scores, plus practice for each section |
| **Path** | Daily plan, stage-by-stage roadmap with progress, immersion advice for each level |
| **Real-life situations** | 14 everyday scenes (greetings, introducing yourself, café, restaurant, konbini, clothes shopping, directions, trains, hotel, doctor, making plans, first day at work, phone calls, small talk). Each has 8 key phrases with English and Urdu, a model conversation, a quiz, a "say it" speaking step and a roleplay where you play your part. With AI on, a free conversation with the scene's character. |
| **Games** | Match pairs (kanji ↔ meaning), Ear training (hear a word, pick the meaning), Particle pop (real sentences with a missing particle) and Kanji rush (60-second readings), for N5–N1. Mistakes feed Weak Spots. |
| **Streaks, XP & league** | XP for reviews, lessons, exercises, games and study time; levels; a daily goal ring; a streak with automatic freezes; three daily quests; 15 badges; and a weekly league (Bronze → Diamond) measured against your own past weeks. |
| **Look & feel** | Warm, card-based design with Kitsune the fox as a guide, a landing page and onboarding on first visit, a bottom tab bar on phones (Home · Learn · Practice · Watch · Me), light and dark mode. |
| **Progress & Weak Spots** | Every word, grammar point, kanji and kana you miss in any exercise, quiz, test or lookup is tracked. Weak items are tagged, pulled back into today's reviews, and collected in the `⚠ Weak Spots` filtered deck (rebuilt daily, higher target retention). Shows a fluency readiness score per JLPT level and how many cards are about to be forgotten. |
| **Accent Coach** | Records you and plots your pitch against the dictionary accent pattern (Kanjium data) mora by mora. Scores pitch, rhythm and っ pauses, shows what the recogniser heard, and gives mouth-placement tips. Minimal pairs, comparison with mined native clips, and a guide. |
| **My Material** | Paste text or upload .txt, .pdf, .eml, .srt, .vtt, .html or .md (emails, contracts, transcripts). Offline it extracts vocabulary and grammar, breaks down each sentence and builds shadowing, dictation and listening drills. With an AI key it also gives English/Urdu summaries and translations, phrases and a roleplay. One click turns it into cards. |
| **Simulators** | Voice roleplays: job interview, visa screening, caregiver interview, clinic visit, business pitch, OPI-style speaking test, or a roleplay built from your own material. The examiner interrupts long answers, reacts to silence, asks follow-ups and grades you on a rubric including fillers, pace and politeness. Works offline with scripted questions; an AI key makes it adaptive. |

**AI features (optional):** choose any AI under **Settings → AI**. Everything else works without it.

- **Cloud, with your own API key:** Anthropic (Claude), OpenAI, Google Gemini, OpenRouter (one key for hundreds of models), Groq, DeepSeek or Mistral.
- **A model on your own computer (free, private):** Ollama, LM Studio, or any server with an OpenAI-compatible API (llama.cpp `llama-server`, Jan, vLLM, LocalAI, KoboldCpp…). Start the server, press **Load models**, pick one and press **Test connection**.
- **Other cloud services** with an OpenAI-compatible API also work through "Other server": enter their base URL and key.

Keys are stored only in your browser and sent only to the provider you choose. Requests go through the app's own local server (`start.bat`), so no CORS setup is needed, even for local models. Bigger models give better Japanese corrections. Small local models (under about 7B parameters) often make mistakes. Reading scanned PDFs directly needs Claude. With other providers, paste the text or attach page screenshots, which needs a model that accepts images.

Every Japanese text box converts romaji to kana as you type.

## Example sentences and Urdu translations

- **Grammar:** every grammar point has two example sentences in Japanese (with furigana and audio), English and Urdu.
- **Vocabulary:** words have an example sentence chosen from Tatoeba. Hand-written sentences fill gaps in `tools/urdu/authored.tsv`.
- **Urdu:** written for every vocabulary sentence from N5 to N1 (about 7,700 translations). Existing collections pick it up automatically on the next launch.
- **Adding or fixing Urdu:**
  1. Translate the lines in `tools/urdu/todo-nX.tsv` into `tools/urdu/ur-nX.txt` (format: `line-number<TAB>Urdu`).
  2. Run `node tools/urdu/merge.mjs X`.
  3. Run `node tools/build-sentences.mjs` to rebuild `data/urdu.json`.

## Your data

Everything is stored in your browser (IndexedDB) on this computer. Use **Settings → Export backup** regularly, since clearing browser data erases your progress.

## Rebuilding the data (optional)

The `data/` folder is already built. To refresh it from the latest upstream sources:

```
node tools/fetch-data.mjs
node --max-old-space-size=6000 tools/build-data.mjs
```

## Limitations

- **Pitch accent:** the Accent Coach checks the pitch pattern from your recording. It cannot see your mouth, so mouth placement is given as tips rather than measured.
- **Speech recognition:** uses the browser's online service (Chrome/Edge only).
- **AI features:** need either a cloud API key (billed to you by that provider) or a local model running on your computer. Quality depends on the model you choose.
- **YouTube in My Material:** paste the transcript; videos aren't downloaded.
- **Text-to-speech:** quality depends on the Japanese voices installed in your operating system or browser.
- **YouTube:** clips can't be screenshotted or recorded for mining (the sentence and word still are). Videos with no subtitles in any language are hidden from the lists; for those, load a subtitle file in the Subtitle player.
- **JLPT levels:** unofficial estimates. The JLPT hasn't published official lists since 2010.
- **Mock tests:** a practice approximation, not official past papers.

## Licences of bundled data

- JMdict and KANJIDIC2: © EDRDG, CC BY-SA 4.0
- Example sentences: Tatoeba, CC BY 2.0 FR
- Stroke order: KanjiVG, CC BY-SA 3.0
- JLPT vocabulary: Jonathan Waller, CC BY, via yomitan-jlpt-vocab (CC BY-SA 4.0)
- Kanji levels: kanji-data (MIT)
- Pitch accent: Kanjium, CC BY-SA 4.0
- pdf.js: Apache 2.0
- Anthropic TypeScript SDK: MIT
- kuromoji.js: Apache 2.0
- WanaKana: MIT

The grammar explanations, reading passages and prompts are original to this project.
