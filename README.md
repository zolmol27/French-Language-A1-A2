# Mon voyage en français: French A1–C1

**Open it here: https://zolmol27.github.io/French-Language-A1-A2/** · Version 7.0 · [What changed in each version](CHANGELOG.md)

A roadmap of 50 French chapters, from A1 to C1. All 50 are ready to study. B2 and C1 are built around work: interviews, projects, meetings, negotiations and formal writing. Each chapter has a two-page story where every word shows its English or Hungarian meaning, plus grammar, games and exercises. Everything works offline except speaking your answers, which needs the internet. There is no account and no server.

## Start

Open the web address above, or `index.html` in this folder. The roadmap shows five métro lines:

| Line | Chapters | Status |
|---|---|---|
| **A1**, beginner | 1 to 10 | ready |
| **A2**, elementary | 11 to 20 | ready |
| **B1**, intermediate | 21 to 30 | ready |
| **B2**, upper intermediate | 31 to 40 | ready |
| **C1**, advanced | 41 to 50 | ready |

The last chapter of each level (10, 20, 30, 40, 50) is a **challenge and review** chapter. It brings back characters, words and grammar from the whole level, with longer sentences, longer writing tasks and a first look at the next level.

The ring of a station turns green as you work through its chapter. Under each line, **What you can do after A1** (or A2, B1 …) ticks off each can-do goal once every chapter that teaches it is 80% done.

Under the title, four buttons switch the view:

- **Roadmap:** the five métro lines.
- **Grammar A1–C1:** what each level adds, from beginner to advanced. Each point names the chapter that teaches it.
- **Vocabulary:** every word of every chapter, grouped by chapter, with a counter of words to learn and words you got right in a test, and a search box (accents optional). Tap a French word to hear it.
- **Microphone test:** finds out why speaking doesn't work on this device.

Use the **English / Magyar** switch at the top. Each language keeps its own progress, so two people can share one device.

The **sun and the moon** next to it switch between day and night. The page starts the way your device is set and remembers your choice. Printed pages are always black on white.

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
  platform.js         which device and browser this is
  net.js              is there an internet connection?
  mic.js              French speech to text, with the browser's own online service
  transcript.js       joins the pieces of text the browser sends into one answer
  recorder.js         records your voice to listen back, without speech to text
  speaking.js         the Speak and Record buttons of a chapter page
  speech_text.js      everything the site says about speaking, English and Hungarian
  speech_check.js     the microphone test on the roadmap page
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
  answers.js          compares an answer with the right one, and finds a word in a text
  theme.js            day and night: the sun and the moon
  talk.js             the Talk tab: speaking freely, with steps, words and a model
  prompts.js          writes the prompt that builds a chapter, with its QA steps
  fonts.css           the fonts, built in so nothing is downloaded
tools/
  test.js             one command for all tests: start here
  check.js            content checks for one chapter or all of them
  site_test.py        one small test for each feature, on a sample chapter
  browser_test.py     plays every chapter in a real browser
  speech_test.py      tests speaking with eight simulated devices on bad days
  testkit.py          what the three browser tests share: devices, pages, reports
  fake_speech.js      a pretend microphone and voice for the browser tests
  speech_unit_test.js tests the speech modules that need no browser
  answers_test.js     tests the answer checking and word matching
  pages.js            writes the page (chNN.html) of every chapter, stamped with the version
  coverage.js         checks that the plan is complete and covers the whole syllabus
  plan.js             loads the plan for check.js and coverage.js
  serve.js            a local web server that also writes the problem log to a file
