# Mon voyage en français: French A1–C1

**Open it here: https://zolmol27.github.io/French-Language-A1-A2/** · Version 4.3 · [What changed in each version](CHANGELOG.md)

A roadmap of 50 French chapters, from A1 to C1. Chapters 1 to 20 (A1 and A2) are ready to study; chapters 21 to 50 (B1, B2 and C1) are planned. Each chapter has a two-page story where every word shows its English or Hungarian meaning, plus grammar, games and exercises. Everything except speaking your answers works offline. There is no account and no server.

## Start

Open the web address above, or `index.html` in this folder. The roadmap shows five métro lines:

| Line | Chapters | Status |
|---|---|---|
| **A1**, beginner | 1 to 10 | ready |
| **A2**, elementary | 11 to 20 | ready |
| **B1**, intermediate | 21 to 30 | planned |
| **B2**, upper intermediate | 31 to 40 | planned |
| **C1**, advanced | 41 to 50 | planned |

A planned station already has its title, theme, grammar and story idea, and a button that writes the prompt to build it.

The last chapter of each level (10, 20, 30, 40, 50) is a **challenge and review** chapter. It brings back characters, words and grammar from the whole level, with longer sentences, longer writing tasks and a first look at the next level.

A station with a solid ring is a ready chapter. Its ring turns green as you work through it. A dashed station is planned but not built yet. Under each line, **What you can do after A1** (or A2, B1 …) ticks off each can-do goal once every chapter that teaches it is 80% done.

Under the title, three buttons switch the view:

- **Roadmap:** the five métro lines.
- **Grammar A1–C1:** what each level adds, from beginner to advanced. Each point names the chapter that teaches it; grey ones are planned.
- **Vocabulary:** every word of every chapter, grouped by chapter, with a counter of words to learn and words you got right in a test, and a search box (accents optional). Tap a French word to hear it.

Use the **English / Magyar** switch at the top. Each language keeps its own progress, so two people can share one device.

## Folder

```
index.html            the roadmap: plan, progress, prompts
chapters/
  ch01.html           the chapter page (the same small file for every chapter)
  ch01.js             the chapter's content: story, words, grammar, exercises
shared/
  core.js             small helpers, saved data and the version number
  log.js              the problem log
  voice.js            French text to speech
  mic.js              French speech to text (the microphone)
  recorder.js         records your voice to listen back, when speech to text fails
  levels.js           the five levels: chapters, exam, listening length
  syllabus.js         the A1 and A2 checklist: grammar, word topics, can-do goals
  roadmap.js          the plan of chapters 1 to 20, and which syllabus items each covers
  plan_b1.js          checklist and plan of chapters 21 to 30
  plan_b2.js          checklist and plan of chapters 31 to 40
  plan_c1.js          checklist and plan of chapters 41 to 50
  grammar_levels.js   grammar by level, A1 to C1, for the Grammar view
  workbook.js         the engine that draws a chapter page and runs the exercises
  workbook.css        the look of all pages
  roadmap.css         the look of the roadmap
  menu.js             the roadmap page: finds the chapters, shows progress
  prompts.js          writes the prompt that builds a chapter, with its QA steps
  fonts.css           the fonts, built in so nothing is downloaded
tools/
  check.js            content checks for one chapter or all of them
  browser_test.py     plays every chapter in a real browser
  mic_test.py         tests the microphone with badly behaving browsers
  coverage.js         checks that the plan is complete and covers the whole syllabus
  plan.js             loads the plan for check.js and coverage.js
  serve.js            a local web server that also writes the problem log to a file
CHANGELOG.md          what changed in each version
```

The files in `shared/` are small modules with one job each. `core.js` makes one global, `FR`, and the others add to it: `FR.log`, `FR.voice`, `FR.mic`, `FR.recorder`. The roadmap page and the chapter pages use the same ones.

## Listening on an iPad or computer

The recordings are read by the device's own French voice, so they work offline. With two French voices installed, each speaker in a conversation gets a different voice; with one, the second speaker sounds higher. The **Slower speech** box slows everything down. To add voices on an iPad: Settings, Accessibility, Spoken Content, Voices, French. On a device with no French voice, the transcripts are shown instead.

## Using it on an iPad

