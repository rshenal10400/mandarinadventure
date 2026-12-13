# 你好，中国 · Mandarin Adventures

An HSK 1 story game. Covers all 300 words of the new HSK 1 list (Nov 2025 syllabus).

## Play

Once GitHub Pages is on (Settings → Pages → Deploy from branch `main`, folder `/`), the game is at
https://rshenal10400.github.io/mandarinadventure/

`index.html` forwards there to `dist/mandarin-adventures.html`, so run `python3 tools/build.py` and commit `dist/` after editing stories.

## Layout

```
app.html                  the game (code, styles, scenes, characters); no story text
stories/index.json        story order: list of file names
stories/NN-name.json      one story each
tools/build.py            validates stories, reports HSK 1 coverage, builds dist/
tools/hsk1.txt            the 300 HSK 1 words
dist/mandarin-adventures.html   single self-contained file to share or open offline
```

## Build

```
python3 tools/build.py
```

The build fails, and names the file and node, if a story has a broken token, a question without exactly one right answer, an unknown scene, or an unknown expression.

`app.html` loads `stories/*.json` itself when the folder is served (`python3 -m http.server`, then open `/app.html`). Opened straight from disk, browsers block those files, so use the built file in `dist/`.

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