CHANGELOG.md          what changed in each version
```

The files in `shared/` are small modules with one job each. `core.js` makes one global, `FR`, and the others add to it: `FR.log`, `FR.voice`, `FR.mic`, `FR.recorder`, `FR.speaking`. The roadmap page and the chapter pages use the same ones.

## Listening on an iPad or computer

The recordings are read by the device's own French voice, so they work offline. With two French voices installed, each speaker in a conversation gets a different voice; with one, the second speaker sounds higher. The **Slower speech** box slows everything down. To add voices on an iPad: Settings, Accessibility, Spoken Content, Voices, French. On a device with no French voice, the transcripts are shown instead.

## Using it on an iPad

An iPad can't run web pages straight from the Files app. Open https://zolmol27.github.io/French-Language-A1-A2/ in Safari and tap **Share**, then **Add to Home Screen**. Opening it from the Home Screen also stops Safari from clearing your progress after a few weeks.

To speak your answers on an iPad, turn on **Dictation** in Settings, General, Keyboard. To hear the story read aloud, install a French voice in Settings, Accessibility, Spoken Content, Voices.

## Speaking

**Speaking needs the internet.** Your browser's own speech service (Google for Chrome, Apple for Safari and for every browser on an iPad or iPhone) turns your voice into words, and the page checks them. The page says so above the sentences and tells you when you are offline. All other exercises work without internet.

Press **Speak**, answer the browser's question with **Allow**, and say the sentence in French. **Take your time:** it keeps listening while you think, and pauses in the middle of a sentence are fine. It ends when you have said the right sentence, or when you press the button again. After two minutes without a word the microphone turns off.

| Device | Browser |
|---|---|
| iPad, iPhone | Safari or Chrome. Turn on **Dictation** in Settings, General, Keyboard |
| Mac | Safari (turn on **Dictation** in System Settings, Keyboard) or Chrome |
| Windows, Chromebook | Chrome or Edge |
| Android | Chrome |
| A browser without speech recognition, such as Firefox | The button becomes **Record** |

### If it doesn't work: the microphone test

Press **Test my microphone** next to the sentences, or open the **Microphone test** button at the top of the roadmap. It checks the browser, the internet, the microphone and the speech recognition one after the other, and says in one sentence what is wrong and what to do. It takes about a minute.

### Without speech recognition

1. **Record yourself.** Press **Record myself instead** under the sentence. Press the button again when you have finished, play **My recording** and **Listen** one after the other, and press **I said it right** if they match. To always work this way, tick **Record myself and compare** at the top of the Translate tab. It works offline, and the recording is never saved or sent.
2. **Dictate with the keyboard (iPad and iPhone).** Add a French keyboard in Settings, General, Keyboard, Keyboards. Tap the answer box, switch to the French keyboard, tap its microphone key and speak. The page checks the text like a typed answer.

### Permission

- **It asks every time.** On a computer, use the web address or `node tools/serve.js` rather than opening `index.html` as a file: browsers often can't remember the permission for a file. On an iPad or iPhone, Safari may ask again when you open another chapter; that is Safari's own rule. In Safari, tap the page menu next to the address, then Website Settings, and set Microphone to Allow.
- **"The microphone was not allowed this time."** The question was closed or refused. Press Speak again.
- **"The microphone is blocked for this website."** The browser has stored a "no". The message says where to change it on your device.

## The problem log

If something goes wrong, open **Problem log** at the bottom of the roadmap to read, download, copy or clear the details. It keeps the last 200 events on that device. It never contains what you say or write, and nothing is sent over the internet.

To collect the log in a file on a computer (needs [Node.js](https://nodejs.org)):

```
node tools/serve.js
```

Then open http://localhost:8000. Each problem is printed in that window and added to `logs/YYYY-MM-DD.log`. The `logs/` folder is in `.gitignore`, so it never goes to git.

Each line carries `v`, the version it was written by. The summary above the log on the roadmap page shows only the problems of the version you use now, says in words what each one means, and marks a speaking problem as solved once speaking has worked again. Lines from earlier versions and notes are counted separately.

| Event | Meaning |
|---|---|
| `mic-error` | The browser reported a problem: `error` is its code, `ms` how long after the press, `on` whether it was already listening, `permission` what the browser has stored about the microphone |
| `mic-answer` | How a press on Speak ended: `result` (`words`, `no words`, `left` or an error), `words` how many words were recognised (never which ones), and how the browser behaved on the way |
| `mic-replaced` | The recogniser was replaced by a new one; `why` gives the reason |
| `speech-check` | The result of the microphone test: device, browser, and which of the four steps worked |
| `recorder-error` | Recording yourself or playing it back failed: `error` says how, `level` is the loudest sound (0 to 1), `parts` how many pieces of sound arrived |
| `recorder-backup` | The browser's recorder gave no sound, so the page used the raw sound instead. The recording worked: this is a note, not a problem |
| `voice-error` | Reading aloud failed |
| `script-error` | An error in the page's code, with its file and line |
| `outside-error` | An error from outside the site, usually a browser extension; the page ignores it |

## Progress

Progress is saved in the browser on that device, separately for English and Magyar. The roadmap reads a short summary that each chapter page writes. Your progress stays when you add new chapters.

Progress does not move between devices or browsers. Clearing the browser's data deletes it.

## Adding or replacing a chapter

The plan is complete, but you can rewrite a chapter or add one:

1. Take the prompt from the roadmap (a station whose chapter file is missing shows **Make the prompt to build it**), start a new Claude chat, and attach this whole folder as a zip.
2. You get back `chNN.js` and `chNN.html`. Put them in `chapters/` and upload them to GitHub on the `main` branch; the website updates by itself.

The prompt asks Claude to run the tests below and report the results before handing the chapter over.

To change what every future chapter contains, edit `RULES` in `shared/prompts.js`. To change a chapter's plan or a level's checklist, edit `shared/roadmap.js` and `shared/syllabus.js` (A1, A2) or `shared/plan_b1.js`, `plan_b2.js`, `plan_c1.js`, and run `node tools/coverage.js`.

## Tests

One command runs them all. It needs Node; the browser tests also need Python with Playwright and Chrome.

| Command | When | Time |
|---|---|---|
| `node tools/test.js` | After any change: runs what your changes touch | up to a minute or two |
| `node tools/test.js quick` | While writing: everything that needs no browser | 3 seconds |
| `node tools/test.js night crossword` | While working on one feature: only the tests with these words in their name | a few seconds |
| `node tools/test.js ch47` | After changing a chapter: checks it, then plays it to full marks | 10 seconds |
| `node tools/test.js all` | Before publishing | a few minutes |
| `node tools/test.js --list` | To see the name of every test | |

It prints only what failed, and leaves a picture of the page at that moment in `tools/out/`.

**A new feature gets a new test.** Add a small function to `tools/site_test.py`; `testkit.py` opens the page, sets up the device, waits, and reports:

```python
@case('night: the moon makes the page dark', start='chapters/ch47.html')
async def _(p):
    await p.click('[data-set-theme=dark]')
    p.check(await p.js('FR.theme.now()') == 'dark', 'the page is still light')