An iPad can't run web pages straight from the Files app. Open https://zolmol27.github.io/French-Language-A1-A2/ in Safari and tap **Share**, then **Add to Home Screen**. Opening it from the Home Screen also stops Safari from clearing your progress after a few weeks.

To speak your answers on an iPad, turn on **Dictation** in Settings, General, Keyboard. To hear the story read aloud, install a French voice in Settings, Accessibility, Spoken Content, Voices.

## The microphone

Press **Speak**, answer the browser's question with **Allow**, and say the sentence in French. **Take your time:** it keeps listening while you think, and pauses in the middle of a sentence are fine. It ends when you have said the right sentence, or when you press the button again. After two minutes without a word the microphone turns off.

### When it doesn't work

Speech recognition is a service of the browser's maker (Google for Chrome, Apple for Safari), and it can drop out at any time. The page tries once more by itself. If that fails too, there are two ways that don't need it:

1. **Record yourself.** Press **Record myself instead** under the sentence. Press the button again when you have finished, play **My recording** and **Listen** one after the other, and press **I said it right** if they match. To always work this way, tick **Record myself and compare** at the top of the Translate tab. It works offline, and the recording is never saved or sent.
2. **Dictate with the keyboard (iPad and iPhone).** Add a French keyboard in Settings, General, Keyboard, Keyboards. Tap the answer box, switch to the French keyboard, tap its microphone key and speak. The page checks the text like a typed answer.

### When the microphone hears nothing

If both **Speak** and **Record** get nothing, no sound is reaching the browser, and reloading the page doesn't help. On a Mac:

1. Open System Settings, Sound, Input. Choose your microphone and speak: the level should move.
2. Disconnect Bluetooth headphones, and close other apps or tabs that use the microphone.
3. Quit the browser completely (Cmd+Q) and open it again.

### Permission

- **It asks every time.** On a computer, use the web address or `node tools/serve.js` rather than opening `index.html` as a file: browsers often can't remember the permission for a file. On an iPad or iPhone, Safari may ask again when you open another chapter; that is Safari's own rule. In Safari, tap the page menu next to the address, then Website Settings, and set Microphone to Allow.
- **"The microphone was not allowed this time."** The question was closed or refused. Press Speak again.
- **"The microphone is blocked for this page."** The browser has stored a "no". Change it in the browser's settings for this site.

## The problem log

If something goes wrong, open **Problem log** at the bottom of the roadmap to read, download, copy or clear the details. It keeps the last 200 events on that device. It never contains what you say or write, and nothing is sent over the internet.

