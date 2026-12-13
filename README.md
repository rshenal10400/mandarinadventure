# 你好，中国 · Mandarin Adventures

An HSK 1 story game. Covers all 300 words of the new HSK 1 list (Nov 2025 syllabus).

## Play

https://rshenal10400.github.io/mandarinadventure/ (GitHub Pages, `main` branch, root folder).
It installs as a phone/desktop app (📲 Install app on the title screen, or Share → Add to Home Screen on iPhone) and works offline.

## Layout

```
app.html                 the game source (code, styles, scenes, characters); no story text
stories/index.json       story order
stories/NN-name.json     one story each
tools/hsk1.tsv           the 300 HSK 1 words: word, pinyin, meaning (official order)
tools/build.py           validates, reports coverage, builds index.html + sw.js
tools/sw.template.js     offline service worker source
index.html, sw.js        BUILT: don't edit by hand; commit them after building
manifest.webmanifest, icons/   app install metadata
```

## Learning features

- **HSK 1 word grid:** all 300 words in official order, coloured by status (not met → met → learning → known → mastered). Tap a word to hear it and see its meaning and review history.
- **Spaced repetition:** a word is "met" when it appears in dialogue or in an answer option. 🧠 Review shows due words (meaning, listening, reverse). Right answers move a word up a box (1, 2, 4, 7, 15, 30 days); a wrong answer brings it back in 10 minutes.
- **Branching stories:** choices, conditional scenes and multiple endings (see *Spring Festival Countdown*). Retrying a chapter rolls back its choices.
- **Daily streak:** any XP earned in a day keeps the streak 🔥. Daily goal is 50 XP (story answer +10, practice or review +5).

Progress is stored in the browser (localStorage), per device.

## Build

```
python3 tools/build.py
```

The build fails, and names the file and node, if a story has a broken token, a question without exactly one right answer, an unknown scene, or an unknown expression. Each build gives `sw.js` a new cache version, so installed copies pick up the update.

For quick edits, serve the folder (`python3 -m http.server`) and open `/app.html`: it loads `stories/*.json` and `tools/hsk1.tsv` directly.

## Story format

```json
{ "title": "…", "emoji": "🐈", "player": "🧑‍🎓", "nodes": [ … ] }
```

Each node is one of:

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
- **Player's name:** `{n}` anywhere becomes the name the player typed.
- **Scenes (`bg`):** air, taxi, street, title, tea, hutong, station, train, pier, mountain, hotel, school, snow, office.
- **Expression (`ex`):** neutral, happy, surprised or angry. If left out, it's guessed from the English line (`?!` → surprised, `!` → happy).

## Characters

A character's look comes from the `WHO` table (by name) in `app.html`, falling back to the `AVS` table (by emoji). Emojis not in either table, such as animals, ghosts and phones, show as plain emoji. To give a new person a fixed look, add their name to `WHO`, for example:

```js
'Lìli': {h:'pigtails', kid:1, sh:'#e46a8f'}
```

| Option | Values |
|---|---|
| Hair `h` | short, long, bob, bun, ponytail, pigtails, curly, messy, bald |
| Hat `hat` | cap, chef, straw, helmet |
| Accessories `acc` | glasses, sunglasses, beard, mustache, headphones, flower, veil, tie, bowtie, coat, apron, scarf, sick |
| Colours | `sh` shirt, `hc` hair, `hatc` hat |
| Child | `kid: 1` |

## Practice drills

The phrasebook offers five modes, built from phrases you've answered plus dialogue lines you've heard:

- Mixed
- Meaning (中 → EN)
- Reverse (EN → 中)
- Listening (audio only)
- Word order (tap the shuffled words back into order; lines of 2–7 words)