```

`device='ipad-safari'`, `phone=True` or `dark=True` in the first line runs the same test on another device. The parts can also run alone:

| Command | What it checks |
|---|---|
| `node tools/check.js all` | Each chapter matches its plan; two story pages of 240 to 400 words; every word has a translation; 40 new words, all used in the story and not taught before; at least 40 words underlined in the story; at least 10 earlier words come back (60 in a review chapter); every grammar point appears in the story; exercise counts and formats; no sentence used twice; gender and polite marks in Hungarian; games and writing tasks are complete |
| `python3 tools/site_test.py` | Every feature once, on a sample chapter: the roadmap and its views, day and night, whether every text can be read against its background, saving, both languages, a phone and a tablet, no internet, old pages kept by the browser, and each kind of exercise with right and wrong answers |
| `python3 tools/browser_test.py all` | Each chapter played to full marks, in both languages: no script errors, each printed story page fills one A4 sheet without spilling over, a phone screen with no overflow. Screenshots go to `tools/out/` |
| `python3 tools/speech_test.py` | Speaking on eight simulated devices (iPad, iPhone, Mac, Windows, Android), on good and bad days: a recogniser that goes deaf after sound, gives no words, repeats words, never ends or gets stuck; a refused question, silence, long thinking, no internet; the recorder and the microphone test; the log never contains what was said |
| `node tools/speech_unit_test.js` | The parts of the speech code that need no browser: joining words, recognising the device, every message in both languages |
| `node tools/answers_test.js` | Which answers count as right; which forms of a word or phrase count as used in a text; Talk recognises every linking word of the plan |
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
| Listening (from A2) | Exam practice like the DELF: 3 or 4 recordings (announcements, voicemails, radio, conversations), each heard twice, with multiple-choice questions in French; the transcript opens after you answer. Then a dictation |
| Phrases (B2 and C1) | Twelve ready-to-use sentences for work, to hear, say and test |
| Connect (B2 and C1) | Choose the right linking word, then join two ideas into one sentence |
| Talk (B2 and C1) | Speak freely about a work situation, with four steps, words to use and a model |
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
- `phrases`, `choose`, `connect` and `talk` (B2 and C1): phrases for work, linking words, sentences to join, and the speaking task with its steps, words and model. `chapters/ch46.js` is the reference.
- `review:true` marks a challenge and review chapter (10, 20, 30, 40, 50).
- Everything the learner reads is `{en, hu}`, or has an `en` and a `hu` field.