To collect the log in a file on a computer (needs [Node.js](https://nodejs.org)):

```
node tools/serve.js
```

Then open http://localhost:8000. Each problem is printed in that window and added to `logs/YYYY-MM-DD.log`. The `logs/` folder is in `.gitignore`, so it never goes to git.

| Event | Meaning |
|---|---|
| `mic-error` | The browser reported a problem: `error` is its code, `ms` how long after the press, `permission` what it has stored, `again` whether the page tried once more by itself |
| `mic-no-answer` | A press on Speak ended without an answer: `sound` is how far the sound got (`audio`, `sound`, `speech`, or missing), `stopped` whether the page ended it (the button, or two minutes without a word), `resumed` how often the browser stopped by itself and was started again |
| `mic-replaced` | The recogniser got stuck and was replaced by a new one |
| `mic-start-failed` | The recogniser refused to start |
| `recorder-error` | Recording yourself or playing it back failed: `silent` means no sound arrived, `peak` is the loudest sound (0 to 128) |
| `voice-error` | Reading aloud failed |
| `script-error` | An error in the page's code, with its file and line |
| `outside-error` | An error from outside the site, usually a browser extension; the page ignores it |

## Progress

Progress is saved in the browser on that device, separately for English and Magyar. The roadmap reads a short summary that each chapter page writes. Your progress stays when you add new chapters.

Progress does not move between devices or browsers. Clearing the browser's data deletes it.

## Adding the next chapter

1. On the roadmap, open the chapter's station and press **Make the prompt to build it**. You can add a story idea, words you want, or other wishes.
2. Start a new Claude chat. Paste the prompt and attach this whole folder as a zip.
3. You get back `chNN.js` and `chNN.html`. Put them in `chapters/` and upload them to GitHub on the `main` branch; the website updates by itself. The roadmap finds them by itself, and the previous chapter shows a **Next chapter** button.

The prompt asks Claude to run the QA tools below and report the results before handing the chapter over.

To change what every future chapter contains, edit `RULES` in `shared/prompts.js`. To change a chapter's plan or a level's checklist, edit `shared/roadmap.js` and `shared/syllabus.js` (A1, A2) or `shared/plan_b1.js`, `plan_b2.js`, `plan_c1.js`, and run `node tools/coverage.js`.

## Quality checks

Run these from the folder. They need Node, and the browser test needs Python with Playwright and Chrome.

| Command | What it checks |
|---|---|
| `node tools/check.js all` | Each chapter matches its plan; two story pages of 240 to 400 words; every word has a translation; 40 new words, all used in the story and not taught before; at least 10 earlier words come back (60 in a review chapter); every grammar point appears in the story; exercise counts and formats; no sentence used twice; gender and polite marks in Hungarian; games and writing tasks are complete |
| `python3 tools/browser_test.py all` | No script errors; both languages; each printed story page fills one A4 sheet without spilling over; the answer checker and word matching rules; every tab played to full marks; iPad speech (a recogniser that never fires its end event); a phone screen with no overflow; the roadmap shows the chapter. Screenshots and PDFs go to `tools/out/` |
| `python3 tools/mic_test.py` | Speaking still works after a closed or refused permission question, a slow answer, a stuck recogniser, silence, a short drop-out or no internet; recording yourself works; one recogniser serves every answer; the log never contains what was said |
| `node tools/coverage.js` | The plan has 50 complete chapters in both languages; every grammar point, word topic and can-do goal of A1 to C1 is covered by at least one chapter |

## The tabs in each chapter

| Tab | What you do |
|---|---|
| Story | Read two A4 pages; hover or tap a word for its meaning; listen; print |
| Grammar | A rule card for each grammar point: rule, table, examples, five gaps |
| Words | Study the 40 new words, then test yourself (with the article) |
| Games | Sort words into boxes, a memory game, put a dialogue in order, spot the mistake, true or false about the story |
| Gaps | Word partners with a word bank, then new everyday sentences |
| Build | Tap the words of a sentence into the right order |
| Translate | Translate sentences by typing, speaking, or recording yourself |
| Listening (from A2) | Exam practice like the DELF A2: 3 or 4 recordings (announcements, voicemails, radio, conversations), each heard twice, with multiple-choice questions in French; the transcript opens after you answer. Then a dictation |
| Crossword | French words, English or Hungarian clues |
| Write | Short writing tasks with six words to use, which turn green as you use them, and an example answer |

Answer checking ignores capitals, punctuation and apostrophe style. Missing accents count as right, but you see the correct spelling. When an answer is wrong, the page marks which words are wrong without giving the answer away. In the Write tab, a word counts in any normal form: *tourner* counts as *tournez*, *se lever* counts as *je me lève*, and *d’abord* must appear as a whole phrase.

## Chapter file format

`chapters/ch01.js` is the reference. In short:

- `pages`: two arrays of paragraphs. Write `[French|English|Hungarian]` around a phrase that is translated as one unit. Every other word goes in `dict` as `"word":["English","Hungarian"]`. A paragraph that starts like `Lina, 20 h 15 : ` is shown as a chat message (chapter 8 uses this).
- `vocab`: 5 groups of 8 words, as `{fr, en, hu, forms, ok, note}`. `forms` lists the other forms that appear in the story, and `ok` lists other accepted answers. `quiet:true` keeps a very common word, such as être, from being underlined everywhere.
- `grammar`: rule cards as `{title, targets, text, table, examples, drill}`. `targets` are forms that must appear in the story. In a table, `*word*` shows the word in red.
- `dialogues`, `sort`, `spot` and `truefalse`: the games. The memory game uses the chapter's words by itself.
- `pairs`, `gaps`, `build`, `translate`, `fromStory` and `write`: the exercises. A gap is `___` with its answer in `a`. In `ok`, `[a/b]` means either and `(a)` means optional.
- `listening` and `dictation` (A2 chapters and up): documents with speaker lines and multiple-choice questions, and sentences to write from dictation.
- `review:true` marks a challenge and review chapter (10, 20, 30, 40, 50).
- Everything the learner reads is `{en, hu}`, or has an `en` and a `hu` field.
