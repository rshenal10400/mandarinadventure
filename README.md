# 你好，中国 · Mandarin Adventures

Voiced HSK 1 Mandarin story adventures: ten stories, a hundred-odd characters with their own neural voices, animated scenes, music and ambience. Covers all 300 words of the new HSK 1 list (Nov 2025 syllabus).

## Play

- **Web:** https://rshenal10400.github.io/mandarinadventure/ installs as an app (📲 on the home screen, or Share → Add to Home Screen on iPhone) and works offline.
- **Android:** download the latest `.apk` from [Releases](https://github.com/rshenal10400/mandarinadventure/releases) and open it on the phone. Everything (voices, fonts, art) is inside the app; no internet needed.

## What's in it

- **Stories:** 13 stories, 200+ chapters: adventure, comedy, spy parody, family, work, a mystery, sci-fi, an exam-day comedy, a day at a hospital, and two branching stories (Spring Festival, a blind date) with three endings each.
- **Voices:** every line and answer is recorded with Kokoro neural TTS. Each character has their own voice, and your own lines use a female or male voice (Settings). Speed 0.6×–1×, plus a 🐢 slow replay. Words light up karaoke-style as they're spoken.
- **Art and motion:** 22 layered SVG scenes (including a restaurant, home, supermarket, bookstore, cinema, hospital and park) with moving parts (lanterns, steam, water, fireworks, snow), shaded characters who blink, breathe, change expression and move their mouths with the audio, two people on stage at once (the speaker lit, the listener dimmed), your own customisable character, and cinematic chapter cards.
- **Sound:** generative pentatonic music in six moods, per-scene ambience (market, train, waves, wind and birds…), UI sounds and haptics. All of it is synthesised live, so it adds nothing to the download.
- **Learning:** tappable words with pinyin and meaning, optional tone colours, translation and listening mode; phrasebook; drills (meaning, reverse, listening, word order); the HSK 1 word grid with spaced-repetition review.
- **Question types in stories:** tap the answer, build the sentence from tiles (with one extra tile), fill the gap, or listen to audio-only answers. Each question keeps its type, so replays are consistent; turn it off in Settings.
- **Grammar cards:** 29 HSK 1 patterns (吗, 呢, 了, 的, 不/没, measure words, 是…的, 太…了…). A 📘 chip under a line opens the pattern it uses, with real examples from the stories.
- **Mock HSK 1 test:** 20 listening + 20 reading questions, scored out of 200 (120 passes), timed, each recording played twice, pinyin shown like the real HSK 1 paper. Built fresh from story lines every time, with a review of your mistakes.
- **Tone mirror:** 🎤 on any line: record yourself and see your pitch curve over the voice's, with a score. Works offline (pitch tracking runs on the device).
- **Motivation:** daily streak and XP goal, three daily quests, levels that unlock items for your character, 18 achievements, and a daily reminder in the Android app.
- **Backup:** Settings → Backup & restore copies all progress as a code or file, to move between the app and the website.

## Layout

```
src/index.html, src/css/app.css    page shell and styles
src/js/*.js                        core, scenes, chars, audio, words, grammar, quests, practice, game, exam, speak, menus, platform, boot
stories/index.json, NN-name.json   the stories (story order + one file each)
audio/*.mp3, audio/index.json      recorded voices (made by tools/gen_voices.py)
fonts/                             font subsets (made by tools/make_fonts.py)
tools/build.py                     checks stories, reports coverage, builds index.html + sw.js + www/
tools/gen_voices.py, voices.json   records voices; voices.json is the cast (who speaks with which voice)
tools/hsk1.tsv                     the 300 HSK 1 words: word, pinyin, meaning
android/, capacitor.config.json    the Android app (Capacitor)
.github/workflows/android.yml      on every push: records new voices, rebuilds, plays every story, commits, builds the APK
tools/playtest.py                  plays every story and opens every tool in headless Chromium
index.html, sw.js                  BUILT: don't edit by hand; commit them after building
```

## Build

```
python3 tools/build.py                      # website: index.html, sw.js; Android web assets: www/
python3 -m http.server                      # then open http://localhost:8000
```

The build stops with the file and node if a story has a broken token, a question without exactly one right answer, an unknown scene or expression, or a condition on a flag no choice sets. It also reports HSK 1 coverage, story lines that have no voice recording yet, and characters missing from the bundled fonts.

### After adding or editing stories

1. **Voices:** `pip install sherpa-onnx numpy`, download [kokoro-multi-lang-v1_1](https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/kokoro-multi-lang-v1_1.tar.bz2), then `python3 tools/gen_voices.py --model path/to/kokoro-multi-lang-v1_1`. Only new or changed lines are recorded. Give new characters a voice in `tools/voices.json` (`cast`); otherwise they get one by their emoji.
2. **Fonts** (only if new characters appear, and the build says so): see the top of `tools/make_fonts.py`.
3. `python3 tools/build.py`, then `python3 tools/playtest.py`, then commit. Pushing to `main` updates the website and builds a new APK.

**Or let GitHub do it:** edit or add a story file on GitHub (add new files to `stories/index.json`, and new characters to `tools/voices.json`). On push, the workflow records voices for new lines, rebuilds `index.html`, plays every story in a headless browser, commits the voices and build back to `main`, and then builds the APK. If a story is broken or the playtest fails, nothing is released; the run's log says why, and its `playtest-screenshots` artifact shows the screens.

## Android app

Built by GitHub Actions with Capacitor (`.github/workflows/android.yml`). The app asks for the microphone the first time you use the tone mirror, and for notifications when you turn on the daily reminder. To build locally: Node 24, JDK 21, Android SDK, then `npm ci && npm run android:apk`.

**Signing:** no key is stored in the repo. `tools/apk_key.py` rebuilds the same signing key on every run from one secret, so new APKs install as updates and keep progress. Add it once: repo **Settings → Secrets and variables → Actions → New repository secret**, name `APK_KEY_SEED`, value: any long random phrase (keep a copy somewhere safe; a new phrase means a new key, and phones would need to uninstall first). Without the secret, each build gets a throwaway key and says so in its release notes.

## Story format

```json
{ "title": "…", "zh": "中文标题", "tag": "Mystery", "mood": "mystery", "emoji": "🐈", "player": "🧑‍🎓", "nodes": [ … ] }
```

`mood` picks the music: calm, playful, mystery, festive, scifi or spy. Each node is one of:

| Node | Fields |
|---|---|
| Chapter start | `"q": "Chapter 1 · Title"`, `"bg": "school"`, `"nar": "…"` |
| Narration | `"nar": "…"` |
| Dialogue | `"who": "Lìli"`, `"av": "👧"`, `"w": "tokens"`, `"en": "English"`, optional `"ex"` |
| Question | `"ask": "…"`, `"c": [["tokens", "English", 1], ["tokens", "English", 0], …]` |
| Choice (no wrong answer) | `"ask": "…"`, `"pick": [["tokens", "English", "flag", points], …]`. Picking sets the flag and adds the points. |
| Conditional | add `"if": "flag"`, `"!flag"`, `"pts>=7"`, `"pts<4"`, or combine with `&` (`"pts>=4&pts<7"`). On a chapter (`q`) node it hides the whole chapter. |
| Ending | a conditional chapter with `"ending": "Name"`. The end screen shows which ending and how many were found. |

- **Tokens:** `汉字|pinyin|gloss` joined by `;`, e.g. `我|wǒ|I;去|qù|go;酒店。|jiǔ diàn.|hotel`. Add ★ to a gloss for words outside HSK 1.
- **Picture-only answers:** leave the tokens empty (`["", "10 yuan", 1]`).
- **Player's name:** `{n}` anywhere becomes the name the player typed (recordings skip the name).
- **Scenes (`bg`):** title, air, taxi, street, tea, hutong, station, train, pier, mountain, school, snow, office, fireworks, hotel, restaurant, home, supermarket, bookstore, cinema, hospital, park (`src/js/scenes.js`). Weather on top: `"fx": "rain"` (also snow, ember, mote).
- **Expression (`ex`):** neutral, happy, surprised or angry. If left out, it's guessed from the English line (`?!` → surprised, `!` → happy).

## Characters

A character's look comes from the `WHO` table (by name) in `src/js/chars.js`, falling back to `AVS` (by emoji). Emojis in neither table (animals, ghosts, phones) show as emoji. Example: `'Lìli': {h:'pigtails', kid:1, sh:'#e46a8f'}`.

| Option | Values |
|---|---|
| Hair `h` | short, long, bob, bun, ponytail, pigtails, curly, messy, bald |
| Hat `hat` | cap, chef, straw, helmet |
| Accessories `acc` | glasses, sunglasses, beard, mustache, headphones, flower, veil, tie, bowtie, coat, apron, scarf, sick |
| Colours | `sh` shirt, `hc` hair, `hatc` hat, `skin`, `iris` |
| Child | `kid: 1` |

## Credits

Voices: [Kokoro](https://huggingface.co/hexgrad/Kokoro-82M) multi-lang v1.1 via [sherpa-onnx](https://github.com/k2-fsa/sherpa-onnx) (Apache-2.0). Fonts: Noto Sans SC and Ma Shan Zheng (SIL Open Font License). App shell: Capacitor (MIT).
